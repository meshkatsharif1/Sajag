"use client";

import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ShieldAlert,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import type { PublicVerdict, VerdictAssessment } from "@/server/verdict/types";

interface VerdictSummaryProps {
  assessment: VerdictAssessment;
  locale: "bn" | "en";
}

export const VERDICT_PRESENTATION: Record<
  PublicVerdict,
  {
    badgeBn: string;
    badgeEn: string;
    headlineBn: string;
    headlineEn: string;
    variant: "danger" | "warning" | "success" | "info";
    badgeClass: string;
  }
> = {
  likely_scam: {
    badgeBn: "সম্ভাব্য প্রতারণা (Likely scam)",
    badgeEn: "Likely scam",
    headlineBn: "এটি প্রতারণামূলক হওয়ার জোরালো লক্ষণ রয়েছে।",
    headlineEn: "This looks like a likely scam.",
    variant: "danger",
    badgeClass: "bg-red-100 text-red-900 border-red-300",
  },
  suspicious: {
    badgeBn: "সন্দেহজনক (Suspicious)",
    badgeEn: "Suspicious",
    headlineBn: "আমরা কিছু সতর্কতা সংকেত পেয়েছি।",
    headlineEn: "We found some warning signs.",
    variant: "warning",
    badgeClass: "bg-amber-100 text-amber-950 border-amber-300",
  },
  no_red_flags_found: {
    badgeBn: "বড় কোনো সতর্কতা সংকেত পাওয়া যায়নি (No red flags found)",
    badgeEn: "No red flags found",
    headlineBn: "বড় কোনো সতর্কতা সংকেত শনাক্ত হয়নি।",
    headlineEn: "We didn't find major warning signs.",
    variant: "success",
    badgeClass: "bg-emerald-100 text-emerald-950 border-emerald-300",
  },
  cant_tell: {
    badgeBn: "নিশ্চিত হওয়া যায়নি (Can't tell)",
    badgeEn: "Can't tell",
    headlineBn: "এই মুহূর্তে নিশ্চিতভাবে মূল্যায়ন করা যায়নি।",
    headlineEn: "We couldn't assess this confidently.",
    variant: "info",
    badgeClass: "bg-slate-100 text-slate-900 border-slate-300",
  },
};

function VerdictIcon({ verdict }: { verdict: PublicVerdict }) {
  switch (verdict) {
    case "likely_scam":
      return <ShieldAlert className="h-6 w-6 shrink-0" aria-hidden="true" />;
    case "suspicious":
      return <AlertTriangle className="h-6 w-6 shrink-0" aria-hidden="true" />;
    case "no_red_flags_found":
      return <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />;
    case "cant_tell":
      return <HelpCircle className="h-6 w-6 shrink-0" aria-hidden="true" />;
  }
}

export function VerdictSummary({ assessment, locale }: VerdictSummaryProps) {
  const isBn = locale === "bn";
  const meta = VERDICT_PRESENTATION[assessment.verdict];

  return (
    <section
      aria-label={isBn ? "মূল্যায়নের সারসংক্ষেপ" : "Verdict summary"}
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold ${meta.badgeClass}`}
        >
          <VerdictIcon verdict={assessment.verdict} />
          <span>{isBn ? meta.badgeBn : meta.badgeEn}</span>
        </span>
        <span className="rounded-md bg-surface-muted px-2.5 py-1 text-xs font-medium text-text-secondary">
          {isBn
            ? assessment.inputType === "message"
              ? "মেসেজ বিশ্লেষণ"
              : "লিংক বিশ্লেষণ"
            : assessment.inputType === "message"
              ? "Message Analysis"
              : "URL Analysis"}
        </span>
      </div>

      <h2 className="text-xl font-bold leading-snug text-foreground">
        {isBn ? meta.headlineBn : meta.headlineEn}
      </h2>

      <p className="text-sm text-foreground">
        {isBn ? assessment.summaryBn : assessment.summaryEn}
      </p>

      {assessment.verdict === "no_red_flags_found" && (
        <Alert variant="info" role="note">
          <p className="text-xs font-medium">
            {isBn
              ? "সতর্কতা: কোনো সংকেত না পাওয়া মানেই এটি নিরাপদ হওয়ার গ্যারান্টি নয়। টাকা বা কোড দেওয়ার আগে নিজে যাচাই করুন।"
              : "Reminder: No major warning signs found is not a guarantee of legitimacy. Always verify independently before sending money or sharing codes."}
          </p>
        </Alert>
      )}
    </section>
  );
}
