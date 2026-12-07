"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { ResultDashboard } from "@/components/results/ResultDashboard";
import { useLocale } from "@/lib/localization/context";
import type { VerdictAssessment } from "@/server/verdict/types";

interface ResultPageClientProps {
  status: "ready" | "invalid_id" | "not_found" | "storage_unconfigured";
  assessment?: VerdictAssessment;
}

export function ResultPageClient({
  status,
  assessment,
}: ResultPageClientProps) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  if (status === "ready" && assessment) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6">
        <Link
          href={
            assessment.inputType === "message" ? "/check/message" : "/check/url"
          }
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isBn ? "চেকারে ফিরে যান" : "Back to checker"}
        </Link>
        <ResultDashboard assessment={assessment} locale={locale} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground">
        {isBn ? "যাচাইয়ের ফলাফল পাওয়া যায়নি" : "Analysis Result Unavailable"}
      </h1>
      <Alert variant="warning" role="status">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="text-sm">
          {status === "invalid_id" &&
            (isBn
              ? "প্রদত্ত ফলাফল আইডিটি সঠিক নয়।"
              : "The requested result identifier is not valid.")}
          {status === "not_found" &&
            (isBn
              ? "এই ফলাফলটি খুঁজে পাওয়া যায়নি অথবা মেয়াদ শেষ হয়ে গেছে।"
              : "This analysis result was not found or may have expired.")}
          {status === "storage_unconfigured" &&
            (isBn
              ? "সংরক্ষিত ফলাফল দেখার ডেটাবেস এই পরিবেশে এখনো যুক্ত হয়নি। অনুগ্রহ করে নতুন করে যাচাই করুন।"
              : "Persistent result storage is not configured in this environment. Please run a fresh check below.")}
        </p>
      </Alert>
      <div className="flex flex-wrap gap-4 text-sm font-semibold">
        <Link href="/check/message" className="underline">
          {isBn ? "মেসেজ যাচাই করুন" : "Check a Message"}
        </Link>
        <Link href="/check/url" className="underline">
          {isBn ? "লিংক যাচাই করুন" : "Check a Link"}
        </Link>
      </div>
    </div>
  );
}
