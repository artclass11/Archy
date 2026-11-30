# Security Policy

## Reporting a Vulnerability

Please do **not** open public GitHub issues for security vulnerabilities or leaked credentials.

Instead, reach out directly via Instagram DM at **[@amormagics](https://www.instagram.com/amormagics/)** or submit a private security advisory on GitHub.

## Security Architecture

- Never commit `.env` files or API keys.
- All optional Gemini API requests and Gmail SMTP dispatch stay strictly server-side inside `server/` and `server.ts`.
- All incoming HTTP payloads to `/api/*` are validated and bounded before processing.
- The Free Open-Source studio mode, Three.js viewport, Blender/UE5/FreeCAD exporters, and 4/5 MCP tools require **no external API keys**.
