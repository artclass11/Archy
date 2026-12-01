# Daily Marathi Instagram Automation (Buffer + GitHub Actions)

This repository includes a 100% automated, zero-human daily workflow (`.github/workflows/daily-instagram-buffer.yml`) that publishes **3 Marathi Instagram formats** every day to your connected Buffer Instagram channel **`arcstudio91`**:

1. **Single Instagram Post** — Marathi title, architectural story, dimensions, and Exterior Hero render (`01_hero.jpg`).
2. **4-Slide Instagram Carousel** — 4 rendered `1080 × 1350` architectural plates (`Exterior Hero`, `Living Interior`, `Material Detail`, `Site Context`) with a complete Marathi slide-by-slide caption.
3. **9:16 Vertical Instagram Reel** — 12-second `1080 × 1920` H.264 `.mp4` walkthrough (`reel_9x16.mp4`) with Marathi Reel caption and hashtags.

---

## Setup Checklist

1. **GitHub Secrets**:
   - Open your GitHub repository → **Settings → Secrets and variables → Actions**.
   - **`AMORDER`**: Your Buffer API key connected to `@arcstudio91`.
   - **`ARCHY`**: Your Google Gemini API key (automatically enriches daily Marathi architectural captions, and upgrades renders/reels whenever image/video quota is enabled, with automatic free open-source fallback).
2. **Buffer Instagram Channel**:
   - Ensure **`arcstudio91`** is connected as an **Instagram Business or Creator** channel inside Buffer.
   - The publisher automatically queries Buffer GraphQL (`https://api.buffer.com`) for your organization and resolves the `arcstudio91` channel ID.
3. **Public Media Delivery**:
   - The workflow renders `01_hero.jpg`–`04_wide.jpg` and `reel_9x16.mp4` using free open-source `rsvg-convert` and `ffmpeg` on GitHub Actions, then pushes them to the `media-assets` branch so Buffer can fetch them over public HTTPS (`raw.githubusercontent.com`).
   - Make sure the repository is **Public** (or configure `PUBLIC_MEDIA_BASE_URL` if hosting rendered assets elsewhere).
4. **Schedule & Manual Test**:
   - Runs automatically every day at **08:00 AM IST** (`02:30 UTC`). GitHub Actions generates and submits the day's assets to Buffer; Buffer then publishes them at the connected channel's queue times.
   - You can trigger an immediate run anytime from **Actions → Daily Marathi Instagram Automation (Buffer) → Run workflow**.

---

## Self-Healing & Content Improvement Engine

- **Zero-Duplicate Idempotent Publishing**: `automation-state.json` on `media-assets` remembers which formats (`singlePostId`, `carouselId`, `reelId`) already succeeded each day. If a transient network hiccup interrupts one format, retries automatically skip finished posts and heal only the missing item.
- **Non-Repeating Daily Concepts (12 Architectural Styles)**: `recentSlugs` and `recentTitles` rotate concepts without back-to-back repeats and instruct `ARCHY` (`gemini-4-hydrogen`) to avoid recent themes.
- **Marathi Quality Audit & Repair**: Every AI or template caption is checked for Marathi Devanagari density, `@arcstudio91` / `@amormagics` attribution, hashtag deduplication, and Instagram's 2,200-character cap—automatically healing weak or malformed drafts.
- **Media Integrity Verification**: Every `.jpg` (`FFD8` magic bytes + file size) and `reel_9x16.mp4` (`ftyp` header + stereo AAC audio track) is validated before pushing; corrupted AI outputs automatically regenerate via `rsvg-convert` and `ffmpeg`.
- **Resilient Buffer & Git Retries**: Buffer GraphQL retries transient `429` / `5xx` / timeout failures with exponential backoff, and git pushes rebase automatically on concurrent updates.

---

## Local Verification

Test the Marathi generator and payload without publishing:
```bash
npm run verify:marathi
```
