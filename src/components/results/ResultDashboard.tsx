"use client";

import { useEffect } from "react";
import Link from "next/link";
import { BookOpen, Flag, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { trackResultEvent } from "@/lib/analytics/events";
import type { VerdictAssessment } from "@/server/verdict/types";
import { AssessmentExplanation } from "./AssessmentExplanation";
import { EvidenceList } from "./EvidenceList";
import { RecommendedActions } from "./RecommendedActions";
import { ResultFeedbackSection } from "./ResultFeedbackSection";
import { VerdictSummary } from "./VerdictSummary";

interface ResultDashboardProps {
  assessment: VerdictAssessment;
  locale: "bn" | "en";
}

export function ResultDashboard({ assessment, locale }: ResultDashboardProps) {
  const isBn = locale === "bn";

  useEffect(() => {
    trackResultEvent({
      type: "result_viewed",
      inputType: assessment.inputType,
      verdict: assessment.verdict,
    });
  }, [assessment.inputType, assessment.verdict]);

  const verdictBorderClass =
    assessment.verdict === "likely_scam"
      ? "border-l-4 border-l-[#DC2626]"
      : assessment.verdict === "suspicious"
        ? "border-l-4 border-l-[#D97706]"
        : assessment.verdict === "no_red_flags_found"
          ? "border-l-4 border-l-[#0F766E]"
          : "border-l-4 border-l-[#64748B]";

  return (
    <Card
      aria-live="polite"
      data-testid="verdict-result-card"
      className={`border border-border shadow-md ${verdictBorderClass}`}
    >
      <CardHeader>
        <VerdictSummary assessment={assessment} locale={locale} />
      </CardHeader>

      <CardContent className="space-y-6">
        <AssessmentExplanation assessment={assessment} locale={locale} />

        <RecommendedActions
          actions={assessment.recommendedActions}
          locale={locale}
        />

        <EvidenceList evidence={assessment.evidence} locale={locale} />

        <ResultFeedbackSection
          analysisId={assessment.assessmentId}
          locale={locale}
        />

        <nav
          aria-label={isBn ? "পরবর্তী পদক্ষেপ" : "Result next steps"}
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs"
        >
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={`/report?ref=${encodeURIComponent(assessment.assessmentId)}`}
              onClick={() =>
                trackResultEvent({
                  type: "report_initiated",
                  inputType: assessment.inputType,
                })
              }
              className="inline-flex items-center gap-1.5 font-semibold text-foreground underline"
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              {isBn ? "প্রতারণা রিপোর্ট করুন" : "Report this scam"}
            </Link>

            <Link
              href="/learn"
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground underline hover:text-foreground"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {isBn ? "সচেতনতা গাইড দেখুন" : "Awareness guides"}
            </Link>

            <Link
              href={
                assessment.inputType === "message"
                  ? "/check/message"
                  : "/check/url"
              }
              onClick={() =>
                trackResultEvent({
                  type: "recheck_initiated",
                  inputType: assessment.inputType,
                })
              }
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground underline hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {isBn ? "আরেকটি যাচাই করুন" : "Check another"}
            </Link>
          </div>

          <span className="font-mono text-muted-foreground">
            ID: {assessment.assessmentId.slice(0, 8)}
          </span>
        </nav>
      </CardContent>
    </Card>
  );
}
