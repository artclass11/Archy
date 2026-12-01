# ARCSTUDIO91 Instagram Editorial & Publishing Rules

This policy is applied by the daily GitHub Actions publisher. It is a practical pre-publication checklist, not a guarantee that Meta will approve a post or recommend it.

## Editorial identity

- Publish one original, research-led Marathi 9:16 Reel per day to the exact Buffer channel `arcstudio91`.
- Stories may cover every building and venue type: homes, apartments, cafes, restaurants, hotels, resorts, eco-lodges, museums, galleries, auditoriums, theatres, clubs, offices, coworking, retail, schools, universities, libraries, labs, healthcare, civic buildings, transport, industry, warehouses, data centres, parks, landscapes, heritage reuse and public spaces.
- Editorial pillars rotate through worldwide architecture and design, AI and digital design, smart buildings, solar and battery storage, low-carbon materials, circular construction, self-reliant homes, nature-positive design, low-maintenance systems, equipment and product innovation.
- Each daily story must add a clear Marathi point of view and a useful takeaway. Do not copy/paste another creator's post, script, reel, image or carousel.
- Keep a rolling history of recent slugs and headlines to reduce topic repetition.

## Research and factual checks

- Prioritise recent developments and state the actual announcement/event date separately from the source publication date where relevant.
- Use official manufacturer/project/architect sources for product specifications and project status, with independent corroboration for new-launch claims.
- A product launch is called a `verified_launch` only when at least two grounded sources exist and the manufacturer is corroborated by a source title or URL. Otherwise label the story a product spotlight or explainer.
- Name exact models, dates, pricing, availability, certifications, performance, savings and environmental claims only when supported by sources.
- Distinguish completed/built/operating projects from concepts, proposals, renders and design studies.
- Do not promise energy savings, payback periods, zero-carbon status, building performance, safety, lifespan or maintenance-free operation without evidence.
- Never present general educational material as site-specific structural, electrical, fire, code or engineering advice.

## Originality, AI disclosure and visual integrity

- Create fresh original story copy and fresh visuals for the daily subject. Do not fetch/re-upload other creators' imagery or add third-party watermarks.
- Generated images are illustrative concept visuals, not evidence that a real project exists or that a brand product looks exactly like the generated depiction.
- The Reel caption must disclose: `AI-generated conceptual visual; not a documentary photograph of the real project or product.`
- The Buffer Instagram payload must also set `metadata.instagram.isAiGenerated = true` so Buffer passes the native AI-generated disclosure to Instagram. The returned Buffer post ID confirms Buffer accepted the payload; it does not independently verify Instagram's final label rendering.
- For a branded product, do not generate fake logos or claim the generated image is an exact product image. Put sourced product facts in the narration/caption instead.
- Do not fabricate clients, architects, awards, locations, specifications, installations, manufacturers or before/after results.

## Music, narration and rights

- Attempt a natural Marathi narration. Run an audio language/transcription check and compare the transcript against the approved Marathi script.
- Use narration only when its language, intelligibility and transcript checks pass.
- If TTS is unavailable, garbled, in the wrong language or fails QA, remove the voice track and use the original synthesized calm cinematic music bed only.
- The background score is generated in the workflow; no commercial song, trending track, artist recording, movie score or unlicensed sample is embedded.
- Do not add music from an arbitrary download or source. Any future third-party music must have documented rights covering the intended Instagram use.

## Instagram publishing preflight

- Publish one Reel per day, not three near-identical single-post/carousel/Reel treatments of the same story.
- Use original 9:16 H.264 video at 1080 × 1920, AAC audio at or below 128 kbps, tested with FFprobe before submission.
- Keep the caption within Instagram's character limit, in natural Marathi, with a small set of relevant non-duplicated hashtags. Do not stuff tags.
- Avoid misleading hooks, false scarcity, artificial engagement bait, repetitive spam, fake giveaways, irrelevant hashtags and deceptive growth tactics.
- Do not publish hate, harassment, graphic violence, sexual content, dangerous instructions, regulated-goods promotion, scams, misinformation or other prohibited material.
- Do not publish an asset if sources are absent, required visuals fail validation, the caption fails Marathi QA, or the media file fails technical checks. Fail closed and report the reason.

## Account-level checks the automation cannot perform

Buffer can submit the media, but this workflow cannot inspect the logged-in Instagram Account Status screen or guarantee recommendation eligibility. The account owner should periodically check Instagram **Profile → Menu → Account Status → Recommendation Guidelines**, resolve any notices and confirm the account is eligible for recommendations. A technically successful Buffer submission is not proof of Instagram approval or reach.

## Output evidence

Every run stores `EDITORIAL_RESEARCH.md`, `daily-metadata.json` and `health-report.json`. The health report records the selected editorial pillar, story type, product details, source count, voiceover state, Buffer Reel ID and any self-healing action.
