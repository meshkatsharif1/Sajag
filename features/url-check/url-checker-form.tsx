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
  MessageSquareText,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { AnalysisLoadingState } from "@/components/check/AnalysisLoadingState";
import { VerdictResultCard } from "@/components/check/VerdictResultCard";
import type { VerdictAssessment } from "@/server/verdict/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitUrlCheck } from "@/features/url-check/service";
import { ApiClientError } from "@/lib/api/client";
import { useLocale } from "@/lib/localization/context";
import { detectSensitiveUrlParams } from "@/lib/security/url-privacy";
import { URL_MAX_LENGTH, urlInputSchema } from "@/lib/validation/forms";

export function UrlCheckerForm() {
  const { locale, t } = useLocale();
  const [urlText, setUrlText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [pasteHint, setPasteHint] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [enginePendingNotice, setEnginePendingNotice] = useState<string | null>(
    null,
  );
  const [assessment, setAssessment] = useState<VerdictAssessment | null>(null);
  const [networkError, setNetworkError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const trimmed = urlText.trim();
  const missingScheme =
    trimmed.length > 0 &&
    !trimmed.includes(" ") &&
    !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) &&
    trimmed.includes(".");
  const isUnencryptedHttp = /^http:\/\//i.test(trimmed);
  const sensitiveParams = detectSensitiveUrlParams(trimmed);

  async function handlePaste() {
    setPasteHint(null);
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setUrlText(clip.trim().slice(0, URL_MAX_LENGTH));
        setValidationError(null);
      }
    } catch {
      setPasteHint(t.checker.pasteFallback);
    }
  }

  function handleClear() {
    setUrlText("");
    setValidationError(null);
    setEnginePendingNotice(null);
    setNetworkError(null);
  }

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    setNetworkError(null);
    setEnginePendingNotice(null);

    const parsed = urlInputSchema.safeParse(urlText);
    if (!parsed.success) {
      const code = parsed.error.issues[0]?.message;
      if (code === "URL_EMPTY") {
        setValidationError(t.checker.errEmptyUrl);
      } else if (code === "URL_UNSUPPORTED_SCHEME") {
        setValidationError(t.checker.errSchemeUrl);
      } else {
        setValidationError(t.checker.errInvalidUrl);
      }
      return;
    }

    setValidationError(null);
    setSubmitting(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const outcome = await submitUrlCheck(urlText, controller.signal);
      if (outcome.status === "completed") {
        setAssessment(outcome.assessment);
      } else if (outcome.status === "engine_pending") {
        setEnginePendingNotice(
          locale === "bn"
            ? "আপনার লিংকটির ফরম্যাট যাচাই করা হয়েছে, তবে প্রকৃত URL রেপুটেশন ও ডিটেকশন ইঞ্জিন এখনো যুক্ত হয়নি (পরবর্তী ধাপে সক্রিয় হবে)।"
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
              <Label htmlFor="url-checker-input">{t.checker.urlLabel}</Label>
              <p className="text-xs text-muted-foreground">
                {locale === "bn"
                  ? "আমরা লিংকটি ব্রাউজারে না খুলেই তার কাঠামো পরীক্ষা করি (সর্বোচ্চ ২,০৪৮ অক্ষর)।"
                  : "We inspect the link structure without opening it in a browser (max 2,048 characters)."}
              </p>

              <Input
                id="url-checker-input"
                type="text"
                maxLength={URL_MAX_LENGTH}
                value={urlText}
                onChange={(e) => {
                  setUrlText(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder={t.checker.urlPlaceholder}
                aria-invalid={Boolean(validationError)}
                aria-describedby={
                  validationError ? "url-checker-error" : "url-checker-privacy"
                }
                className="font-mono text-sm placeholder:font-sans"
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
                  {urlText.length > 0 && (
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

                <span className="font-mono text-xs text-muted-foreground">
                  {urlText.length} / {URL_MAX_LENGTH}
                </span>
              </div>
            </div>

            {pasteHint && (
              <p className="text-xs text-muted-foreground">{pasteHint}</p>
            )}

            {missingScheme && (
              <Alert variant="info" role="note">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {locale === "bn"
                    ? "স্কিম (https://) ছাড়া লিংক দেওয়া হয়েছে—যাচাইয়ের সময় এটি https:// হিসেবে ধরা হবে।"
                    : "No scheme provided—this link will be interpreted as https:// during checking."}
                </span>
              </Alert>
            )}

            {isUnencryptedHttp && (
              <Alert variant="warning" role="note">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {locale === "bn"
                    ? "এই লিংকটি অনিরাপদ http:// ব্যবহার করছে (এনক্রিপ্টেড নয়)।"
                    : "This link uses unencrypted http:// (not HTTPS)."}
                </span>
              </Alert>
            )}

            {sensitiveParams.length > 0 && (
              <Alert variant="warning" role="alert">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {locale === "bn"
                    ? `সতর্কতা: এই লিংকে ব্যক্তিগত বা সেশন প্যারামিটার (${sensitiveParams.join(", ")}) থাকতে পারে—জমা দেওয়ার আগে যাচাই করুন।`
                    : `Notice: This link may contain personal or token query parameters (${sensitiveParams.join(", ")})—review before submitting.`}
                </span>
              </Alert>
            )}

            {validationError && (
              <Alert id="url-checker-error" variant="danger" role="alert">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{validationError}</span>
              </Alert>
            )}

            <p
              id="url-checker-privacy"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {locale === "bn"
                  ? "লিংকে ব্যক্তিগত টোকেন বা ট্র্যাকিং তথ্য থাকতে পারে। জমা দেওয়ার আগে দেখে নিন।"
                  : "A link may contain personal information or unique tracking identifiers. Review it before submitting."}
              </span>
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
                {submitting ? t.checker.checking : t.checker.submitUrl}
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

          {submitting && <AnalysisLoadingState mode="url" locale={locale} />}

          <div className="border-t border-border-muted pt-3 text-xs text-text-secondary">
            <Link
              href="/check/message"
              className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
            >
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              <span>
                {locale === "bn"
                  ? "পুরো এসএমএস বা মেসেজ চেক করতে চান? মেসেজ চেকারে যান"
                  : "Have a full SMS or chat message instead? Go to Message Checker"}
              </span>
            </Link>
          </div>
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
                ? "লিংক ফরম্যাট যাচাইকৃত — ডিটেকশন ইঞ্জিন অপেক্ষমাণ"
                : "Link Format Validated — Detection Engine Pending"}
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
