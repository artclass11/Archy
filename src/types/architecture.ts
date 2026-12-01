export interface PlanRequest {
  prompt: string;
  plotSize: string;
  facing: string;
  style: string;
  bedrooms: string;
  budget: string;
  features: string;
  visualShots?: [string, string, string, string];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ArchitecturePlanResult {
  projectId: string;
  text: string;
  heroImage: string | null;
  interiorImage: string | null;
  detailImage: string | null;
  wideShotImage: string | null;
  sources: GroundingSource[];
  imageWarning?: string | null;
}

export interface ReelGenerationRequest {
  prompt: string;
  style: string;
  plotSize: string;
  heroImage: string | null;
  interiorImage: string | null;
  detailImage: string | null;
  wideShotImage: string | null;
}

export interface ReelGenerationResult {
  videoUrl: string;
  mimeType: string;
}
