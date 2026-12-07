import type { ScamCategory, ScamChannel } from "@/types/prototype";

export interface MockFeedbackInput {
  analysisId: string;
  outcome: "helped_avoid" | "helped_confirm" | "incorrect_or_unclear";
  reason?: string;
  note?: string;
}

export async function submitMockFeedback(
  input: MockFeedbackInput,
): Promise<{ ok: true; feedbackId: string }> {
  await new Promise((r) => setTimeout(r, 250));
  return {
    ok: true,
    feedbackId: `sim_fb_${input.analysisId.slice(-6)}_${Date.now().toString(36)}`,
  };
}

export interface MockReportInput {
  category: ScamCategory;
  channel: ScamChannel;
  content: string;
  url?: string;
  incidentDate?: string;
  alreadyAffected: boolean;
  consentModeration: boolean;
  consentResearch: boolean;
}

export async function submitMockReport(
  input: MockReportInput,
): Promise<{ ok: true; reportId: string }> {
  await new Promise((r) => setTimeout(r, 400));
  if (input.content.toLowerCase().includes("[sim:report_error]")) {
    throw new Error("SIMULATED_REPORT_ERROR");
  }
  return {
    ok: true,
    reportId: `sim_rep_${Date.now().toString(36)}`,
  };
}
