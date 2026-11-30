import type {
  ArchitecturePlanResult,
  PlanRequest,
  ReelGenerationRequest,
  ReelGenerationResult,
} from "../types/architecture";
import { generateFreeOpenSourcePlan } from "../../shared/opensourceArch";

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
  try {
    const response = await fetch("/api/generate-free-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    if (response.ok) {
      return (await response.json()) as ArchitecturePlanResult;
    }
  } catch {
    // Fallback to identical pure local open-source engine
  }
  return generateFreeOpenSourcePlan(request);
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
