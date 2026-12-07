import { z } from "zod";

export const FEATURE_PIPELINE_VERSION = "ml-feat-1.0.0";

export type ModelLifecycleStatus =
  | "experimental"
  | "evaluated"
  | "review_required"
  | "approved"
  | "staging"
  | "production"
  | "deprecated";

export interface MlModelMetadata {
  modelId: string;
  modelName: string;
  modelVersion: string;
  architecture: string;
  trainingDatasetVersion: string;
  featurePipelineVersion: string;
  languages: string[];
  licenseType: string;
  approvalStatus: "pending_review" | "approved" | "rejected";
  deploymentStatus: ModelLifecycleStatus;
  evalSummary: {
    evalCount: number;
    f1: number;
    brierScore: number;
  };
  trainedAt: string;
}

export const mlClassificationRequestSchema = z.object({
  text: z.string().min(1).max(2000),
  language: z.enum(["bangla", "banglish", "english", "mixed", "uncertain"]),
  feature_version: z.string().min(1).max(32),
});

export type MlClassificationRequest = z.infer<typeof mlClassificationRequestSchema>;

export const mlClassificationResponseSchema = z.object({
  model_id: z.string(),
  model_version: z.string(),
  feature_version: z.string(),
  predicted_class: z.enum(["scam", "legitimate", "uncertain"]),
  predicted_category: z.string(),
  internal_score: z.number().min(0).max(1),
  status: z.enum(["completed", "disabled", "unavailable", "failed"]),
});

export type MlClassificationResponse = z.infer<typeof mlClassificationResponseSchema>;
