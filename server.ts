import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs/promises";
import cron from "node-cron";
import nodemailer from "nodemailer";
import "dotenv/config";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  generateArchitecturePlan,
  generateArchitectureReel,
} from "./server/gemini";
import { generateFreeOpenSourcePlan } from "./shared/opensourceArch";
import { createArchPlanMcpServer } from "./mcp/serverFactory";
import type { PlanRequest, ReelGenerationRequest } from "./src/types/architecture";

const DATA_IMAGE_URL_REGEX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

const OPENSOURCE_FILE_ALLOWLIST = [
  "README.md",
  "LICENSE",
  "CONTRIBUTING.md",
  "CODE_OF_CONDUCT.md",
  ".env.example",
  ".gitignore",
  "mcp/server.ts",
  "mcp/serverFactory.ts",
  "shared/opensourceArch.ts",
  ".github/ISSUE_TEMPLATE/bug_report.md",
  ".github/ISSUE_TEMPLATE/feature_request.md",
  ".github/PULL_REQUEST_TEMPLATE.md",
] as const;

function sanitizeRequiredString(value: unknown, field: string, maxLen: number): string {
  if (typeof value !== "string") {
    throw new Error(`Invalid field "${field}": expected string.`);
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error(`Field "${field}" is required.`);
  }
  if (trimmed.length > maxLen) {
    throw new Error(`Field "${field}" exceeds ${maxLen} characters.`);
  }
  return trimmed;
}

function sanitizeOptionalImageDataUrl(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string") return null;
  if (value.length > 10_000_000) {
    throw new Error("Reference image payload exceeds maximum allowed size.");
  }
  if (!DATA_IMAGE_URL_REGEX.test(value)) {
    throw new Error("Invalid image data URL format.");
  }
  return value;
}

function parsePlanRequestBody(body: any): PlanRequest {
  return {
    prompt:
      typeof body?.prompt === "string" && body.prompt.trim()
        ? sanitizeRequiredString(body.prompt, "prompt", 2000)
        : "",
    plotSize: sanitizeRequiredString(body?.plotSize, "plotSize", 160),
    facing: sanitizeRequiredString(body?.facing, "facing", 80),
    style: sanitizeRequiredString(body?.style, "style", 120),
    bedrooms: sanitizeRequiredString(body?.bedrooms, "bedrooms", 80),
    budget: sanitizeRequiredString(body?.budget, "budget", 120),
    features: sanitizeRequiredString(body?.features, "features", 1000),
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "25mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", mcpEndpoint: "/mcp" });
  });

  // Streamable HTTP MCP Endpoint for ChatGPT, Claude, Cursor, and MCP clients
  app.post("/mcp", async (req, res) => {
    const server = createArchPlanMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    res.on("close", () => {
      transport.close().catch(() => {});
      server.close().catch(() => {});
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error: any) {
      console.error("MCP HTTP transport error:", error);
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: "2.0",
          error: { code: -32603, message: error?.message || "Internal MCP server error" },
          id: null,
        });
      }
    }
  });

  app.post("/api/generate-free-plan", (req, res) => {
    try {
      const planRequest = parsePlanRequestBody(req.body);
      const result = generateFreeOpenSourcePlan(planRequest);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error?.message || "Invalid architectural parameters." });
    }
  });

  app.post("/api/generate-plan", async (req, res) => {
    try {
      const planRequest = parsePlanRequestBody(req.body);
      const result = await generateArchitecturePlan(planRequest);
      res.json(result);
    } catch (error: any) {
      const status =
        Number(error?.statusCode) ||
        (error?.message?.startsWith("Invalid") || error?.message?.startsWith("Field") ? 400 : 500);
      res.status(status).json({ error: error?.message || "Failed to generate architectural plan." });
    }
  });

  app.post("/api/generate-reel", async (req, res) => {
    try {
      const body = req.body ?? {};
      const reelRequest: ReelGenerationRequest = {
        prompt:
          typeof body.prompt === "string" && body.prompt.trim()
            ? sanitizeRequiredString(body.prompt, "prompt", 2000)
            : "Realistic architectural walkthrough",
        style: sanitizeRequiredString(body.style || "Modern Minimalist", "style", 120),
        plotSize: sanitizeRequiredString(body.plotSize || "Standard residential plot", "plotSize", 160),
        heroImage: sanitizeOptionalImageDataUrl(body.heroImage),
        interiorImage: sanitizeOptionalImageDataUrl(body.interiorImage),
        detailImage: sanitizeOptionalImageDataUrl(body.detailImage),
        wideShotImage: sanitizeOptionalImageDataUrl(body.wideShotImage),
      };

      const result = await generateArchitectureReel(reelRequest);
      res.json(result);
    } catch (error: any) {
      const status = Number(error?.statusCode) || 500;
      res.status(status).json({ error: error?.message || "Failed to generate project reel." });
    }
  });

  app.get("/api/opensource/kit", async (_req, res) => {
    try {
      const rootDir = process.cwd();
      const files: Array<{ path: string; content: string }> = [];

      for (const relPath of OPENSOURCE_FILE_ALLOWLIST) {
        const resolved = path.resolve(rootDir, relPath);
        if (!resolved.startsWith(rootDir + path.sep)) continue;
        try {
          const content = await fs.readFile(resolved, "utf-8");
          files.push({ path: relPath, content });
        } catch {
          // Skip missing optional template
        }
      }

      res.json({ files });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || "Failed to load open-source repository kit." });
    }
  });

  app.post("/api/cron/trigger-daily", async (_req, res) => {
    try {
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        res.status(400).json({
          success: false,
          error: "EMAIL_USER and EMAIL_PASS are not configured in Settings > Secrets.",
        });
        return;
      }
      await sendDailyArchitectureEmail();
      res.json({ success: true, message: "Daily architecture email sent successfully." });
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ success: false, error: e.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendDailyArchitectureEmail() {
  console.log("Generating daily architecture packages...");

  const req1: PlanRequest = {
    prompt: "Biophilic tropical courtyard pavilion with cantilevered timber eaves, reflection pond, and cross-ventilated living volumes.",
    plotSize: "1000 sqm",
    facing: "North",
    style: "Tropical Modernism",
    bedrooms: "4 BHK",
    budget: "Premium (Luxury Finishes & Amenities)",
    features: "Infinity pool, automated timber louvers, sunken courtyard",
  };
  const req2: PlanRequest = {
    prompt: "Monolithic board-formed concrete gallery residence with double-height clerestory daylighting and interior Zen rock garden.",
    plotSize: "500 sqm",
    facing: "East",
    style: "Modern Minimalist",
    bedrooms: "3 BHK",
    budget: "Premium (Luxury Finishes & Amenities)",
    features: "Board-formed concrete walls, open courtyard, frameless glass",
  };

  const [plan1, plan2] = await Promise.all([
    generateArchitecturePlan(req1),
    generateArchitecturePlan(req2),
  ]);

  const JSZip = (await import("jszip")).default;

  const createZip = async (plan: Awaited<ReturnType<typeof generateArchitecturePlan>>) => {
    const zip = new JSZip();
    if (plan.heroImage) zip.file("01_Exterior_Hero.jpg", plan.heroImage.split(",")[1], { base64: true });
    if (plan.interiorImage) zip.file("02_Interior.jpg", plan.interiorImage.split(",")[1], { base64: true });
    if (plan.detailImage) zip.file("03_Material_Detail.jpg", plan.detailImage.split(",")[1], { base64: true });
    if (plan.wideShotImage) zip.file("04_Wide_Shot.jpg", plan.wideShotImage.split(",")[1], { base64: true });
    zip.file("InDepth_Architecture_Plan.md", plan.text);
    return await zip.generateAsync({ type: "nodebuffer" });
  };

  const [buffer1, buffer2] = await Promise.all([createZip(plan1), createZip(plan2)]);
  const today = new Date().toISOString().split("T")[0];

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: "artclassstudio11@gmail.com",
    subject: "Daily ArchPlan Delivery: 2 New World Architecture Concepts",
    text: "Your daily delivery of globally trending, unique architecture concepts is attached.\n\nContact & Studio Updates: https://www.instagram.com/amormagics/\n\nArchPlan Monolith",
    attachments: [
      {
        filename: `ArchPlan_Daily_1_${today}.zip`,
        content: buffer1,
      },
      {
        filename: `ArchPlan_Daily_2_${today}.zip`,
        content: buffer2,
      },
    ],
  };

  console.log("Sending daily email...");
  await transporter.sendMail(mailOptions);
  console.log("Daily email sent successfully.");
}

cron.schedule("0 8 * * *", () => {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    sendDailyArchitectureEmail().catch(console.error);
  } else {
    console.warn("EMAIL_USER and EMAIL_PASS not set. Skipping daily cron.");
  }
});

startServer();
