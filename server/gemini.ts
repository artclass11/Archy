import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import type {
  ArchitecturePlanResult,
  GroundingSource,
  PlanRequest,
  ReelGenerationRequest,
  ReelGenerationResult,
} from "../src/types/architecture";

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.ARCHY)?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY (or ARCHY) is not configured. Please add it in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function mapGeminiError(error: any, fallbackMessage: string): Error & { statusCode?: number } {
  const message = String(error?.message || fallbackMessage);
  const status = Number(error?.status || error?.statusCode || 500);

  if (status === 403 || message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")) {
    const err: Error & { statusCode?: number } = new Error(
      "API key invalid or permission denied. Please check your key in Settings > Secrets."
    );
    err.statusCode = 403;
    return err;
  }

  if (status === 429 || message.includes("RESOURCE_EXHAUSTED") || message.toLowerCase().includes("quota")) {
    const err: Error & { statusCode?: number } = new Error(
      "Quota exceeded or billing-enabled API key required for this model. Select a paid key in Settings > Secrets."
    );
    err.statusCode = 429;
    return err;
  }

  const err: Error & { statusCode?: number } = new Error(message);
  err.statusCode = status >= 400 && status < 600 ? status : 500;
  return err;
}

function extractImageFromResponse(res: any): string | null {
  const parts = res?.candidates?.[0]?.content?.parts ?? [];
  for (const part of parts) {
    if (part?.inlineData?.data) {
      const mimeType = part.inlineData.mimeType || "image/png";
      return `data:${mimeType};base64,${part.inlineData.data}`;
    }
  }
  return null;
}

export async function generateArchitecturePlan(
  request: PlanRequest
): Promise<ArchitecturePlanResult> {
  const ai = getGeminiClient();

  const projectId = `AP-${Math.floor(10000 + Math.random() * 90000)}`;
  const subStyles = [
    "Monolithic Brutalism",
    "Tropical Modernism",
    "Japanese Wabi-Sabi Timber",
    "Biophilic Passive Solar",
    "Nordic Tectonic Minimalism",
    "Desert Rammed-Earth Modern",
    "Adaptive Industrial Pavilion",
    "Cantilevered Coastal Contemporary",
  ];
  const materialPalettes = [
    "board-formed concrete, smoked oak, and patinated bronze",
    "charred cedar shou sugi ban, limestone, and low-iron glazing",
    "rammed earth, raw travertine, and weathered corten steel",
    "lime plaster, terrazzo, teak louvers, and blackened steel",
    "cast concrete, Douglas fir glulam beams, and honed basalt",
  ];
  const environments = [
    "coastal cliffside overlooking open water",
    "dense tropical forest clearing with natural contours",
    "arid desert mesa with dramatic diurnal light",
    "terraced hillside overlooking an urban valley",
    "misty alpine meadow framed by evergreens",
  ];
  const lightingDirectives = [
    "dramatic golden hour raking sunlight with warm interior glow",
    "soft diffused overcast architectural photography daylight",
    "crisp morning sun casting crisp geometric louver shadows",
    "blue-hour twilight illuminating double-height interior volumes",
  ];

  const selectedSubStyle = subStyles[Math.floor(Math.random() * subStyles.length)];
  const selectedMaterial = materialPalettes[Math.floor(Math.random() * materialPalettes.length)];
  const selectedEnv = environments[Math.floor(Math.random() * environments.length)];
  const selectedLighting = lightingDirectives[Math.floor(Math.random() * lightingDirectives.length)];

  const conceptPrompt = request.prompt?.trim()
    ? request.prompt.trim()
    : `Design a globally trending ${request.style} residence on a ${request.plotSize} site with ${request.features}.`;

  const textPrompt = `
Act as a Principal Architect and Lead Spatial Strategist. Produce an in-depth, construction-informed architectural concept plan and cinematography specification.

Project Reference: ${projectId}
Design Brief / Vision Prompt: ${conceptPrompt}

Site & Program Parameters:
- Plot Size / Area: ${request.plotSize}
- Facing / Orientation: ${request.facing}
- Architectural Language: ${request.style} (with ${selectedSubStyle} nuance)
- Program Scale: ${request.bedrooms}
- Budget Tier: ${request.budget}
- Key Features & Constraints: ${request.features}
- Primary Material Direction: ${selectedMaterial}
- Environmental Setting: ${selectedEnv}

Use Google Search grounding where helpful to incorporate authentic contemporary passive-design standards, structural spans, and globally recognized architectural benchmarks relevant to this brief.

Output clean, well-structured Markdown using ONLY these exact top-level headings in order (no introductory chatter before the first heading):

# Project Brief & Site Analysis
Summarize the core architectural thesis, solar orientation (${request.facing}), prevailing wind/passive ventilation strategy, microclimate response, and site setback logic.

# Spatial Zoning & Area Schedule
Explain the massing hierarchy, threshold sequence, public-to-private circulation, and vertical volume relationships. Include a Markdown table listing each major zone/room, approximate dimensions, area (sq.ft / sqm), and daylight exposure.

# Structural System & Building Envelope
Detail the foundation strategy, primary structural grid (columns/shear walls/cantilevers), roof assembly, thermal insulation, shading devices, and acoustic/waterproofing assemblies.

# Materials & Finishes Schedule
Provide a curated schedule covering Exterior Facade, Structural Accents, Interior Flooring, Walls & Ceilings, Glazing & Fenestration, and Bespoke Hardware anchored around ${selectedMaterial}.

# Lighting & Landscape Integration
Describe natural daylighting apertures, architectural artificial lighting scenes (2700K–3000K wash/grazing), native planting, water retention, and indoor-outdoor courtyard transitions.

# Reel Storyboard & Cinematography Script
Write a 4-beat, 10-second vertical (9:16) architectural walkthrough reel script showing the realistic lived-in feel of the project:
- Beat 1 (0.0s–2.5s): Exterior Approach & Facade Reveal (camera motion, focal light, ambient sound cue)
- Beat 2 (2.5s–5.0s): Threshold & Double-Height Living Interior (camera glide, spatial depth)
- Beat 3 (5.0s–7.5s): Tactile Material & Shadow Detail (macro tracking shot)
- Beat 4 (7.5s–10.0s): Environmental Wide Pull-Back at Dusk (drone/crane reveal)

# Architecture Detail Story
Write a concise, evocative narrative connecting the building's signature tactile detail, natural light, climate, and human experience.

# Instagram Caption
Write a ready-to-post Instagram caption incorporating the architectural story, key design highlights, and 8–10 curated architectural hashtags.
`;

  const baseImagePrompt = `Minimalist modern architectural photography, cinema-grade realism, inspired by Tadao Ando and Peter Zumthor stillness. Real built ${request.style} residence (${request.bedrooms}): "${conceptPrompt}". Sub-style: ${selectedSubStyle}. Materials: ${selectedMaterial}. Setting: ${selectedEnv}. Lighting: ${selectedLighting}. Key features: ${request.features}. Shot on 35mm anamorphic architectural tilt-shift lens, natural film grain, subtle atmospheric mist, wet honed basalt reflections, soft 2700K interior bounce light, muted editorial color palette, zero clutter, zero text overlays, Architectural Digest editorial quality. Seed ${projectId}.`;

  const heroImagePrompt = `${baseImagePrompt} Exterior three-quarter architectural hero frame at quiet blue-hour dusk showing cantilevered monolithic planes, slender black mullions, warm interior glow, and calm mirror reflection pool.`;
  const interiorImagePrompt = `${baseImagePrompt} Minimalist double-height living pavilion interior frame, floor-to-ceiling frameless glazing looking onto mist, travertine floor, low-profile linen seating, raking sunlight and soft shadows.`;
  const detailImagePrompt = `${baseImagePrompt} Close-up architectural tectonic detail frame highlighting board-formed concrete grain, hairline blackened-steel shadow reveal, Burma teak louvers, and warm grazing sunlight.`;
  const wideShotImagePrompt = `${baseImagePrompt} Expansive wide-angle environmental cinema frame at dusk showing the minimal pavilion quietly anchored into the surrounding terrain and horizon.`;

  try {
    const textPromise = ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: textPrompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        tools: [{ googleSearch: {} }],
      },
    });

    const imageErrors: string[] = [];
    const generateSafeImage = async (prompt: string, label: string) => {
      for (const imgModel of ["gemini-nano-banana-2.1", "gemini-3.1-flash-lite-image"]) {
        try {
          const res = await ai.models.generateContent({
            model: imgModel,
            contents: prompt,
            config: { imageConfig: { aspectRatio: "3:4" } },
          });
          const extracted = extractImageFromResponse(res);
          if (extracted) return extracted;
        } catch (err: any) {
          console.error(`${label} (${imgModel}) image generation failed:`, err?.message || err);
          imageErrors.push(err?.message || `${label} failed`);
        }
      }
      return null;
    };

    const [textResponse, heroImage, interiorImage, detailImage, wideShotImage] =
      await Promise.all([
        textPromise,
        generateSafeImage(heroImagePrompt, "Hero"),
        generateSafeImage(interiorImagePrompt, "Interior"),
        generateSafeImage(detailImagePrompt, "Detail"),
        generateSafeImage(wideShotImagePrompt, "WideShot"),
      ]);

    const groundingChunks =
      textResponse.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const sources: GroundingSource[] = [];
    const seenUris = new Set<string>();
    for (const chunk of groundingChunks) {
      const uri = chunk?.web?.uri;
      const title = chunk?.web?.title;
      if (uri && !seenUris.has(uri)) {
        seenUris.add(uri);
        sources.push({ title: title || uri, uri });
      }
    }

    const noImagesGenerated =
      !heroImage && !interiorImage && !detailImage && !wideShotImage;
    const imageWarning =
      noImagesGenerated && imageErrors.length > 0
        ? "Architectural renders require a billing-enabled Gemini API key in Settings > Secrets. The full in-depth architectural plan was generated below."
        : null;

    return {
      projectId,
      text: textResponse.text || "Failed to generate architectural plan.",
      heroImage,
      interiorImage,
      detailImage,
      wideShotImage,
      sources,
      imageWarning,
    };
  } catch (error: any) {
    console.error("Gemini Plan Generation Error:", error);
    throw mapGeminiError(error, "Failed to generate the architectural plan.");
  }
}

export async function generateArchitectureReel(
  request: ReelGenerationRequest
): Promise<ReelGenerationResult> {
  const ai = getGeminiClient();

  const referenceImages = [
    request.heroImage,
    request.interiorImage,
    request.wideShotImage,
    request.detailImage,
  ]
    .filter((img): img is string => Boolean(img && img.includes(",")))
    .slice(0, 3);

  const inputParts: Array<
    | { type: "image"; mime_type: string; data: string }
    | { type: "text"; text: string }
  > = [];

  for (const dataUrl of referenceImages) {
    const [header, base64Data] = dataUrl.split(",");
    const mimeMatch = header.match(/data:(image\/[a-zA-Z0-9+.-]+);base64/);
    if (mimeMatch && base64Data) {
      inputParts.push({
        type: "image",
        mime_type: mimeMatch[1],
        data: base64Data,
      });
    }
  }

  const reelPrompt = `Create a photorealistic, minimal modern 9:16 vertical architectural cinema reel showcasing a quiet ${request.style} residence on a ${request.plotSize} site. Vision: ${request.prompt}. Slow stabilized Steadicam glide from misty blue-hour exterior across reflecting water through floor-to-ceiling low-iron glass into the serene living pavilion, subtle 2700K interior bounce light, natural micro-grain, 35mm cinema lens realism, muted architectural color grading, zero text overlays, zero distortion.`;

  inputParts.push({
    type: "text",
    text: reelPrompt,
  });

  try {
    const interaction = await ai.interactions.create(
      {
        model: "gemini-omni-1.2-flash",
        input: inputParts,
        background: false,
        store: false,
        stream: false,
        response_format: {
          type: "video",
          aspect_ratio: "9:16",
          duration: "10s",
          resolution: "720p",
        },
      },
      { timeout: 300000 }
    );

    const videoPart = interaction.output_video;
    if (!videoPart?.data) {
      throw new Error("Video model completed without returning video frames.");
    }

    const mimeType = videoPart.mime_type || "video/mp4";
    return {
      videoUrl: `data:${mimeType};base64,${videoPart.data}`,
      mimeType,
    };
  } catch (error: any) {
    console.error("Gemini Reel Generation Error:", error);
    throw mapGeminiError(error, "Failed to generate the realistic project reel.");
  }
}
