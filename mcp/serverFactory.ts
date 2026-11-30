import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  FREE_PROJECT_TEMPLATES,
  generateBlenderPythonScript,
  generateFreeCadScript,
  generateFreeOpenSourcePlan,
  generateUnrealEngine5Script,
  generateWavefrontObj,
} from "../shared/opensourceArch";
import { generateArchitecturePlan } from "../server/gemini";
import type { PlanRequest } from "../src/types/architecture";

export function createArchPlanMcpServer(): McpServer {
  const server = new McpServer({
    name: "archplan-monolith-mcp",
    version: "1.0.0",
  });

  server.registerTool(
    "generate_free_architecture_plan",
    {
      title: "Generate Free Architecture Plan",
      description:
        "Creates an in-depth architectural plan, spatial area schedule, structural envelope, 9:16 reel storyboard, and Instagram caption using the free parametric engine (zero API cost).",
      annotations: { readOnlyHint: true, openWorldHint: false },
      inputSchema: {
        prompt: z.string().describe("Architectural vision, site context, and spatial brief"),
        plotSize: z.string().default("40x60 ft (2,400 sq.ft)").describe("Plot dimensions or area"),
        facing: z.string().default("East Facing").describe("Solar orientation"),
        style: z.string().default("Modern Minimalist").describe("Architectural style"),
        bedrooms: z.string().default("3 BHK").describe("Program scale / bedroom count"),
        budget: z.string().default("Premium (Luxury Finishes & Amenities)").describe("Budget tier"),
        features: z
          .string()
          .default("Double-height living room, shaded courtyard")
          .describe("Key spaces & constraints"),
      },
    },
    async (args) => {
      const req: PlanRequest = {
        prompt: args.prompt,
        plotSize: args.plotSize,
        facing: args.facing,
        style: args.style,
        bedrooms: args.bedrooms,
        budget: args.budget,
        features: args.features,
      };
      const plan = generateFreeOpenSourcePlan(req);
      return {
        content: [
          {
            type: "text",
            text: plan.text,
          },
        ],
      };
    }
  );

  server.registerTool(
    "export_blender_ue5_bundle",
    {
      title: "Export Blender, Unreal Engine 5, FreeCAD & OBJ 3D Scripts",
      description:
        "Generates ready-to-run Blender 4.x Python (Cycles PBR + 9:16 camera reel), Unreal Engine 5 Python (Lumen + CineCamera), FreeCAD BIM macro, and Wavefront .obj 3D mesh for any architectural brief.",
      annotations: { readOnlyHint: true, openWorldHint: false },
      inputSchema: {
        prompt: z.string().describe("Architectural concept brief"),
        plotSize: z.string().default("40x60 ft (2,400 sq.ft)"),
        facing: z.string().default("North Facing"),
        style: z.string().default("Tropical Modernism"),
        bedrooms: z.string().default("3 BHK"),
        budget: z.string().default("Premium (Luxury Finishes & Amenities)"),
        features: z.string().default("Courtyard pool, timber louvers"),
        targetEngine: z
          .enum(["blender", "ue5", "freecad", "obj", "all"])
          .default("all")
          .describe("Which 3D / CAD format to output"),
      },
    },
    async (args) => {
      const req: PlanRequest = {
        prompt: args.prompt,
        plotSize: args.plotSize,
        facing: args.facing,
        style: args.style,
        bedrooms: args.bedrooms,
        budget: args.budget,
        features: args.features,
      };
      const id = `MCP-${Math.floor(1000 + Math.random() * 9000)}`;
      const sections: string[] = [];

      if (args.targetEngine === "blender" || args.targetEngine === "all") {
        sections.push(
          `## Blender 4.x Python Script (archplan_blender.py)\n\`\`\`python\n${generateBlenderPythonScript(req, id)}\n\`\`\``
        );
      }
      if (args.targetEngine === "ue5" || args.targetEngine === "all") {
        sections.push(
          `## Unreal Engine 5 Python Script (archplan_ue5.py)\n\`\`\`python\n${generateUnrealEngine5Script(req, id)}\n\`\`\``
        );
      }
      if (args.targetEngine === "freecad" || args.targetEngine === "all") {
        sections.push(
          `## FreeCAD BIM Macro (archplan_freecad.py)\n\`\`\`python\n${generateFreeCadScript(req, id)}\n\`\`\``
        );
      }
      if (args.targetEngine === "obj" || args.targetEngine === "all") {
        sections.push(
          `## Wavefront 3D Mesh (archplan_model.obj)\n\`\`\`obj\n${generateWavefrontObj(req)}\n\`\`\``
        );
      }

      return {
        content: [
          {
            type: "text",
            text: sections.join("\n\n"),
          },
        ],
      };
    }
  );

  server.registerTool(
    "create_full_working_project",
    {
      title: "Create Full Working Architectural Project Package",
      description:
        "Generates a complete working architectural project package containing the full architectural dossier, Blender 4.x scene script, Unreal Engine 5 Lumen script, FreeCAD BIM macro, and Wavefront .obj 3D mesh in one response.",
      annotations: { readOnlyHint: true, openWorldHint: false },
      inputSchema: {
        prompt: z.string().describe("Project brief and architectural concept"),
        plotSize: z.string().default("50x80 ft (4,000 sq.ft)"),
        facing: z.string().default("North Facing"),
        style: z.string().default("Tropical Modernism"),
        bedrooms: z.string().default("4 BHK"),
        budget: z.string().default("Premium (Luxury Finishes & Amenities)"),
        features: z.string().default("Central courtyard pool, timber louvers, terrace garden"),
      },
    },
    async (args) => {
      const req: PlanRequest = {
        prompt: args.prompt,
        plotSize: args.plotSize,
        facing: args.facing,
        style: args.style,
        bedrooms: args.bedrooms,
        budget: args.budget,
        features: args.features,
      };
      const plan = generateFreeOpenSourcePlan(req);
      const bundle = {
        projectId: plan.projectId,
        files: {
          "InDepth_Architecture_Plan.md": plan.text,
          "archplan_blender.py": generateBlenderPythonScript(req, plan.projectId),
          "archplan_ue5.py": generateUnrealEngine5Script(req, plan.projectId),
          "archplan_freecad.py": generateFreeCadScript(req, plan.projectId),
          "archplan_model.obj": generateWavefrontObj(req),
        },
        contact: "https://www.instagram.com/amormagics/",
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(bundle, null, 2),
          },
        ],
      };
    }
  );

  server.registerTool(
    "generate_ai_architecture_plan",
    {
      title: "Generate Gemini-Grounded Architecture Plan",
      description:
        "Uses server-side Gemini AI with Google Search grounding to craft a bespoke architectural dossier (requires GEMINI_API_KEY configured on the server).",
      annotations: { readOnlyHint: true, openWorldHint: true },
      inputSchema: {
        prompt: z.string(),
        plotSize: z.string().default("40x60 ft"),
        facing: z.string().default("East Facing"),
        style: z.string().default("Modern Minimalist"),
        bedrooms: z.string().default("3 BHK"),
        budget: z.string().default("Premium (Luxury Finishes & Amenities)"),
        features: z.string().default("Double-height living room, terrace garden"),
      },
    },
    async (args) => {
      const plan = await generateArchitecturePlan(args);
      return {
        content: [
          {
            type: "text",
            text: plan.text,
          },
        ],
      };
    }
  );

  server.registerTool(
    "list_open_source_templates",
    {
      title: "List Architecture Starter Templates",
      description:
        "Returns curated residential templates compatible with Blender, Unreal Engine 5, FreeCAD, and Three.js.",
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                contactInstagram: "https://www.instagram.com/amormagics/",
                templates: FREE_PROJECT_TEMPLATES,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  server.registerResource(
    "open_source_stack",
    "archplan://opensource/stack",
    {
      title: "ArchPlan Ecosystem & Contact",
      description: "Supported 3D/CAD engines and creator contact handle",
      mimeType: "application/json",
    },
    async () => ({
      contents: [
        {
          uri: "archplan://opensource/stack",
          mimeType: "application/json",
          text: JSON.stringify(
            {
              project: "ArchPlan Monolith",
              license: "MIT",
              freeTools: [
                "Blender 4.x",
                "Unreal Engine 5",
                "FreeCAD BIM",
                "Three.js",
                "Wavefront OBJ",
              ],
              contact: {
                instagram: "https://www.instagram.com/amormagics/",
                handle: "@amormagics",
              },
            },
            null,
            2
          ),
        },
      ],
    })
  );

  server.registerPrompt(
    "architectural_concept_brief",
    {
      title: "Architectural Concept Brief Builder",
      description:
        "Helps Claude or ChatGPT gather site constraints and run ArchPlan MCP tools.",
      argsSchema: {
        vision: z.string().describe("High-level architectural goal or site description"),
      },
    },
    async ({ vision }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Act as an architect. Use the ArchPlan MCP tools (create_full_working_project or generate_free_architecture_plan and export_blender_ue5_bundle) for this project vision: "${vision}". Deliver the full plan plus ready-to-run Blender 4.x and Unreal Engine 5 Python scripts.`,
          },
        },
      ],
    })
  );

  return server;
}
