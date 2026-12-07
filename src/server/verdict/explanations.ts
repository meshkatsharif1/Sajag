import type { AggregatedDetectionOutput } from "@/server/detection/types";
import type { PublicVerdict, RecommendedAction } from "./types";

export function buildVerdictExplanation(params: {
  verdict: PublicVerdict;
  detection: AggregatedDetectionOutput;
  inputType: "message" | "url";
  analysisStatus: "completed" | "incomplete" | "failed";
}): {
  summaryBn: string;
  summaryEn: string;
  mainReasonBn: string;
  mainReasonEn: string;
  recommendedActions: RecommendedAction[];
  limitationsBn: string[];
  limitationsEn: string[];
} {
  const { verdict, detection, inputType, analysisStatus } = params;
  const topEvidence = detection.evidence[0];

  if (verdict === "likely_scam") {
    return {
      summaryBn: "প্রতারণার জোরালো সতর্কতা সংকেত পাওয়া গেছে।",
      summaryEn: "Strong warning signs detected.",
      mainReasonBn:
        topEvidence?.explanationBn ??
        "একাধিক উচ্চ-ঝুঁকিপূর্ণ প্রতারণার লক্ষণ শনাক্ত হয়েছে।",
      mainReasonEn:
        topEvidence?.explanationEn ??
        "Multiple strong scam-related warning signs were detected.",
      recommendedActions: [
        {
          id: "act-no-money-code",
          priority: "immediate",
          textBn:
            "কোনো টাকা পাঠাবেন না এবং পিন, ওটিপি বা পাসওয়ার্ড শেয়ার করবেন না।",
          textEn:
            "Do not send money and never share your PIN, OTP, or password.",
        },
        ...(inputType === "url"
          ? [
              {
                id: "act-no-click",
                priority: "immediate" as const,
                textBn:
                  "সন্দেহজনক লিংকে ক্লিক বা কোনো তথ্য পূরণ করা থেকে বিরত থাকুন।",
                textEn: "Do not open the link or enter any personal details.",
              },
            ]
          : []),
        {
          id: "act-verify-official",
          priority: "verify",
          textBn:
            "সংশ্লিষ্ট প্রতিষ্ঠানের অফিশিয়াল অ্যাপ বা যাচাইকৃত হেল্পলাইনে সরাসরি যোগাযোগ করুন।",
          textEn:
            "Verify directly via the organisation's official app or verified helpline.",
        },
      ],
      limitationsBn: [
        "এই মূল্যায়নটি শনাক্তকৃত সংকেতের ওপর ভিত্তি করে তৈরি; এটি শতভাগ নিশ্চয়তা নয়।",
      ],
      limitationsEn: [
        "This assessment is based on detected warning patterns and does not claim absolute certainty.",
      ],
    };
  }

  if (verdict === "suspicious") {
    return {
      summaryBn: "কিছু সন্দেহজনক সতর্কতা সংকেত পাওয়া গেছে।",
      summaryEn: "Some warning signs were detected.",
      mainReasonBn:
        topEvidence?.explanationBn ??
        "সতর্কতা অবলম্বনের মতো কিছু লক্ষণ দেখা গেছে, তবে তা চূড়ান্ত প্রমাণ নয়।",
      mainReasonEn:
        topEvidence?.explanationEn ??
        "Some concerning patterns were identified, though available evidence is not conclusive.",
      recommendedActions: [
        {
          id: "act-pause-verify",
          priority: "verify",
          textBn:
            "প্রতিক্রিয়া বা লেনদেন করার আগে একটু থেমে প্রেরকের পরিচয় যাচাই করুন।",
          textEn:
            "Pause before responding and verify the sender or domain independently.",
        },
        {
          id: "act-guard-creds",
          priority: "immediate",
          textBn: "যাচাই না হওয়া পর্যন্ত কোনো টাকা, ওটিপি বা পিন দেবেন না।",
          textEn: "Avoid any payment or credential disclosure until verified.",
        },
      ],
      limitationsBn: [
        "সন্দেহজনক লক্ষণ মানেই নিশ্চিত প্রতারণা নয়; প্রয়োজনে অফিশিয়াল চ্যানেল থেকে নিশ্চিত হোন।",
      ],
      limitationsEn: [
        "Suspicious indicators are not proof of fraud; confirm through independent official channels.",
      ],
    };
  }

  if (verdict === "no_red_flags_found") {
    return {
      summaryBn: "বর্তমান পরীক্ষায় বড় কোনো সতর্কতা সংকেত শনাক্ত হয়নি।",
      summaryEn: "No major warning signs were identified in this check.",
      mainReasonBn:
        "আমাদের বর্তমান নিয়মভিত্তিক পরীক্ষায় পরিচিত কোনো প্রতারণার লক্ষণ ধরা পড়েনি।",
      mainReasonEn:
        "No known rule-based warning indicators were triggered in the submitted content.",
      recommendedActions: [
        {
          id: "act-not-safe-guarantee",
          priority: "verify",
          textBn:
            "এটি নিরাপদ হওয়ার গ্যারান্টি নয়—টাকা বা তথ্য দেওয়ার আগে নিজেও যাচাই করুন।",
          textEn:
            "This is not a guarantee of legitimacy—verify independently before sensitive actions.",
        },
      ],
      limitationsBn: [
        "নতুন বা অচেনা ধরনের প্রতারণা আমাদের বর্তমান নিয়মাবলিতে ধরা না-ও পড়তে পারে।",
        "এই ফলাফলকে কখনোই 'সম্পূর্ণ নিরাপদ' সনদ হিসেবে ধরবেন না।",
      ],
      limitationsEn: [
        "New or sophisticated scams may not be detected by current rules.",
        "This outcome must never be treated as a guarantee that the content is safe.",
      ],
    };
  }

  // cant_tell
  return {
    summaryBn: "এই মুহূর্তে নিশ্চিত মূল্যায়নের জন্য পর্যাপ্ত তথ্য পাওয়া যায়নি।",
    summaryEn: "Not enough information to reach a reliable assessment.",
    mainReasonBn:
      analysisStatus !== "completed"
        ? "কারিগরি সীমাবদ্ধতা বা অসম্পূর্ণ বিশ্লেষণের কারণে চূড়ান্ত সিদ্ধান্ত নেওয়া যায়নি।"
        : "পর্যাপ্ত বা স্পষ্ট প্রাসঙ্গিক তথ্য না থাকায় নির্ভরযোগ্য সিদ্ধান্ত নেওয়া সম্ভব হয়নি।",
    mainReasonEn:
      analysisStatus !== "completed"
        ? "The analysis could not complete fully due to a processing limitation."
        : "Available context or signals are insufficient or conflicting to classify reliably.",
    recommendedActions: [
      {
        id: "act-cant-tell-caution",
        priority: "immediate",
        textBn:
          "নিশ্চিত না হয়ে টাকা পাঠানো বা ওটিপি/পিন শেয়ার করা থেকে বিরত থাকুন।",
        textEn: "Avoid irreversible financial actions or sharing credentials.",
      },
      {
        id: "act-cant-tell-verify",
        priority: "verify",
        textBn:
          "সংশ্লিষ্ট প্রতিষ্ঠানের অফিশিয়াল নম্বর বা অ্যাপ থেকে সরাসরি যাচাই করুন।",
        textEn:
          "Verify directly with the claimed organisation using an official channel.",
      },
    ],
    limitationsBn: [
      "অপর্যাপ্ত বা পরস্পরবিরোধী তথ্যের কারণে এই ফলাফল অনির্ধারিত রাখা হয়েছে।",
    ],
    limitationsEn: [
      "This result reflects insufficient, incomplete, or conflicting evidence rather than safety.",
    ],
  };
}
