# Contributing to ArchPlan Monolith

Thank you for helping improve ArchPlan Monolith! We welcome bug reports, architectural prompt templates, rendering improvements, export tools, and documentation updates.

## Development Workflow

1. **Fork & Clone** the repository:
   ```bash
   git clone https://github.com/your-username/archplan-monolith.git
   cd archplan-monolith
   npm install
   ```
2. **Create a Feature Branch**:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Configure Local Environment**:
   ```bash
   cp .env.example .env
   ```
   Never commit `.env` files or API keys. All `@google/genai` calls must remain strictly server-side inside `server/` and `server.ts`.
4. **Verify Before Submitting**:
   ```bash
   npm run lint
   npm run build
   ```
5. **Open a Pull Request** using the repository PR template and clearly describe what changed and how you verified it.

## Coding Standards

- Keep TypeScript strict (`tsc --noEmit` must pass with zero errors).
- Keep all AI SDK calls, secret handling, and email delivery server-side.
- Validate all incoming API payloads before passing them to upstream models.
- Follow the minimalist obsidian architectural UI style (`tailwindcss` utilities, no inline styles).
