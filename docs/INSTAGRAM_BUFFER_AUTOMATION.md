# ARCSTUDIO91 Daily Research-Led Marathi Reel

The active workflow is `.github/workflows/daily-instagram-buffer.yml`. GitHub Actions is scheduled for **08:00 Asia/Kolkata** and prepares **one original Reel per day** for the Buffer Instagram channel `arcstudio91`. The scheduled run defaults to Buffer `shareNow`, so it submits the Reel for immediate publishing when the GitHub runner reaches the publish step. GitHub runner startup and platform processing can still introduce delays. Manual `addToQueue` remains available.

## Editorial coverage

The daily editor researches one fresh, source-grounded topic and rotates across:
- Global architecture and design innovation, adaptive reuse and contemporary minimalism.
- Homes, apartments, cafés, restaurants, hotels, resorts and eco-lodges.
- Museums, galleries, auditoriums, theatres, clubs and cultural venues.
- Offices, retail, schools, universities, libraries, labs, healthcare, civic and industrial projects.
- AI, digital twins, BIM, generative design, robotics and smart buildings.
- Solar, batteries, microgrids, heat pumps, automation and resilient/self-reliant homes.
- Low-carbon materials, circular construction, water, biodiversity, low-maintenance systems, equipment and building-product innovation.

It is not a villa-only content cycle. The scheduler stores recent slugs and Marathi headlines to reduce repeated topics.

## Daily production flow

1. **Research** — Gemini with Google Search grounding creates a new Marathi editorial package. It prioritises recent developments and distinguishes new launches from product spotlights, explainers and case studies.
2. **Source gate** — sources are stored in `EDITORIAL_RESEARCH.md`. New-launch stories require at least two grounded sources, and a named manufacturer/product must be corroborated by a source title or URL. Unsupported brand claims fail closed.
3. **Copy QA** — natural Devanagari Marathi, account attribution, caption depth and non-spam hashtag checks are required. A generic old villa caption is not used as a fallback for a researched story.
4. **Visuals** — four distinct AI-generated editorial shots are created for the same subject and assembled into a 9:16 cinematic Reel. If the required generated images fail, the workflow stops rather than publishing a generic placeholder.
5. **AI disclosure** — the Buffer API payload sets Instagram metadata `isAiGenerated: true` for the AI-created Reel so Buffer can pass the native AI info disclosure to Instagram.
6. **Voice and music** — Gemini TTS attempts a Marathi narration. A second audio-understanding pass identifies the spoken language and transcribes the audio; the transcript is compared with the approved Marathi script. A voice track is accepted only when it is clear Marathi and passes the similarity gate. Otherwise, the Reel uses an original synthesized soothing cinematic instrumental score only.
7. **Render and validate** — FFmpeg creates slow camera motion and soft cross-dissolves. FFprobe verifies 1080 × 1920 H.264 video and AAC audio no higher than 128 kbps before upload.
8. **Publish** — only the daily Reel is submitted to the exact `@arcstudio91` Buffer channel. The system does not send a duplicate single post and carousel for the same story.
9. **Verify and report** — the workflow saves Buffer's Reel ID, research provenance, voiceover state, quality information and retry/self-healing notes.

## One-time configuration

GitHub → `artclass11/Archy` → **Settings → Secrets and variables → Actions**:

- `AMORDER`: Buffer API key with access to the `arcstudio91` Instagram channel.
- `ARCHY`: existing Gemini API key used for grounded editorial research, image generation, speech generation and audio QA.

Optional Actions variables:
- `EDITORIAL_TEXT_MODEL` — defaults to `gemini-3.8-flash`.
- `GEMINI_TTS_MODEL` — defaults to `gemini-3.8-flash-tts`.
- `GEMINI_TTS_VOICE` — defaults to `Kore`.
- `VOICEOVER_QA_MODEL` — defaults to `gemini-3.8-flash`.

Gemini API quota and any applicable billing are governed by the configured Google account. No additional music subscription, stock-media API or third-party music asset is required by this workflow.

## Publishing schedule

- GitHub Actions prepares the daily Reel at **08:00 IST (02:30 UTC)**.
- Scheduled Buffer mode is `shareNow`, so the Reel is submitted for immediate publishing after the 08:00 IST generation run. Select `addToQueue` in a manual run when you prefer Buffer's queue slots.
- To run manually, open **Actions → ARCSTUDIO91 Daily Research-Led Marathi Reel (Buffer) → Run workflow**.
- Manual `shareNow` mode is available for an intentional immediate test.

## Self-healing and duplicate protection

- One concurrency group prevents overlapping daily runs.
- The `media-assets` branch stores `automation-state.json`, including the latest Buffer Reel ID for each date.
- A retry skips a Reel already accepted by Buffer, and retries only when no accepted post ID was saved.
- Gemini and Buffer temporary failures retry with bounded backoff.
- Invalid image assets, unsupported audio, missing source evidence, failed Marathi QA, invalid H.264/AAC media and inaccessible public media URLs stop the publish step.
- The daily artifact contains `EDITORIAL_RESEARCH.md`, `daily-metadata.json`, `latest.json` and `health-report.json`.

## Instagram content rules

See [INSTAGRAM_CONTENT_POLICY.md](./INSTAGRAM_CONTENT_POLICY.md) for originality, source accuracy, AI-visual disclosure, copyright/music, caption and pre-publication requirements.

The automation cannot read Instagram's in-app Account Status or guarantee recommendation eligibility. The account owner should periodically check **Instagram Profile → Menu → Account Status → Recommendation Guidelines**. Buffer acceptance only proves that Buffer accepted the submission; it is not proof that Instagram approved, published or recommended the Reel.

## Local checks

```bash
npm ci
npm run lint
npm run verify:marathi
npm run build
```

The dry run validates the local project and copy path; it does not perform real Gemini generation or submit content to Buffer.
