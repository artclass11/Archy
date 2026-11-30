#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const majorNode = Number(process.versions.node.split(".")[0]);

console.log("\n=== ArchPlan Monolith — Professional Open-Source Setup ===\n");

if (majorNode < 20) {
  console.error(`Error: Node.js 20+ is required (found v${process.versions.node}).`);
  process.exit(1);
}
console.log(`[OK] Node.js v${process.versions.node}`);

const envExamplePath = path.join(root, ".env.example");
const envPath = path.join(root, ".env");

if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
  fs.copyFileSync(envExamplePath, envPath);
  console.log("[OK] Created .env from .env.example (optional keys — Free Open-Source mode works with zero keys)");
} else if (fs.existsSync(envPath)) {
  console.log("[OK] .env already exists");
}

if (!fs.existsSync(path.join(root, "node_modules"))) {
  console.log("[..] Installing npm dependencies...");
  execSync("npm install", { stdio: "inherit" });
} else {
  console.log("[OK] node_modules present");
}

console.log("[..] Verifying TypeScript types...");
execSync("npm run lint", { stdio: "inherit" });

console.log("[..] Verifying MCP tools...");
execSync("npm run verify:mcp", { stdio: "inherit" });

console.log(`
=== Setup Complete ===

Run the Studio (100% Free Open-Source Mode):
  npm run dev                    -> http://localhost:3000

Generate a Free 3D Project via CLI (Blender / UE5 / FreeCAD / OBJ):
  npm run generate -- "Biophilic timber courtyard residence"

Connect Claude Desktop / Cursor (Stdio MCP):
  npm run mcp                    -> see claude_desktop_config.example.json

Connect ChatGPT Custom Connectors (Public HTTPS Streamable HTTP MCP):
  1. Start server: npm run dev
  2. Expose HTTPS: npx cloudflared tunnel --url http://localhost:3000
  3. Paste URL into ChatGPT: https://<tunnel-subdomain>.trycloudflare.com/mcp

Contact: https://www.instagram.com/amormagics/
`);
