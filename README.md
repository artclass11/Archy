# ArchPlan Monolith

An open-source architectural studio that turns natural-language prompts and site specifications into **in-depth architectural plans**, **interactive 3D massing models**, **ready-to-run Blender 4.x / Unreal Engine 5 / FreeCAD scripts**, **4-slide editorial carousels**, **9:16 project walkthrough reels**, and an **MCP server** for **Claude Desktop, ChatGPT, and Cursor**.

---

## Features

- **100% Free Open-Source Project Mode (Zero API Cost)**:
  - Instant parametric architectural plans, room-by-room area schedules, structural specs, and 9:16 reel storyboards with zero API keys required.
  - Interactive **Three.js 3D Massing Viewport** in the browser with camera presets and lighting moods (`Golden Hour`, `Daylight`, `Twilight`).
  - One-click exports for free open-source 3D & BIM tools:
    - **Blender 4.x Python (`archplan_blender.py`)**: Cycles PBR materials, Nishita Physical Sky, and an animated 9:16 vertical camera flythrough (`1080×1920`).
    - **Unreal Engine 5 Python (`archplan_ue5.py`)**: Lumen Global Illumination, SkyAtmosphere, and a 9:16 `CineCameraActor` ready for Movie Render Queue.
    - **FreeCAD BIM Macro (`archplan_freecad.py`)**: Parametric slabs, walls, and roof canopy ready for IFC/STEP/DXF export.
    - **Wavefront 3D Mesh (`archplan_model.obj`)**: Universal 3D geometry importable into Blender, Unreal Engine 5, FreeCAD, and Godot.
- **Model Context Protocol (MCP) Server for Claude, ChatGPT & Cursor**:
  - **Local Stdio MCP** (`npm run mcp` / `mcp/server.ts`) for Claude Desktop, Cursor, and Windsurf.
  - **Remote Streamable HTTP MCP** (`POST /mcp`) for ChatGPT Connectors and web MCP clients.
- **Optional Gemini AI Mode**: Grounded web search + high-thinking architectural dossiers, editorial renders, and AI cinema reels (`gemini-omni-1.2-flash`).
- **Realistic 9:16 Project Reel**: Built-in 60fps HTML5 Canvas + MediaRecorder `.webm` showreel exporter plus optional AI cinema reel synthesis.

---

## Connect to Claude, ChatGPT & Cursor (MCP)

### Option A: Claude Desktop / Cursor (`stdio`)

Add this entry to your `claude_desktop_config.json` (or Cursor MCP configuration):

```json
{
  "mcpServers": {
    "archplan-monolith": {
      "command": "npx",
      "args": ["tsx", "mcp/server.ts"],
      "cwd": "/path/to/archplan-monolith"
    }
  }
}
```

### Option B: ChatGPT / Remote MCP (`Streamable HTTP`)

Run the server (`npm run dev` or `npm start`) and point your MCP client to:

```text
https://your-domain.com/mcp
```

Exposed MCP tools:
- `generate_free_architecture_plan`
- `export_blender_ue5_bundle`
- `generate_ai_architecture_plan`
- `list_open_source_templates`

---

## Quick Start

```bash
git clone https://github.com/your-org/archplan-monolith.git
cd archplan-monolith
npm install
cp .env.example .env
npm run dev
```

Visit `http://localhost:3000`. Use **"Create Free Open-Source 3D Project"** right away without any API key, or configure `GEMINI_API_KEY` in `.env` for Gemini AI generation.

---

## Contact & Community

- **Instagram**: [@amormagics](https://www.instagram.com/amormagics/)
- **Contributing**: See [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)
- **License**: Released under the [MIT License](./LICENSE)
