"use client";

import { ResultDashboard } from "@/components/results/ResultDashboard";
import type { VerdictAssessment } from "@/server/verdict/types";

interface VerdictResultCardProps {
  assessment: VerdictAssessment;
  locale: "bn" | "en";
}

export function VerdictResultCard({
  assessment,
  locale,
}: VerdictResultCardProps) {
  return <ResultDashboard assessment={assessment} locale={locale} />;
}
