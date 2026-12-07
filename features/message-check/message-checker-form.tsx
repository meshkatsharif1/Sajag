"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  ClipboardPaste,
  Eraser,
  Info,
  Loader2,
  Lock,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { AnalysisLoadingState } from "@/components/check/AnalysisLoadingState";
import { VerdictResultCard } from "@/components/check/VerdictResultCard";
import type { VerdictAssessment } from "@/server/verdict/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitMessageCheck } from "@/features/message-check/service";
import { ApiClientError } from "@/lib/api/client";
import { useLocale } from "@/lib/localization/context";
import { hasLikelySensitiveSecret } from "@/lib/security/pii-redactor";
import { MESSAGE_MAX_LENGTH, messageInputSchema } from "@/lib/validation/forms";

export function MessageCheckerForm() {
  const { locale, t } = useLocale();
  const [text, setText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [pasteHint, setPasteHint] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [enginePendingNotice, setEnginePendingNotice] = useState<string | null>(
    null,
  );
  const [assessment, setAssessment] = useState<VerdictAssessment | null>(null);
  const [networkError, setNetworkError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const hasPiiHint = hasLikelySensitiveSecret(text);

  async function handlePaste() {
    setPasteHint(null);
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setText(clip.slice(0, MESSAGE_MAX_LENGTH));
        setValidationError(null);
      }
    } catch {
      setPasteHint(t.checker.pasteFallback);
    }
  }

  function handleClear() {
    setText("");
    setValidationError(null);
    setEnginePendingNotice(null);
    setNetworkError(null);
  }

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    setNetworkError(null);
    setEnginePendingNotice(null);

    const parsed = messageInputSchema.safeParse({ text });
    if (!parsed.success) {
      const code = parsed.error.issues[0]?.message;
      setValidationError(
        code === "MESSAGE_TOO_LONG"
          ? t.checker.errMaxMsg
          : t.checker.errEmptyMsg,
      );
      return;
    }

    setValidationError(null);
    setSubmitting(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const outcome = await submitMessageCheck(text, controller.signal);
      if (outcome.status === "completed") {
        setAssessment(outcome.assessment);
      } else if (outcome.status === "engine_pending") {
        setEnginePendingNotice(
          locale === "bn"
            ? "আপনার মেসেজটি যাচাইয়ের জন্য সঠিকভাবে গৃহীত হয়েছে, তবে প্রকৃত প্রতারণা শনাক্তকরণ ইঞ্জিন এখনো যুক্ত হয়নি (পরবর্তী ধাপে সক্রিয় হবে)।"
            : outcome.message,
        );
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        // User cancelled cleanly
      } else if (err instanceof ApiClientError) {
        if (err.status === 429) {
          setNetworkError(
            locale === "bn"
              ? "অল্প সময়ে অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
              : err.message,
          );
        } else {
          setNetworkError(err.message);
        }
      } else {
        setNetworkError(t.checker.errNetwork);
      }
    } finally {
      setSubmitting(false);
      abortRef.current = null;
    }
  }

  return (
    <div className="space-y-5">
      <Card className="border-t-4 border-t-secondary border-border shadow-md">
        <CardContent className="space-y-4 pt-6 sm:pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="msg-checker-textarea">
                {t.checker.messageLabel}
              </Label>
              <p className="text-xs text-muted-foreground">
                {locale === "bn"
                  ? "সমর্থিত: বাংলা, বাংলিশ, ইংরেজি, মিশ্র লেখা ও এমবেডেড লিংক (১০–২,০০০ অক্ষর)।"
                  : "Supported: Bangla, Banglish, English, mixed-script text, and embedded links (10–2,000 characters)."}
              </p>

              <Textarea
                id="msg-checker-textarea"
                rows={5}
                maxLength={MESSAGE_MAX_LENGTH}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder={t.checker.messagePlaceholder}
                aria-invalid={Boolean(validationError)}
                aria-describedby={
                  validationError ? "msg-checker-error" : "msg-checker-privacy"
                }
              />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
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
                  {text.length > 0 && (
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

                <span
                  aria-live="polite"
                  className="font-mono text-xs text-muted-foreground"
                >
                  {text.length} / {MESSAGE_MAX_LENGTH}
                </span>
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
              <Alert id="msg-checker-error" variant="danger" role="alert">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{validationError}</span>
              </Alert>
            )}

            <p
              id="msg-checker-privacy"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.checker.privacyNote}</span>
            </p>

            <div className="flex flex-wrap gap-2">
              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                aria-busy={submitting}
                className="flex-1"
              >
                {submitting && (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                {submitting ? t.checker.checking : t.checker.submitMsg}
              </Button>
              {submitting && (
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={() => abortRef.current?.abort()}
                >
                  {t.checker.cancelBtn}
                </Button>
              )}
            </div>
          </form>

          {submitting && (
            <AnalysisLoadingState mode="message" locale={locale} />
          )}
        </CardContent>
      </Card>

      {assessment && (
        <VerdictResultCard assessment={assessment} locale={locale} />
      )}

      {enginePendingNotice && (
        <Alert variant="info" role="status" aria-live="polite">
          <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="space-y-2">
            <p className="font-semibold">
              {locale === "bn"
                ? "মেসেজ ফরম্যাট যাচাইকৃত — ডিটেকশন ইঞ্জিন অপেক্ষমাণ"
                : "Message Validated — Detection Engine Pending"}
            </p>
            <p>{enginePendingNotice}</p>
            <Link
              href="/learn"
              className="inline-flex items-center gap-1.5 text-sm font-semibold underline"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {t.checkStub.goLearn}
            </Link>
          </div>
        </Alert>
      )}

      {networkError && (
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
    </div>
  );
}
