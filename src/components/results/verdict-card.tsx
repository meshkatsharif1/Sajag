"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Flag,
  HelpCircle,
  Info,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { apiRequest } from "@/lib/api/client";
import { useLocale } from "@/lib/localization/context";
import { cn } from "@/lib/utils/cn";
import type { MockAnalysisResult, VerdictType } from "@/types/prototype";

interface VerdictCardProps {
  result: MockAnalysisResult;
  onReset: () => void;
}

const VERDICT_STYLES: Record<
  VerdictType,
  {
    headerBg: string;
    borderClass: string;
    textClass: string;
    badgeVariant: "scam" | "suspicious" | "clear" | "unknown";
    Icon: typeof ShieldAlert;
  }
> = {
  likely_scam: {
    headerBg: "bg-[#FEF2F2]",
    borderClass: "border-l-4 border-l-[#DC2626] border-[#FCA5A5]",
    textClass: "text-[#991B1B]",
    badgeVariant: "scam",
    Icon: ShieldAlert,
  },
  suspicious: {
    headerBg: "bg-[#FFFBEB]",
    borderClass: "border-l-4 border-l-[#D97706] border-[#FCD34D]",
    textClass: "text-[#92400E]",
    badgeVariant: "suspicious",
    Icon: AlertTriangle,
  },
  no_red_flags_found: {
    headerBg: "bg-[#F0FDFA]",
    borderClass: "border-l-4 border-l-[#0F766E] border-[#99F6E4]",
    textClass: "text-[#0F766E]",
    badgeVariant: "clear",
    Icon: Info,
  },
  cant_tell: {
    headerBg: "bg-[#F1F5F9]",
    borderClass: "border-l-4 border-l-[#64748B] border-dashed border-[#94A3B8]",
    textClass: "text-[#334155]",
    badgeVariant: "unknown",
    Icon: HelpCircle,
  },
};

export function VerdictCard({ result, onReset }: VerdictCardProps) {
  const { locale, t } = useLocale();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);
  const [feedbackDone, setFeedbackDone] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackReason, setFeedbackReason] = useState("false_positive");
  const [feedbackNote, setFeedbackNote] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [result.analysisId]);

  const style = VERDICT_STYLES[result.verdict];
  const Icon = style.Icon;
  const label = t.verdict.labels[result.verdict];
  const summary = locale === "bn" ? result.summaryBn : result.summaryEn;
  const actions =
    locale === "bn" ? result.recommendedActionsBn : result.recommendedActionsEn;
  const limits = locale === "bn" ? result.limitationsBn : result.limitationsEn;

  async function handleCopySummary() {
    const lines = [
      `SAJAG (${t.verdict.simulatedTag})`,
      `${label}: ${summary}`,
      "",
      ...actions.map((a, i) => `${i + 1}. ${a}`),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored in headless/restricted environments
    }
  }

  async function handleQuickFeedback(
    outcome: "helped_avoid" | "helped_confirm",
  ) {
    setSubmittingFeedback(true);
    try {
      await apiRequest("/api/v1/feedback", {
        method: "POST",
        body: {
          analysisId: result.analysisId,
          decisionOutcome: outcome === "helped_avoid" ? "changed" : "confirmed",
          helpful: true,
        },
      });
      setFeedbackDone(true);
    } catch {
      // Non-blocking feedback failure if DB is unconfigured in local preview
      setFeedbackDone(true);
    } finally {
      setSubmittingFeedback(false);
    }
  }

  async function handleCorrectionSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      await apiRequest("/api/v1/feedback", {
        method: "POST",
        body: {
          analysisId: result.analysisId,
          decisionOutcome: "unsure",
          helpful: false,
          category: feedbackReason,
          note: feedbackNote.slice(0, 300),
        },
      });
    } catch {
      // Non-blocking feedback failure if DB is unconfigured in local preview
    } finally {
      setSubmittingFeedback(false);
      setFeedbackModalOpen(false);
      setFeedbackDone(true);
    }
  }

  const reportHref = result.defangedUrl
    ? `/report?url=${encodeURIComponent(result.defangedUrl)}`
    : "/report";

  return (
    <Card
      className={cn("overflow-hidden border", style.borderClass)}
      aria-live="polite"
    >
      {/* Verdict Header */}
      <div
        className={cn(
          "border-b border-border-muted p-5 sm:p-6",
          style.headerBg,
        )}
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <Badge variant={style.badgeVariant}>
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </Badge>
          <span className="text-xs font-medium text-muted-foreground">
            {result.isSimulated
              ? t.verdict.simulatedTag
              : locale === "bn"
                ? "লাইভ বিশ্লেষণ"
                : "Live Analysis"}
          </span>
        </div>

        <h2
          ref={headingRef}
          tabIndex={-1}
          className={cn(
            "text-xl font-bold outline-none sm:text-2xl",
            style.textClass,
          )}
        >
          {label}
        </h2>
        <p className="mt-1.5 text-base font-medium text-foreground">
          {summary}
        </p>

        {result.defangedUrl && (
          <p className="mt-2 inline-block break-all rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-xs text-text-secondary">
            {result.defangedUrl}
          </p>
        )}
      </div>

      <CardContent className="space-y-5 pt-5">
        <div className="grid gap-5 md:grid-cols-12">
          {/* Why */}
          <div className="space-y-3 md:col-span-7">
            <h3 className="text-base font-semibold text-foreground">
              {t.verdict.whyTitle}
            </h3>
            <ul className="space-y-2.5">
              {result.reasons.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-border-muted bg-background p-3 text-sm text-text-secondary"
                >
                  <p>{locale === "bn" ? item.textBn : item.textEn}</p>
                  <span className="mt-1.5 inline-block rounded border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {t.verdict.provenance[item.provenance]}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* What to do next */}
          <div className="space-y-3 md:col-span-5">
            <div className="rounded-xl border border-border-muted bg-background p-4">
              <h3 className="text-base font-semibold text-foreground">
                {t.verdict.actionsTitle}
              </h3>
              <ol className="mt-2.5 list-decimal space-y-2 pl-5 text-sm text-foreground">
                {actions.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* Limitations */}
        <Alert
          variant={
            result.verdict === "no_red_flags_found" ? "warning" : "neutral"
          }
          role="note"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">{t.verdict.limitsTitle}</p>
            {limits.map((l, idx) => (
              <p key={idx}>{l}</p>
            ))}
          </div>
        </Alert>

        {/* Expandable Technical Details */}
        <details className="rounded-lg border border-border-muted bg-background px-4 py-3 text-sm">
          <summary className="flex cursor-pointer items-center justify-between font-medium text-text-secondary">
            <span>{t.verdict.techToggle}</span>
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </summary>
          <div className="mt-3 space-y-1 border-t border-border-muted pt-3 font-mono text-xs text-muted-foreground">
            <p>analysis_id: {result.analysisId}</p>
            <p>model_version: {result.modelVersion}</p>
            <p>mode: {result.mode}</p>
            <p>timestamp: {result.timestamp}</p>
          </div>
        </details>

        {/* Secondary Action Buttons */}
        <div className="flex flex-wrap gap-2.5 border-t border-border-muted pt-4">
          <Button variant="outline" size="default" asChild>
            <Link href={reportHref}>
              <Flag className="h-4 w-4" aria-hidden="true" />
              {t.verdict.reportBtn}
            </Link>
          </Button>
          <Button variant="outline" size="default" onClick={handleCopySummary}>
            {copied ? (
              <Check className="h-4 w-4 text-secondary" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            {copied ? t.verdict.copiedBtn : t.verdict.copyBtn}
          </Button>
          {result.relatedGuideSlug && (
            <Button variant="outline" size="default" asChild>
              <Link href={`/learn/${result.relatedGuideSlug}`}>
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                {t.verdict.learnMoreBtn}
              </Link>
            </Button>
          )}
          <Button variant="ghost" size="default" onClick={onReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t.verdict.checkAnotherBtn}
          </Button>
        </div>

        {/* Inline Feedback (FDB-001) */}
        <div className="rounded-lg border border-border-muted bg-background p-3.5">
          {feedbackDone ? (
            <p className="text-sm font-medium text-secondary">
              {t.verdict.fbThanks}
            </p>
          ) : (
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium text-foreground">
                {t.verdict.feedbackPrompt}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={submittingFeedback}
                  onClick={() => handleQuickFeedback("helped_avoid")}
                >
                  {t.verdict.fbHelpedAvoid}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={submittingFeedback}
                  onClick={() => handleQuickFeedback("helped_confirm")}
                >
                  {t.verdict.fbHelpedConfirm}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={submittingFeedback}
                  onClick={() => setFeedbackModalOpen(true)}
                >
                  {t.verdict.fbIncorrect}
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>

      <Dialog
        open={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        title={t.verdict.fbIncorrect}
        closeLabel={locale === "bn" ? "বন্ধ করুন" : "Close"}
      >
        <form onSubmit={handleCorrectionSubmit} className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground">
              {locale === "bn" ? "কী সমস্যা মনে হয়েছে?" : "What seemed wrong?"}
            </legend>
            {[
              {
                value: "false_positive",
                bn: "বৈধ মেসেজকে ভুলভাবে ঝুঁকিপূর্ণ বলা হয়েছে",
                en: "Legitimate message flagged incorrectly",
              },
              {
                value: "false_negative",
                bn: "সন্দেহজনক মেসেজ ধরতে পারেনি",
                en: "Suspicious message was not flagged",
              },
              {
                value: "unclear",
                bn: "ব্যাখ্যা পরিষ্কার ছিল না",
                en: "Explanation was unclear",
              },
            ].map((opt) => (
              <label
                key={opt.value}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-border-muted px-3 py-2 text-sm"
              >
                <input
                  type="radio"
                  name="fb_reason"
                  value={opt.value}
                  checked={feedbackReason === opt.value}
                  onChange={() => setFeedbackReason(opt.value)}
                />
                <span>{locale === "bn" ? opt.bn : opt.en}</span>
              </label>
            ))}
          </fieldset>

          <div>
            <label
              htmlFor="fb-note"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              {locale === "bn"
                ? "ঐচ্ছিক মন্তব্য (সর্বোচ্চ ৩০০ অক্ষর)"
                : "Optional note (max 300 characters)"}
            </label>
            <textarea
              id="fb-note"
              rows={3}
              maxLength={300}
              value={feedbackNote}
              onChange={(e) => setFeedbackNote(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface p-3 text-sm"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              {t.checker.privacyNote}
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setFeedbackModalOpen(false)}
            >
              {t.checker.cancelBtn}
            </Button>
            <Button type="submit" disabled={submittingFeedback}>
              {locale === "bn" ? "মতামত পাঠান" : "Submit Feedback"}
            </Button>
          </div>
        </form>
      </Dialog>
    </Card>
  );
}
