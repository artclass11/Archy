# ArchPlan Monolith

An open-source architecture studio for site analysis, 3D massing, design exports, reels and MCP-powered workflows.

<p align="center">
<a href="https://github.com/artclass11/Archy/archive/refs/heads/main.zip"><img alt="Download Source ZIP" src="https://img.shields.io/badge/Download-Source%20ZIP-1F6FEB?style=for-the-badge"></a>
<a href="https://github.com/artclass11/Archy#live-mcp-server-streamable-http--stdio"><img alt="MCP Server Guide" src="https://img.shields.io/badge/MCP-Server%20Guide-5B5FC7?style=for-the-badge"></a>
<a href="https://github.com/artclass11/Archy/tree/main/docs"><img alt="Open Project Docs" src="https://img.shields.io/badge/Open-Project%20Docs-4B5563?style=for-the-badge"></a>
<a href="https://www.instagram.com/amormagics/"><img alt="Contact Instagram" src="https://img.shields.io/badge/Contact-Instagram-C13584?style=for-the-badge"></a>
</p>

**Status:** Software and MCP source are available. Optional Gemini services may have account quotas or billing; inspect the deployment and security requirements before public use.

The source ZIP contains project files, not a prebuilt installer. A public hosted API or MCP endpoint is not claimed unless explicitly linked above.

**Interested in acquiring, licensing or partnering on this project?** [Contact @amormagics on Instagram](https://www.instagram.com/amormagics/).

## Project documentation

<details>
<summary>Open full setup instructions, technical documentation and project details</summary>

# ArchPlan Monolith

An open-source architectural design studio, parametric 3D pipeline, and **Model Context Protocol (MCP)** server that turns natural-language prompts and site briefs into **in-depth architectural dossiers**, **interactive Three.js 3D massing**, **ready-to-run Blender 4.x / Unreal Engine 5 / FreeCAD scripts**, **4-slide editorial photography kits**, and **9:16 vertical architectural reels**—with an open-source core and optional Gemini-powered research, image and voice features. Gemini quota and any applicable billing depend on the configured Google account.

---

## Core Capabilities

- **Open-Source Studio + Local-First Tooling**:
  - **Architectural Dossier & PDF**: Parametric site analysis, room-by-room area schedule, structural envelope, finishes schedule, 9:16 reel storyboard, architectural detail story, and Instagram caption.
  - **Interactive 3D Viewport**: Real-time Three.js PBR massing with `3/4 Hero`, `Plan Top`, and `Eye Level` cameras plus `Golden Hour`, `Daylight`, and `Twilight` moods.
  - **4-Slide Editorial Photography Kit**: Browser-rendered 4:5 architectural plates (`Exterior Hero`, `Living Interior`, `Material Detail`, `Environmental Wide`) + 1-click ZIP export.
  - **9:16 Realistic Project Reel**: Built-in 60fps HTML5 Canvas showreel with instant `.webm` video export, plus headless Blender Cycles 1080×1920 animation script.
- **Free Open-Source 3D & BIM Exports**:
  - `archplan_blender.py` — Blender 4.x Cycles PBR materials, Nishita Physical Sky & 240-frame 9:16 animated camera flythrough.
  - `archplan_ue5.py` — Unreal Engine 5 Lumen Global Illumination, SkyAtmosphere & 9:16 `CineCameraActor`.
  - `archplan_freecad.py` — FreeCAD BIM workbench macro ready for IFC/STEP/DXF export.
  - `archplan_model.obj` — Universal Wavefront 3D geometry.
- **Live MCP Server (`Streamable HTTP` + `Stdio`)**:
  - Connect **ChatGPT**, **Claude Desktop**, **Cursor**, and **Windsurf** directly to ArchPlan Monolith tools (`create_full_working_project`, `generate_free_architecture_plan`, `export_blender_ue5_bundle`, `list_open_source_templates`, `generate_ai_architecture_plan`).
- **Automated Daily Research-Led Marathi Instagram Reel (`@arcstudio91` via Buffer)**:
  - GitHub Actions runs at **08:00 IST**, researches a fresh global architecture/building-tech story, creates four AI editorial visuals, generates Marathi TTS and verifies its transcript, then renders one original 9:16 H.264 Reel. When Marathi narration fails QA, it uses an original calm cinematic instrumental bed only. It validates sources, copy, media and duplicate state before submitting one Reel to Buffer.
  - Topics rotate across homes, cafés, restaurants, hotels, resorts, museums, auditoriums, clubs, workplaces, civic/industrial projects, AI, smart buildings, solar/storage, materials, sustainability, automation and building-product launches. See [the publishing guide](./docs/INSTAGRAM_BUFFER_AUTOMATION.md) and [Instagram content policy](./docs/INSTAGRAM_CONTENT_POLICY.md).
- **Automated Daily Email Digest (`artclassstudio11@gmail.com`)**:
  - Cron job (`0 8 * * *`) generates 2 trending architectural project ZIP bundles daily (Plan, Instagram Caption, Blender, UE5, FreeCAD, OBJ) using free open-source generation by default or optional Gemini enrichment.

---

## Quick Professional Setup

```bash
git clone https://github.com/your-org/archplan-monolith.git
cd archplan-monolith
npm install
npm run setup
npm run dev
```

Open `http://localhost:3000`. The studio boots immediately with a complete free architectural project—no API keys needed.

### CLI Free Project Generator
Generate a complete Blender / UE5 / FreeCAD / OBJ project folder directly from your terminal:
```bash
npm run generate -- "Monolithic coastal concrete pavilion with reflection pool"
```
Files are written to `./exports/<projectId>/`.

---

## Connect to ChatGPT, Claude & Cursor (MCP)

See [docs/MCP_SETUP.md](./docs/MCP_SETUP.md) for complete instructions.

- **Local Stdio (Claude Desktop / Cursor)**: Use [`claude_desktop_config.example.json`](./claude_desktop_config.example.json) or run `npm run mcp`.
- **ChatGPT Streamable HTTP (`POST /mcp`)**:
  - Expose locally for free via Cloudflare Tunnel:
    ```bash
    npx cloudflared tunnel --url http://localhost:3000
    ```
  - Or deploy via Docker / Cloud Run / Render (`Dockerfile`, `docker-compose.yml`, `render.yaml`) and connect ChatGPT to `https://<your-public-domain>/mcp`.

---

## Docker & Self-Hosting

```bash
docker compose up --build
```
Serves both the web studio and live `/mcp` endpoint on port `3000`.

---

## Documentation

- [Daily Marathi Instagram & Buffer Automation (`@arcstudio91`)](./docs/INSTAGRAM_BUFFER_AUTOMATION.md)
- [Live MCP Setup Guide (ChatGPT, Claude, Cursor)](./docs/MCP_SETUP.md)
- [Blender 4.x, Unreal Engine 5 & FreeCAD Workflow](./docs/BLENDER_UE5_FREECAD.md)
- [Contributing Guidelines](./CONTRIBUTING.md)
- [Security Policy](./SECURITY.md)

---

## Contact & License

- **Instagram**: [@amormagics](https://www.instagram.com/amormagics/)
- **License**: Released under the [MIT License](./LICENSE)


</details>
