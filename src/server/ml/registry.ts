import { AppError } from "@/server/errors/app-error";
import { assertRole, type ServerSessionContext } from "@/server/security/auth-boundary";
import {
  FEATURE_PIPELINE_VERSION,
  type MlModelMetadata,
  type ModelLifecycleStatus,
} from "./types";

const modelRegistry: MlModelMetadata[] = [
  {
    modelId: "sajag-tfidf-svm",
    modelName: "TF-IDF (Word+Char) Linear SVM Baseline",
    modelVersion: "0.1.0-exp",
    architecture: "tfidf_linear_svm",
    trainingDatasetVersion: "ds-0.1.0-synthetic",
    featurePipelineVersion: FEATURE_PIPELINE_VERSION,
    languages: ["bangla", "banglish", "english", "mixed"],
    licenseType: "MIT (First-Party)",
    approvalStatus: "pending_review",
    deploymentStatus: "evaluated",
    evalSummary: { evalCount: 16, f1: 0.75, brierScore: 0.1951 },
    trainedAt: "2026-12-06T00:00:00Z",
  },
  {
    modelId: "sajag-tfidf-lr",
    modelName: "TF-IDF (Word+Char) Logistic Regression Baseline",
    modelVersion: "0.1.0-exp",
    architecture: "tfidf_logistic_regression",
    trainingDatasetVersion: "ds-0.1.0-synthetic",
    featurePipelineVersion: FEATURE_PIPELINE_VERSION,
    languages: ["bangla", "banglish", "english", "mixed"],
    licenseType: "MIT (First-Party)",
    approvalStatus: "pending_review",
    deploymentStatus: "evaluated",
    evalSummary: { evalCount: 16, f1: 0.6667, brierScore: 0.1577 },
    trainedAt: "2026-12-06T00:00:00Z",
  },
  {
    modelId: "sajag-tfidf-nb",
    modelName: "TF-IDF Multinomial Naive Bayes Baseline",
    modelVersion: "0.1.0-exp",
    architecture: "tfidf_naive_bayes",
    trainingDatasetVersion: "ds-0.1.0-synthetic",
    featurePipelineVersion: FEATURE_PIPELINE_VERSION,
    languages: ["bangla", "banglish", "english", "mixed"],
    licenseType: "MIT (First-Party)",
    approvalStatus: "pending_review",
    deploymentStatus: "evaluated",
    evalSummary: { evalCount: 16, f1: 0.6667, brierScore: 0.288 },
    trainedAt: "2026-12-06T00:00:00Z",
  },
];

export function listRegisteredModels(): readonly MlModelMetadata[] {
  return modelRegistry;
}

export function getActiveProductionModel(): MlModelMetadata | null {
  return (
    modelRegistry.find(
      (m) => m.deploymentStatus === "production" && m.approvalStatus === "approved",
    ) ?? null
  );
}

/**
 * Governance-controlled model promotion.
 * Blocks promoting unapproved models into staging or production.
 */
export function promoteMlModel(params: {
  session: ServerSessionContext | null;
  modelId: string;
  targetStatus: ModelLifecycleStatus;
}): MlModelMetadata {
  assertRole(params.session, ["admin", "system_operator"]);
  const model = modelRegistry.find((m) => m.modelId === params.modelId);
  if (!model) {
    throw new AppError("NOT_FOUND", `Model '${params.modelId}' not found.`, 404);
  }

  if (
    (params.targetStatus === "staging" || params.targetStatus === "production") &&
    model.approvalStatus !== "approved"
  ) {
    throw new AppError(
      "AUTHORISATION_ERROR",
      `Cannot promote unapproved model '${params.modelId}' to '${params.targetStatus}'.`,
      403,
    );
  }

  model.deploymentStatus = params.targetStatus;
  return model;
}
