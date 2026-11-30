import express from "express";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createArchPlanMcpServer } from "../mcp/serverFactory";

async function runMcpVerification() {
  const app = express();
  app.use(express.json());

  app.post("/mcp", async (req, res) => {
    const server = createArchPlanMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    res.on("close", () => {
      transport.close().catch(() => {});
      server.close().catch(() => {});
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  });

  const httpServer = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });

  const address = httpServer.address();
  if (!address || typeof address === "string") {
    throw new Error("Failed to bind ephemeral port for MCP verification.");
  }
  const url = `http://127.0.0.1:${address.port}/mcp`;

  const rpc = async (method: string, params: Record<string, unknown>, id: number) => {
    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} calling ${method}`);
    }
    const json = await resp.json();
    if (json.error) {
      throw new Error(`RPC error on ${method}: ${json.error.message}`);
    }
    return json.result;
  };

  try {
    const init = await rpc(
      "initialize",
      {
        protocolVersion: "2024-11-05",
        capabilities: {},
        clientInfo: { name: "ci-verifier", version: "1.0.0" },
      },
      1
    );
    console.log(`[OK] MCP Initialize: ${init.serverInfo?.name} v${init.serverInfo?.version}`);

    const list = await rpc("tools/list", {}, 2);
    const toolNames = (list.tools || []).map((t: { name: string }) => t.name);
    if (toolNames.length < 5) {
      throw new Error(`Expected 5 MCP tools, got ${toolNames.length}`);
    }
    console.log(`[OK] MCP Tools (${toolNames.length}): ${toolNames.join(", ")}`);

    const fullProj = await rpc(
      "tools/call",
      {
        name: "create_full_working_project",
        arguments: {
          prompt: "Cantilevered timber and stone residence",
          plotSize: "40x60 ft",
        },
      },
      3
    );
    const payload = JSON.parse(fullProj.content[0].text);
    const requiredFiles = [
      "InDepth_Architecture_Plan.md",
      "archplan_blender.py",
      "archplan_ue5.py",
      "archplan_freecad.py",
      "archplan_model.obj",
    ];
    for (const file of requiredFiles) {
      if (!payload.files?.[file]) {
        throw new Error(`Missing ${file} in create_full_working_project output`);
      }
    }
    console.log(`[OK] MCP create_full_working_project verified (${payload.projectId})`);
  } finally {
    await new Promise<void>((resolve) => httpServer.close(() => resolve()));
  }
}

runMcpVerification().catch((err) => {
  console.error("MCP Verification Failed:", err);
  process.exit(1);
});
