import type {
  ArchitecturePlanResult,
  PlanRequest,
  ReelGenerationRequest,
  ReelGenerationResult,
} from "../types/architecture";
import { generateFreeOpenSourcePlan } from "../../shared/opensourceArch";
import { renderFreeStudioPlates } from "./freeStudioRenderer";

export type {
  ArchitecturePlanResult,
  GroundingSource,
  PlanRequest,
  ReelGenerationRequest,
  ReelGenerationResult,
} from "../types/architecture";

export async function generateArchitecturePlan(
  request: PlanRequest
): Promise<ArchitecturePlanResult> {
  const response = await fetch("/api/generate-plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to generate architectural plan.");
  }
  return data as ArchitecturePlanResult;
}

export async function generateFreeArchitecturePlan(
  request: PlanRequest
): Promise<ArchitecturePlanResult> {
  let baseResult: ArchitecturePlanResult;
  try {
    const response = await fetch("/api/generate-free-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    if (response.ok) {
      baseResult = (await response.json()) as ArchitecturePlanResult;
    } else {
      baseResult = generateFreeOpenSourcePlan(request);
    }
  } catch {
    baseResult = generateFreeOpenSourcePlan(request);
  }

  try {
    const plates = renderFreeStudioPlates(request);
    return {
      ...baseResult,
      heroImage: plates.heroImage,
      interiorImage: plates.interiorImage,
      detailImage: plates.detailImage,
      wideShotImage: plates.wideShotImage,
    };
  } catch {
    return baseResult;
  }
}

export async function generateArchitectureReel(
  request: ReelGenerationRequest
): Promise<ReelGenerationResult> {
  const response = await fetch("/api/generate-reel", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to generate realistic AI reel.");
  }
  return data as ReelGenerationResult;
}

export async function triggerDailyDigest(): Promise<{ message: string }> {
  const response = await fetch("/api/cron/trigger-daily", {
    method: "POST",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to trigger daily email digest.");
  }
  return { message: data.message || "Daily architecture email sent successfully." };
}
