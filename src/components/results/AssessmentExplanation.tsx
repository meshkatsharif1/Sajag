"use client";

import { Alert } from "@/components/ui/alert";
import type { VerdictAssessment } from "@/server/verdict/types";

interface AssessmentExplanationProps {
  assessment: VerdictAssessment;
  locale: "bn" | "en";
}

export function AssessmentExplanation({
  assessment,
  locale,
}: AssessmentExplanationProps) {
  const isBn = locale === "bn";
  const limitations = isBn
    ? assessment.limitationsBn
    : assessment.limitationsEn;

  return (
    <section
      aria-label={isBn ? "বিশ্লেষণের ব্যাখ্যা" : "Assessment explanation"}
      className="space-y-3 rounded-lg border border-border bg-background p-4"
    >
      <div className="space-y-1">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {isBn ? "১. কেন এই সিদ্ধান্ত" : "1. Why SAJAG reached this conclusion"}
        </h3>
        <p className="text-sm text-foreground">
          {isBn ? assessment.mainReasonBn : assessment.mainReasonEn}
        </p>
      </div>

      <div className="space-y-1">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {isBn ? "২. আপনার জন্য এর অর্থ কী" : "2. What this means for you"}
        </h3>
        <p className="text-sm text-muted-foreground">
          {assessment.verdict === "likely_scam" &&
            (isBn
              ? "এই বার্তা বা লিংকে প্রতারণার প্রবল ঝুঁকি থাকতে পারে—কোনো তথ্য বা টাকা দেওয়ার আগে থামুন।"
              : "High-risk warning patterns were found—stop before sharing codes or sending money.")}
          {assessment.verdict === "suspicious" &&
            (isBn
              ? "কিছু সন্দেহজনক লক্ষণ রয়েছে; প্রেরক বা লিংক অফিশিয়াল চ্যানেলে যাচাই না করে বিশ্বাস করবেন না।"
              : "Some warning signs are present; verify the sender or destination independently first.")}
          {assessment.verdict === "no_red_flags_found" &&
            (isBn
              ? "বর্তমান নিয়মাবলিতে বড় কোনো ঝুঁকি ধরা পড়েনি, তবে অচেনা অনুরোধে সবসময় সতর্ক থাকা নিরাপদ।"
              : "No major indicators were triggered, though independent verification is always wise.")}
          {assessment.verdict === "cant_tell" &&
            (isBn
              ? "পর্যাপ্ত তথ্য না থাকায় ঝুঁকি নির্ণয় করা যায়নি—নিশ্চিত না হয়ে কোনো পদক্ষেপ নেবেন না।"
              : "Not enough reliable information is available—avoid irreversible actions until verified.")}
        </p>
      </div>

      <Alert variant="info" role="note">
        <div className="space-y-1 text-xs">
          <p className="font-semibold">
            {isBn
              ? "৩. সজাগ যা নিশ্চিত করতে পারে না"
              : "3. What SAJAG cannot determine"}
          </p>
          {limitations.map((lim, i) => (
            <p key={i}>{lim}</p>
          ))}
        </div>
      </Alert>
    </section>
  );
}
