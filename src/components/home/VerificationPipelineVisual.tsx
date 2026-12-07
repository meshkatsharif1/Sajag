"use client";

import { ArrowRight, FileCheck2, Lock, SearchCheck } from "lucide-react";
import { useLocale } from "@/lib/localization/context";

/**
 * Product-specific visual diagram illustrating SAJAG's actual 3-stage
 * inspection pipeline (PIN/OTP redaction -> pattern & link checks -> 4-tier verdict)
 * without decorative network graphs or unsupported claims.
 */
export function VerificationPipelineVisual() {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-white/15 bg-white/[0.06] p-4 text-white sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5 text-xs">
        <span className="font-semibold text-slate-100">
          {isBn ? "যাচাইয়ের ভেতরের প্রক্রিয়া" : "How each check is evaluated"}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-teal-200">
          <Lock className="h-3 w-3" />
          {isBn ? "পিন/ওটিপি সংরক্ষিত হয় না" : "PIN/OTP never stored"}
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3 sm:items-stretch">
        {/* Stage 1: Redaction */}
        <div className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#0A1826]/70 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-200">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>{isBn ? "১. গোপন তথ্য বাদ" : "1. Redact Secrets"}</span>
          </div>
          <p className="mt-2 rounded bg-white/5 px-2 py-1.5 font-mono text-[11px] leading-relaxed text-slate-200">
            {isBn ? (
              <>
                &ldquo;বিকাশ পিন{" "}
                <span className="rounded bg-teal-500/25 px-1 text-teal-200">
                  [REDACTED]
                </span>{" "}
                দিন&rdquo;
              </>
            ) : (
              <>
                &ldquo;Send PIN{" "}
                <span className="rounded bg-teal-500/25 px-1 text-teal-200">
                  [REDACTED]
                </span>{" "}
                now&rdquo;
              </>
            )}
          </p>
        </div>

        {/* Stage 2: Signal Inspection */}
        <div className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#0A1826]/70 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
            <SearchCheck className="h-3.5 w-3.5 shrink-0" />
            <span>{isBn ? "২. লক্ষণ পরীক্ষা" : "2. Inspect Signals"}</span>
          </div>
          <ul className="mt-2 space-y-1 text-[11px] text-slate-200">
            <li className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              {isBn ? "জরুরি ভয় বা চাপ" : "Urgency & threat cues"}
            </li>
            <li className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              {isBn ? "ছদ্মবেশী ডোমেইন" : "Lookalike domain check"}
            </li>
          </ul>
        </div>

        {/* Stage 3: Evidence Output */}
        <div className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#0A1826]/70 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
            <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-teal-300" />
            <span>{isBn ? "৩. স্পষ্ট ফলাফল" : "3. Clear Verdict"}</span>
          </div>
          <div className="mt-2 flex items-center justify-between rounded border border-red-400/35 bg-red-500/15 px-2.5 py-1.5 text-[11px]">
            <span className="font-semibold text-red-200">
              {isBn ? "সম্ভাব্য প্রতারণা" : "Likely scam"}
            </span>
            <ArrowRight className="h-3 w-3 text-red-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
