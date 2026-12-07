"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import { useLocale } from "@/lib/localization/context";

function CorrectionFormContent() {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const searchParams = useSearchParams();

  const [indicatorId, setIndicatorId] = useState(
    () => searchParams.get("id") ?? "intel-mfs-otp-001",
  );
  const [reasonCategory, setReasonCategory] = useState("inaccurate");
  const [explanation, setExplanation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [correctionId, setCorrectionId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (explanation.trim().length < 10) {
      setError(
        isBn
          ? "অনুগ্রহ করে অন্তত ১০ অক্ষরের ব্যাখ্যা লিখুন।"
          : "Please provide at least 10 characters explaining the correction.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ correctionId: string }>(
        "/api/v1/intelligence/correction",
        {
          method: "POST",
          body: {
            indicatorId: indicatorId.trim(),
            reasonCategory,
            explanation: explanation.trim(),
          },
        },
      );
      setCorrectionId(res.correctionId);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError(
          isBn
            ? "সংশোধন অনুরোধ পাঠানো যায়নি।"
            : "Could not submit correction request.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-primary">
          {isBn ? "তথ্য সংশোধন বা আপিল অনুরোধ" : "Indicator Correction & Appeal"}
        </h1>
        <p className="text-sm text-text-secondary">
          {isBn
            ? "ডিরেক্টরির কোনো তথ্য ভুল বা মেয়াদোত্তীর্ণ মনে হলে পর্যালোচনার জন্য অনুরোধ পাঠান।"
            : "Submit a review request if an indicator in SAJAG's directory appears inaccurate or outdated."}
        </p>
      </header>

      {correctionId ? (
        <Alert variant="success" role="status">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-2 text-sm">
            <p className="font-semibold">
              {isBn
                ? "আপনার সংশোধন অনুরোধটি পর্যালোচনার জন্য গৃহীত হয়েছে।"
                : "Your correction request has been recorded for review."}
            </p>
            <p className="font-mono text-xs">Ref: {correctionId}</p>
            <Link
              href="/intelligence"
              className="underline font-semibold block"
            >
              {isBn ? "ডিরেক্টরিতে ফিরে যান" : "Back to Directory"}
            </Link>
          </div>
        </Alert>
      ) : (
        <Card>
          <CardContent className="p-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="corr-id"
                  className="block text-sm font-semibold"
                >
                  {isBn ? "ইন্ডিকেটর আইডি" : "Indicator ID"}
                </label>
                <input
                  id="corr-id"
                  value={indicatorId}
                  onChange={(e) => setIndicatorId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="corr-reason"
                  className="block text-sm font-semibold"
                >
                  {isBn ? "কারণ" : "Reason"}
                </label>
                <select
                  id="corr-reason"
                  value={reasonCategory}
                  onChange={(e) => setReasonCategory(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                >
                  <option value="inaccurate">Inaccurate details</option>
                  <option value="resolved_or_expired">
                    Resolved or expired
                  </option>
                  <option value="legitimate_entity">
                    Legitimate service / false positive
                  </option>
                  <option value="privacy_concern">Privacy concern</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="corr-exp"
                  className="block text-sm font-semibold"
                >
                  {isBn ? "বিস্তারিত ব্যাখ্যা" : "Explanation"}
                </label>
                <textarea
                  id="corr-exp"
                  rows={4}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
              </div>

              {error && (
                <Alert variant="danger" role="alert">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-sm">{error}</span>
                </Alert>
              )}

              <Button type="submit" disabled={submitting}>
                {submitting
                  ? isBn
                    ? "পাঠানো হচ্ছে..."
                    : "Submitting..."
                  : isBn
                    ? "সংশোধন অনুরোধ পাঠান"
                    : "Submit Correction Request"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function IntelligenceCorrectionPage() {
  return (
    <Suspense
      fallback={<div className="p-8 text-center text-sm">Loading...</div>}
    >
      <CorrectionFormContent />
    </Suspense>
  );
}
