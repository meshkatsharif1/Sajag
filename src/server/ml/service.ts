import "server-only";

import { getActiveProductionModel } from "./registry";
import {
  FEATURE_PIPELINE_VERSION,
  mlClassificationResponseSchema,
  type MlClassificationRequest,
  type MlClassificationResponse,
} from "./types";

/**
 * Fail-safe ML classification service boundary.
 * Returns status="disabled" when no approved production model is active,
 * and status="unavailable" on timeout/network errors — never fabricates predictions.
 */
export async function classifyWithMlService(
  req: Omit<MlClassificationRequest, "feature_version">,
): Promise<MlClassificationResponse> {
  const activeModel = getActiveProductionModel();
  if (!activeModel) {
    return {
      model_id: "none",
      model_version: "0.0.0",
      feature_version: FEATURE_PIPELINE_VERSION,
      predicted_class: "uncertain",
      predicted_category: "none",
      internal_score: 0,
      status: "disabled",
    };
  }

  const inferenceUrl = process.env.ML_INFERENCE_URL;
  if (!inferenceUrl) {
    return {
      model_id: activeModel.modelId,
      model_version: activeModel.modelVersion,
      feature_version: FEATURE_PIPELINE_VERSION,
      predicted_class: "uncertain",
      predicted_category: "none",
      internal_score: 0,
      status: "unavailable",
    };
  }

  try {
    const res = await fetch(inferenceUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.ML_INFERENCE_TOKEN
          ? { authorization: `Bearer ${process.env.ML_INFERENCE_TOKEN}` }
          : {}),
      },
      body: JSON.stringify({
        text: req.text,
        language: req.language,
        feature_version: FEATURE_PIPELINE_VERSION,
      }),
      signal: AbortSignal.timeout(1500),
    });

    if (!res.ok) {
      return {
        model_id: activeModel.modelId,
        model_version: activeModel.modelVersion,
        feature_version: FEATURE_PIPELINE_VERSION,
        predicted_class: "uncertain",
        predicted_category: "none",
        internal_score: 0,
        status: "failed",
      };
    }

    const parsed = mlClassificationResponseSchema.safeParse(await res.json());
    if (!parsed.success) {
      return {
        model_id: activeModel.modelId,
        model_version: activeModel.modelVersion,
        feature_version: FEATURE_PIPELINE_VERSION,
        predicted_class: "uncertain",
        predicted_category: "none",
        internal_score: 0,
        status: "failed",
      };
    }

    return parsed.data;
  } catch {
    return {
      model_id: activeModel.modelId,
      model_version: activeModel.modelVersion,
      feature_version: FEATURE_PIPELINE_VERSION,
      predicted_class: "uncertain",
      predicted_category: "none",
      internal_score: 0,
      status: "unavailable",
    };
  }
}
