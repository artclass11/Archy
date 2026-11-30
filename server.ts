import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cron from "node-cron";
import nodemailer from "nodemailer";
import "dotenv/config";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  generateArchitecturePlan,
  generateArchitectureReel,
} from "./server/gemini";
import {
  generateBlenderPythonScript,
  generateFreeCadScript,
  generateFreeOpenSourcePlan,
  generateUnrealEngine5Script,
  generateWavefrontObj,
} from "./shared/opensourceArch";
import {
  generateMarathiSocialPack,
  selectDailyConcept,
} from "./shared/marathiAutomation";
import {
  inspectBufferPostSchema,
  listRecentChannelPosts,
  resolveInstagramChannelWithOrg,
} from "./server/bufferClient";
import { createArchPlanMcpServer } from "./mcp/serverFactory";
import type { PlanRequest, ReelGenerationRequest } from "./src/types/architecture";

const DATA_IMAGE_URL_REGEX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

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

  app.get("/api/automation/marathi-preview", (_req, res) => {
    const today = new Date();
    const concept = selectDailyConcept(today, 0);
    const plan = generateFreeOpenSourcePlan(concept.request);
    const pack = generateMarathiSocialPack(concept, plan.projectId, today);
    res.json({
      projectId: pack.projectId,
      dateIso: pack.dateIso,
      marathiTitle: pack.marathiTitle,
      marathiPostCaption: pack.marathiPostCaption,
      marathiCarouselCaption: pack.marathiCarouselCaption,
      marathiReelCaption: pack.marathiReelCaption,
      channelHandle: process.env.BUFFER_CHANNEL_NAME?.trim() || "arcstudio91",
    });
  });

  app.get("/api/automation/buffer-status", async (req, res) => {
    const token = process.env.AMORDER?.trim();
    const targetChannel = process.env.BUFFER_CHANNEL_NAME?.trim() || "arcstudio91";
    if (!token) {
      res.json({
        configured: false,
        targetChannel,
        message: "Buffer AMORDER token is not configured in server secrets.",
      });
      return;
    }
    try {
      const channel = await resolveInstagramChannelWithOrg(token, targetChannel);
      const schema =
        req.query.schema === "1" ? await inspectBufferPostSchema(token).catch(() => null) : undefined;
      const recentPosts =
        req.query.posts === "1"
          ? await listRecentChannelPosts(token, channel.organizationId, channel.id)
          : undefined;
      res.json({
        configured: true,
        targetChannel,
        channel: { id: channel.id, name: channel.name, service: channel.service },
        ...(recentPosts ? { recentPosts } : {}),
        ...(schema ? { schema } : {}),
      });
    } catch (err: any) {
      res.status(502).json({
        configured: true,
        targetChannel,
        error: err?.message || "Failed to query connected Buffer channel.",
      });
    }
  });

  // Live Streamable HTTP MCP Endpoint (ChatGPT, Claude, Cursor, MCP Inspector)
  app.options("/mcp", (_req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Accept, Mcp-Session-Id, Last-Event-ID"
    );
    res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");
    res.status(204).end();
  });

  app.all("/mcp", async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");

    if (req.method === "GET") {
      res.status(200).json({
        name: "archplan-monolith-mcp",
        version: "1.0.0",
        transport: "streamable-http",
        status: "ready",
        endpoint: "/mcp",
      });
      return;
    }

    if (req.method !== "POST" && req.method !== "DELETE") {
      res.status(405).json({ error: "Method not allowed" });
      return;
    }

    const server = createArchPlanMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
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

async function buildDailyProjectPlan(req: PlanRequest): Promise<Awaited<ReturnType<typeof generateArchitecturePlan>>> {
  if ((process.env.GEMINI_API_KEY || process.env.ARCHY)?.trim()) {
    try {
      return await generateArchitecturePlan(req);
    } catch (err) {
      console.warn("Gemini daily generation unavailable, using free open-source engine:", (err as Error)?.message);
    }
  }
  return generateFreeOpenSourcePlan(req);
}

async function sendDailyArchitectureEmail() {
  console.log("Generating daily architecture packages...");

  const req1: PlanRequest = {
    prompt: "Biophilic tropical courtyard pavilion with cantilevered timber eaves, reflection pond, and cross-ventilated living volumes.",
    plotSize: "1000 sqm",
    facing: "North Facing",
    style: "Tropical Modernism",
    bedrooms: "4 BHK",
    budget: "Premium (Luxury Finishes & Amenities)",
    features: "Infinity pool, automated timber louvers, sunken courtyard",
  };
  const req2: PlanRequest = {
    prompt: "Monolithic board-formed concrete gallery residence with double-height clerestory daylighting and interior Zen rock garden.",
    plotSize: "500 sqm",
    facing: "East Facing",
    style: "Modern Minimalist",
    bedrooms: "3 BHK",
    budget: "Premium (Luxury Finishes & Amenities)",
    features: "Board-formed concrete walls, open courtyard, frameless glass",
  };

  const [plan1, plan2] = await Promise.all([
    buildDailyProjectPlan(req1),
    buildDailyProjectPlan(req2),
  ]);

  const JSZip = (await import("jszip")).default;

  const createZip = async (
    plan: Awaited<ReturnType<typeof generateArchitecturePlan>>,
    req: PlanRequest
  ) => {
    const zip = new JSZip();
    if (plan.heroImage) zip.file("01_Exterior_Hero.jpg", plan.heroImage.split(",")[1], { base64: true });
    if (plan.interiorImage) zip.file("02_Interior.jpg", plan.interiorImage.split(",")[1], { base64: true });
    if (plan.detailImage) zip.file("03_Material_Detail.jpg", plan.detailImage.split(",")[1], { base64: true });
    if (plan.wideShotImage) zip.file("04_Wide_Shot.jpg", plan.wideShotImage.split(",")[1], { base64: true });
    zip.file("InDepth_Architecture_Plan.md", plan.text);
    const captionMatch = plan.text.match(/# Instagram Caption\s*([\s\S]*)$/i);
    if (captionMatch?.[1]) {
      zip.file("Instagram_Caption.txt", captionMatch[1].trim());
    }
    zip.file("archplan_blender.py", generateBlenderPythonScript(req, plan.projectId));
    zip.file("archplan_ue5.py", generateUnrealEngine5Script(req, plan.projectId));
    zip.file("archplan_freecad.py", generateFreeCadScript(req, plan.projectId));
    zip.file("archplan_model.obj", generateWavefrontObj(req));
    return await zip.generateAsync({ type: "nodebuffer" });
  };

  const [buffer1, buffer2] = await Promise.all([createZip(plan1, req1), createZip(plan2, req2)]);
  const today = new Date().toISOString().split("T")[0];

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: "artclassstudio11@gmail.com",
    subject: "Daily ArchPlan Delivery: 2 New World Architecture Concepts",
    text: "Your daily delivery of globally trending, unique architecture concepts (plans, Instagram captions, Blender 4.x, Unreal Engine 5, FreeCAD, and OBJ files) is attached.\n\nContact & Studio Updates: https://www.instagram.com/amormagics/\n\nArchPlan Monolith",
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
