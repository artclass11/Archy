import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import "dotenv/config";
import { createArchPlanMcpServer } from "./serverFactory";

async function main() {
  const server = createArchPlanMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("ArchPlan Monolith MCP server running on stdio");
}

main().catch((err) => {
  console.error("MCP server failed to start:", err);
  process.exit(1);
});
