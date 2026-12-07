"use client";

import { ShieldCheck } from "lucide-react";

interface AnalysisLoadingStateProps {
  mode: "message" | "url";
  locale: "bn" | "en";
}

export function AnalysisLoadingState({
  mode,
  locale,
}: AnalysisLoadingStateProps) {
  const title =
    locale === "bn"
      ? mode === "message"
        ? "মেসেজের সংকেত ও প্যাটার্ন বিশ্লেষণ করা হচ্ছে..."
        : "লিংকের কাঠামো ও ডোমেইন সংকেত যাচাই করা হচ্ছে..."
      : mode === "message"
        ? "Evaluating message signals and scam patterns..."
        : "Inspecting link structure and domain signals...";

  const subtitle =
    locale === "bn"
      ? "সংবেদনশীল নম্বর বাদ দিয়ে স্বয়ংক্রিয় নিয়ম ও যাচাইকৃত সূচক মিলিয়ে দেখা হচ্ছে।"
      : "Applying sensitive-data scrubbing, rule evaluation, and verified indicator checks.";

  return (
    <div
      role="status"
      aria-live="polite"
      className="overflow-hidden rounded-xl border border-secondary/30 bg-surface p-5 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-xs text-text-secondary">{subtitle}</p>
        </div>
      </div>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
        <div className="sajag-scan-bar h-full w-1/3 rounded-full bg-linear-to-r from-primary via-secondary to-primary" />
      </div>
    </div>
  );
}
