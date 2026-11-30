# Live MCP Setup Guide (ChatGPT, Claude Desktop, Cursor & Windsurf)

ArchPlan Monolith ships with a full **Model Context Protocol (MCP)** server supporting both **Streamable HTTP** (`POST /mcp`) and **Local Stdio** (`npm run mcp`).

Four of the five tools run **100% free with zero API keys**:
- `create_full_working_project` — Full architectural plan + Blender 4.x + UE5 + FreeCAD + Wavefront OBJ
- `generate_free_architecture_plan` — Spatial zoning, area schedule, structural envelope, 9:16 storyboard, Instagram caption
- `export_blender_ue5_bundle` — Ready-to-run Python scripts & OBJ mesh
- `list_open_source_templates` — Curated residential starter concepts

---

## 1. Connect to ChatGPT (Streamable HTTP over Public HTTPS)

ChatGPT Custom Connectors require a **publicly reachable HTTPS endpoint** without an authentication wall.

### Option A: Free Local Tunnel (Fastest for Testing)
```bash
npm install
npm run dev
# In a second terminal:
npx cloudflared tunnel --url http://localhost:3000
```
Copy the printed `https://<random>.trycloudflare.com` URL and append `/mcp`:
```text
https://<random>.trycloudflare.com/mcp
```
In **ChatGPT**:
1. Enable **Developer Mode** under **Settings → Connectors → Advanced**.
2. Click **Create Connector**.
3. Set **MCP Server URL** to `https://<your-domain>/mcp`.
4. Set **Authentication** to **No Authentication** and save.

### Option B: One-Click Free Cloud Hosting (Always Online)
Deploy this repository using the included `render.yaml` or `Dockerfile` (Cloud Run, Render, Railway, Fly.io). Point ChatGPT to `https://<your-deployed-app>/mcp`.

---

## 2. Connect to Claude Desktop / Cursor / Windsurf (`stdio`)

Copy `claude_desktop_config.example.json` into your MCP client config (setting `cwd` to your cloned folder):

```json
{
  "mcpServers": {
    "archplan-monolith": {
      "command": "npx",
      "args": ["tsx", "mcp/server.ts"],
      "cwd": "/absolute/path/to/archplan-monolith"
    }
  }
}
```

Verify the MCP server locally at any time with:
```bash
npm run verify:mcp
```
