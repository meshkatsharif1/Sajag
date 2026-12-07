"use client";

import { useEffect, useRef, useState } from "react";
import {
  ClipboardPaste,
  Eraser,
  Link2,
  Lock,
  Loader2,
  AlertCircle,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";
import { AnalysisLoadingState } from "@/components/check/AnalysisLoadingState";
import { VerdictCard } from "@/components/results/verdict-card";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitMessageCheck } from "@/features/message-check/service";
import { submitUrlCheck } from "@/features/url-check/service";
import { useLocale } from "@/lib/localization/context";
import {
  SYNTHETIC_MESSAGE_SAMPLES,
  SYNTHETIC_URL_SAMPLES,
} from "@/lib/mock-data/synthetic-samples";
import {
  hasLikelySensitiveSecret,
  redactSensitiveTokens,
} from "@/lib/security/pii-redactor";
import { cn } from "@/lib/utils/cn";
import type { VerdictAssessment } from "@/server/verdict/types";
import type { MockAnalysisResult } from "@/types/prototype";

interface CheckerWorkspaceProps {
  onResultChange?: (hasResult: boolean) => void;
}

export function CheckerWorkspace({
  onResultChange,
}: CheckerWorkspaceProps = {}) {
  const { locale, t } = useLocale();
  const isBn = locale === "bn";
  const [mode, setMode] = useState<"message" | "url">("message");
  const [messageText, setMessageText] = useState("");
  const [urlText, setUrlText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [suggestSwitchToMessage, setSuggestSwitchToMessage] = useState(false);
  const [pasteHint, setPasteHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [slowLoading, setSlowLoading] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [result, setResult] = useState<MockAnalysisResult | null>(null);
  const [showFullSubmitted, setShowFullSubmitted] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const hasVisibleResult = Boolean(result && !loading);

  useEffect(() => {
    onResultChange?.(hasVisibleResult);
  }, [hasVisibleResult, onResultChange]);

  const activeText = mode === "message" ? messageText : urlText;
  const hasPiiHint =
    mode === "message" && hasLikelySensitiveSecret(messageText);

  async function handlePaste() {
    setPasteHint(null);
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        if (mode === "message") {
          setMessageText(clip);
        } else {
          setUrlText(clip.trim());
        }
        setValidationError(null);
      }
    } catch {
      setPasteHint(t.checker.pasteFallback);
    }
  }

  function handleClear() {
    if (mode === "message") {
      setMessageText("");
    } else {
      setUrlText("");
    }
    setValidationError(null);
    setSuggestSwitchToMessage(false);
    setNetworkError(null);
    setResult(null);
  }

  function validateInput(): string | null {
    setSuggestSwitchToMessage(false);
    if (mode === "message") {
      const trimmed = messageText.trim();
      if (trimmed.length < 10) return t.checker.errEmptyMsg;
      if (trimmed.length > 2000) return t.checker.errMaxMsg;
      return null;
    }

    const trimmedUrl = urlText.trim();
    if (!trimmedUrl) return t.checker.errEmptyUrl;
    if (trimmedUrl.includes(" ") && !trimmedUrl.startsWith("http")) {
      setSuggestSwitchToMessage(true);
      return t.checker.errInvalidUrl;
    }
    if (/^(javascript|file|ftp|data):/i.test(trimmedUrl)) {
      return t.checker.errSchemeUrl;
    }
    const candidate = /^https?:\/\//i.test(trimmedUrl)
      ? trimmedUrl
      : `https://${trimmedUrl}`;
    try {
      const parsed = new URL(candidate);
      if (
        parsed.hostname === "localhost" ||
        parsed.hostname.startsWith("127.") ||
        parsed.hostname.startsWith("192.168.") ||
        parsed.hostname.startsWith("10.")
      ) {
        return t.checker.errPrivateUrl;
      }
      if (!parsed.hostname.includes(".")) {
        return t.checker.errInvalidUrl;
      }
      if (candidate.length > 2048) {
        return t.checker.errInvalidUrl;
      }
      return null;
    } catch {
      return t.checker.errInvalidUrl;
    }
  }

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    setNetworkError(null);
    const err = validateInput();
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError(null);
    setResult(null);
    setLoading(true);
    setSlowLoading(false);

    const controller = new AbortController();
    abortRef.current = controller;
    const slowTimer = setTimeout(() => setSlowLoading(true), 1200);

    try {
      let assessment: VerdictAssessment;
      let defanged: string | undefined;

      if (mode === "message") {
        const outcome = await submitMessageCheck(
          messageText,
          controller.signal,
        );
        if (outcome.status !== "completed") {
          setNetworkError(outcome.message);
          return;
        }
        assessment = outcome.assessment;
      } else {
        const candidateUrl = /^https?:\/\//i.test(urlText.trim())
          ? urlText.trim()
          : `https://${urlText.trim()}`;
        const outcome = await submitUrlCheck(candidateUrl, controller.signal);
        if (outcome.status !== "completed") {
          setNetworkError(outcome.message);
          return;
        }
        assessment = outcome.assessment;
        defanged = candidateUrl.replace(/^http/i, "hxxp").replace(/\./g, "[.]");
      }

      setResult({
        analysisId: assessment.assessmentId,
        mode,
        verdict: assessment.verdict,
        summaryBn: assessment.summaryBn,
        summaryEn: assessment.summaryEn,
        reasons: assessment.evidence.map((ev) => ({
          id: ev.evidenceId,
          textBn: ev.explanationBn,
          textEn: ev.explanationEn,
          provenance: ev.ruleVersion.startsWith("intel")
            ? "verified_indicator"
            : "pattern_detected",
        })),
        recommendedActionsBn: assessment.recommendedActions.map(
          (a) => a.textBn,
        ),
        recommendedActionsEn: assessment.recommendedActions.map(
          (a) => a.textEn,
        ),
        limitationsBn: assessment.limitationsBn,
        limitationsEn: assessment.limitationsEn,
        defangedUrl: defanged,
        modelVersion: assessment.assessmentPolicyVersion,
        timestamp: new Date().toISOString(),
        isSimulated: false as unknown as true,
      });
    } catch (error) {
      if ((error as Error).name === "AbortError") {
        // User cancelled cleanly
      } else {
        setNetworkError(
          error instanceof Error && error.message
            ? error.message
            : t.checker.errNetwork,
        );
      }
    } finally {
      clearTimeout(slowTimer);
      setLoading(false);
      setSlowLoading(false);
      abortRef.current = null;
    }
  }

  function handleCancel() {
    abortRef.current?.abort();
  }

  function switchMode(nextMode: "message" | "url") {
    setMode(nextMode);
    setValidationError(null);
    setSuggestSwitchToMessage(false);
    setNetworkError(null);
    setResult(null);
    setShowFullSubmitted(false);
  }

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      switchMode(mode === "message" ? "url" : "message");
    }
  }

  if (result && !loading) {
    const redactedMessage =
      result.mode === "message"
        ? redactSensitiveTokens(messageText.trim()).redactedText
        : "";
    const isLongMessage = redactedMessage.length > 160;
    const displayedSubmitted =
      result.mode === "url"
        ? (result.defangedUrl ?? urlText.trim())
        : isLongMessage && !showFullSubmitted
          ? `${redactedMessage.slice(0, 160)}…`
          : redactedMessage;

    return (
      <div className="space-y-5">
        {/* State B: Dedicated Full-Width Analysis Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-5 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {isBn ? "যাচাইয়ের ফলাফল" : "Analysis Complete"}
            </h1>
            <p className="text-sm text-slate-200 sm:text-base">
              {isBn
                ? "শনাক্তকৃত লক্ষণ, কারণ এবং পরবর্তী নিরাপদ পদক্ষেপ নিচে দেখানো হয়েছে।"
                : "Review the verdict, supporting signals, and practical next steps below."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label={isBn ? "যাচাইয়ের ধরন" : "Check mode"}
              className="inline-grid grid-cols-2 gap-1 rounded-lg border border-white/15 bg-white/10 p-1"
            >
              <button
                type="button"
                role="tab"
                id="checker-tab-message"
                aria-selected={mode === "message"}
                onClick={() => switchMode("message")}
                onKeyDown={handleTabKeyDown}
                className={cn(
                  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors sm:text-sm",
                  mode === "message"
                    ? "bg-surface text-primary shadow-xs"
                    : "text-slate-200 hover:text-white",
                )}
              >
                <MessageSquareText
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{t.checker.tabMessage}</span>
              </button>
              <button
                type="button"
                role="tab"
                id="checker-tab-url"
                aria-selected={mode === "url"}
                onClick={() => switchMode("url")}
                onKeyDown={handleTabKeyDown}
                className={cn(
                  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors sm:text-sm",
                  mode === "url"
                    ? "bg-surface text-primary shadow-xs"
                    : "text-slate-200 hover:text-white",
                )}
              >
                <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.checker.tabUrl}</span>
              </button>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="default"
              onClick={handleClear}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t.verdict.checkAnotherBtn}
            </Button>
          </div>
        </div>

        {/* Compact Redacted Submitted Content Context */}
        <div className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-200">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {result.mode === "url"
                ? isBn
                  ? "জমা দেওয়া লিংক (নিরাপদ ফরম্যাট)"
                  : "Submitted Link (Defanged)"
                : isBn
                  ? "জমা দেওয়া বার্তা (সংবেদনশীল তথ্য গোপন করা হয়েছে)"
                  : "Submitted Message (Secrets Redacted)"}
            </span>
            {result.mode === "message" && isLongMessage && (
              <button
                type="button"
                aria-expanded={showFullSubmitted}
                onClick={() => setShowFullSubmitted((prev) => !prev)}
                className="text-xs font-medium text-teal-200 underline underline-offset-4 hover:text-white"
              >
                {showFullSubmitted
                  ? isBn
                    ? "সংক্ষিপ্ত দেখুন"
                    : "Show less"
                  : isBn
                    ? "পুরো লেখা দেখুন"
                    : "Show full text"}
              </button>
            )}
          </div>
          <p
            className={cn(
              "mt-2 break-words text-sm leading-relaxed text-slate-100",
              result.mode === "url" && "font-mono text-xs sm:text-sm",
            )}
          >
            {displayedSubmitted}
          </p>
        </div>

        {/* Full-Width Verdict Card */}
        <VerdictCard result={result} onReset={handleClear} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card variant="elevated" className="border-t-4 border-t-secondary">
        <CardContent className="p-4 pt-4 sm:p-6 sm:pt-6">
          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label={locale === "bn" ? "যাচাইয়ের ধরন" : "Check mode"}
            className="mb-4 grid grid-cols-2 gap-1.5 rounded-lg border border-border-muted bg-surface-muted p-1"
          >
            <button
              type="button"
              role="tab"
              id="checker-tab-message"
              aria-selected={mode === "message"}
              aria-controls="checker-panel"
              onClick={() => switchMode("message")}
              onKeyDown={handleTabKeyDown}
              className={cn(
                "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition-all duration-150",
                mode === "message"
                  ? "bg-surface text-primary shadow-xs"
                  : "text-text-secondary hover:text-foreground",
              )}
            >
              <MessageSquareText
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{t.checker.tabMessage}</span>
            </button>
            <button
              type="button"
              role="tab"
              id="checker-tab-url"
              aria-selected={mode === "url"}
              aria-controls="checker-panel"
              onClick={() => switchMode("url")}
              onKeyDown={handleTabKeyDown}
              className={cn(
                "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition-all duration-150",
                mode === "url"
                  ? "bg-surface text-primary shadow-xs"
                  : "text-text-secondary hover:text-foreground",
              )}
            >
              <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.checker.tabUrl}</span>
            </button>
          </div>

          <form
            id="checker-panel"
            role="tabpanel"
            aria-labelledby={
              mode === "message" ? "checker-tab-message" : "checker-tab-url"
            }
            onSubmit={handleSubmit}
            className="space-y-3"
          >
            <div>
              <Label htmlFor="checker-input" className="mb-1.5 block">
                {mode === "message"
                  ? t.checker.messageLabel
                  : t.checker.urlLabel}
              </Label>

              {mode === "message" ? (
                <Textarea
                  id="checker-input"
                  rows={4}
                  value={messageText}
                  onChange={(e) => {
                    setMessageText(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder={t.checker.messagePlaceholder}
                  aria-invalid={Boolean(validationError)}
                  aria-describedby={
                    validationError ? "checker-error" : "checker-privacy"
                  }
                />
              ) : (
                <Input
                  id="checker-input"
                  type="text"
                  value={urlText}
                  onChange={(e) => {
                    setUrlText(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder={t.checker.urlPlaceholder}
                  aria-invalid={Boolean(validationError)}
                  aria-describedby={
                    validationError ? "checker-error" : "checker-privacy"
                  }
                  className="h-12 font-mono text-sm placeholder:font-sans"
                />
              )}

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handlePaste}
                    className="min-h-11 sm:min-h-9"
                  >
                    <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
                    {t.checker.pasteBtn}
                  </Button>
                  {activeText.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleClear}
                      className="min-h-11 sm:min-h-9"
                    >
                      <Eraser className="h-4 w-4" aria-hidden="true" />
                      {t.checker.clearBtn}
                    </Button>
                  )}
                </div>

                {mode === "message" && messageText.length >= 1600 && (
                  <span className="text-xs font-medium text-muted-foreground">
                    {messageText.length} / 2000
                  </span>
                )}
              </div>
            </div>

            {pasteHint && (
              <p className="text-xs text-muted-foreground">{pasteHint}</p>
            )}

            {hasPiiHint && (
              <Alert variant="warning" role="alert">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{t.checker.piiWarning}</span>
              </Alert>
            )}

            {validationError && (
              <Alert id="checker-error" variant="danger" role="alert">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <div className="space-y-2">
                  <p>{validationError}</p>
                  {suggestSwitchToMessage && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setMessageText(urlText);
                        setMode("message");
                        setValidationError(null);
                        setSuggestSwitchToMessage(false);
                      }}
                    >
                      {t.checker.switchToMsgBtn}
                    </Button>
                  )}
                </div>
              </Alert>
            )}

            <p
              id="checker-privacy"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.checker.privacyNote}</span>
            </p>

            <div className="pt-1">
              <Button
                type="submit"
                variant="secondary"
                size="lg"
                disabled={loading}
                aria-busy={loading}
                className="w-full"
              >
                {loading && (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                {loading
                  ? t.checker.checking
                  : mode === "message"
                    ? t.checker.submitMsg
                    : t.checker.submitUrl}
              </Button>
            </div>
          </form>

          {loading && <AnalysisLoadingState mode={mode} locale={locale} />}

          {/* Synthetic Sample Chips */}
          <div className="mt-4 border-t border-border-muted pt-3.5">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              {t.checker.sampleLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {mode === "message"
                ? SYNTHETIC_MESSAGE_SAMPLES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setMessageText(s.text);
                        setValidationError(null);
                        setResult(null);
                      }}
                      className="min-h-11 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-muted sm:min-h-9"
                    >
                      {locale === "bn" ? s.labelBn : s.labelEn}
                    </button>
                  ))
                : SYNTHETIC_URL_SAMPLES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setUrlText(s.url);
                        setValidationError(null);
                        setResult(null);
                      }}
                      className="min-h-11 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-muted sm:min-h-9"
                    >
                      {locale === "bn" ? s.labelBn : s.labelEn}
                    </button>
                  ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State (LOAD-001) */}
      {loading && (
        <Card role="status" aria-live="polite" className="border-border-muted">
          <CardContent className="space-y-3 pt-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-foreground">
                {slowLoading ? t.checker.slowChecking : t.checker.checking}
              </p>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleCancel}
              >
                {t.checker.cancelBtn}
              </Button>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-2/3 rounded bg-surface-muted" />
              <div className="h-4 w-full rounded bg-surface-muted" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Network / Timeout Error State */}
      {networkError && !loading && (
        <Alert variant="danger" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-2">
            <p>{networkError}</p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleSubmit()}
            >
              {t.checker.retryBtn}
            </Button>
          </div>
        </Alert>
      )}

      {/* Verdict Card (RES-001..RES-004) */}
      {result && !loading && (
        <VerdictCard result={result} onReset={handleClear} />
      )}
    </div>
  );
}
