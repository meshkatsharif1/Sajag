import type { MockAnalysisResult } from "@/types/prototype";

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      resolve();
    }, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

export function defangUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.host.replaceAll(".", "[.]")}${parsed.pathname === "/" ? "" : parsed.pathname}`;
  } catch {
    return rawUrl.replaceAll(".", "[.]");
  }
}

export function detectSensitivePiiWarning(text: string): boolean {
  const lower = text.toLowerCase();
  const hasSecretKeyword =
    /(?:pin|otp|nid|পিন|ওটিপি|পাসওয়ার্ড|password)/i.test(lower) &&
    /\b\d{4,17}\b/.test(text);
  const hasExplicitNid = /\b\d{10}\b|\b\d{13}\b|\b\d{17}\b/.test(text);
  return hasSecretKeyword || hasExplicitNid;
}

export async function runMockMessageAnalysis(
  text: string,
  signal?: AbortSignal,
): Promise<MockAnalysisResult> {
  const normalized = text.trim().toLowerCase();

  // Simulated QA edge-case triggers
  if (normalized.includes("[sim:network_error]")) {
    await delay(350, signal);
    throw new Error("SIMULATED_NETWORK_ERROR");
  }
  if (normalized.includes("[sim:timeout]")) {
    await delay(3000, signal);
    throw new Error("SIMULATED_TIMEOUT");
  }

  const isSlow = normalized.includes("[sim:slow]");
  await delay(isSlow ? 2200 : 450, signal);

  const now = new Date().toISOString();

  // Deterministic scenario mapping (strictly for prototype demonstration)
  if (
    normalized.includes("bkash-verify-sample") ||
    normalized.includes("পিন ও ওটিপি") ||
    normalized.includes("সাসপেন্ড") ||
    (normalized.includes("pin") && normalized.includes("otp")) ||
    (normalized.includes("block") && normalized.includes("link"))
  ) {
    return {
      analysisId: "sim_anl_scam_01",
      mode: "message",
      verdict: "likely_scam",
      summaryBn:
        "সিমুলেটেড বিশ্লেষণে এই বার্তায় প্রতারণার একাধিক স্পষ্ট লক্ষণ পাওয়া গেছে।",
      summaryEn:
        "Simulated check found multiple strong scam indicators in this message.",
      reasons: [
        {
          id: "r1",
          textBn: "অ্যাকাউন্ট বন্ধ বা জরুরি বিপদের ভয় দেখিয়ে তাড়াহুড়ো করা হয়েছে।",
          textEn: "Uses artificial urgency threatening account suspension.",
          provenance: "pattern_detected",
        },
        {
          id: "r2",
          textBn: "অফিসিয়াল সেবার নাম ব্যবহার করে গোপন PIN বা OTP চাওয়া হয়েছে।",
          textEn:
            "Requests sensitive PIN/OTP credentials while impersonating an MFS brand.",
          provenance: "pattern_detected",
        },
        {
          id: "r3",
          textBn: "সন্দেহজনক বা নকল ডোমেইনের সাথে সিমুলেটেড মিল পাওয়া গেছে।",
          textEn:
            "Matches a synthetic lookalike domain entry in the prototype test dataset.",
          provenance: "verified_indicator",
        },
      ],
      recommendedActionsBn: [
        "কোনো লিংকে ক্লিক করবেন না এবং আপনার PIN বা OTP শেয়ার করবেন না।",
        "নিশ্চিত হতে সরাসরি বিকাশ (১৬২৪৭) বা নগদ (১৬১৬৭)-এর অফিসিয়াল নম্বরে কল করুন।",
        "ইতিমধ্যে কোড বা টাকা দিয়ে থাকলে দ্রুত পিন বদলান ও ৯৯৯-এ সহায়তা নিন।",
      ],
      recommendedActionsEn: [
        "Do not click any link and never share your PIN or OTP.",
        "Verify directly by calling official helplines (bKash 16247 / Nagad 16167).",
        "If you already shared a code or sent money, change your PIN immediately and call 999.",
      ],
      limitationsBn: [
        "এটি প্রোটোটাইপের সিমুলেটেড ফলাফল—প্রকৃত লাইভ থ্রেট-ইন্টেলিজেন্স ইঞ্জিন সংযুক্ত নয়।",
      ],
      limitationsEn: [
        "This is a simulated prototype verdict—not connected to the live detection engine.",
      ],
      relatedGuideSlug: "mfs-account-block-scam",
      modelVersion: "prototype-mock-1.0",
      timestamp: now,
      isSimulated: true,
    };
  }

  if (
    normalized.includes("parcel") ||
    normalized.includes("customs") ||
    normalized.includes("পার্সেল") ||
    normalized.includes("টাকা") ||
    normalized.includes("tk ") ||
    normalized.includes("http")
  ) {
    return {
      analysisId: "sim_anl_susp_02",
      mode: "message",
      verdict: "suspicious",
      summaryBn:
        "এই বার্তায় কিছু সন্দেহজনক লক্ষণ আছে—পদক্ষেপ নেওয়ার আগে যাচাই করা প্রয়োজন।",
      summaryEn:
        "Warning signs were detected in this message; verify independently before acting.",
      reasons: [
        {
          id: "r1",
          textBn: "অচেনা লিংক বা অগ্রিম ফি/টাকা পাঠানোর অনুরোধ রয়েছে।",
          textEn:
            "Contains an unfamiliar link or an advance-fee payment request.",
          provenance: "pattern_detected",
        },
        {
          id: "r2",
          textBn: "সময়সীমা বেঁধে দিয়ে দ্রুত সিদ্ধান্ত নিতে চাপ দেওয়া হয়েছে।",
          textEn: "Applies time-pressure to encourage quick payment.",
          provenance: "pattern_detected",
        },
      ],
      recommendedActionsBn: [
        "অচেনা লিংকে কোনো পেমেন্ট বা ব্যক্তিগত তথ্য দেবেন না।",
        "সংশ্লিষ্ট কুরিয়ার বা প্রতিষ্ঠানের অফিসিয়াল ওয়েবসাইট/অ্যাপ থেকে আলাদাভাবে যাচাই করুন।",
      ],
      recommendedActionsEn: [
        "Do not pay or enter personal details via an unverified link.",
        "Check directly on the merchant or courier's official app or helpline.",
      ],
      limitationsBn: [
        "প্রেরকের আসল পরিচয় স্বয়ংক্রিয়ভাবে যাচাই করা সম্ভব নয় (প্রোটোটাইপ সিমুলেশন)।",
      ],
      limitationsEn: [
        "Sender identity cannot be verified offline (prototype simulation).",
      ],
      relatedGuideSlug: "fake-courier-customs-link",
      modelVersion: "prototype-mock-1.0",
      timestamp: now,
      isSimulated: true,
    };
  }

  if (text.trim().length < 45 || normalized.includes("call me back")) {
    return {
      analysisId: "sim_anl_cant_04",
      mode: "message",
      verdict: "cant_tell",
      summaryBn:
        "বার্তাটি খুব সংক্ষিপ্ত বা অস্পষ্ট হওয়ায় নিশ্চিতভাবে কিছু বলা যাচ্ছে না।",
      summaryEn:
        "There is not enough clear context in this message to reach a reliable assessment.",
      reasons: [
        {
          id: "r1",
          textBn:
            "বার্তায় কোনো পরিচিত প্রতারণার ধরন, লিংক বা স্পষ্ট প্রেক্ষাপট পাওয়া যায়নি।",
          textEn:
            "Message is too brief and lacks verifiable links or scam-tactic context.",
          provenance: "pattern_detected",
        },
      ],
      recommendedActionsBn: [
        "মেসেজটির পুরো অংশ (যদি আরও তথ্য থাকে) পেস্ট করে আবার চেষ্টা করুন।",
        "প্রেরক অপরিচিত হলে কোনো টাকা বা ব্যক্তিগত তথ্য দেবেন না।",
      ],
      recommendedActionsEn: [
        "Paste the full message context if available and try again.",
        "If the sender is unknown, do not share money or personal codes.",
      ],
      limitationsBn: [
        "অপর্যাপ্ত তথ্যের কারণে প্রোটোটাইপ সিমুলেশন কোনো সিদ্ধান্তে পৌঁছাতে পারেনি।",
      ],
      limitationsEn: [
        "Insufficient context for the simulated check to assess reliably.",
      ],
      modelVersion: "prototype-mock-1.0",
      timestamp: now,
      isSimulated: true,
    };
  }

  return {
    analysisId: "sim_anl_clear_03",
    mode: "message",
    verdict: "no_red_flags_found",
    summaryBn:
      "সিমুলেটেড পরীক্ষায় পরিচিত ঝুঁকির চিহ্ন পাওয়া যায়নি—তবে এটি নিরাপদ হওয়ার নিশ্চয়তা নয়।",
    summaryEn:
      "No known scam red flags were found in this simulation—this does not guarantee safety.",
    reasons: [
      {
        id: "r1",
        textBn:
          "নমুনা পরীক্ষায় পিন/ওটিপি চাওয়া, জরুরি হুমকি বা পরিচিত ভুয়া লিংক মেলেনি।",
        textEn:
          "No PIN/OTP requests, coercive urgency, or known sample phishing links were matched.",
        provenance: "pattern_detected",
      },
    ],
    recommendedActionsBn: [
      "নতুন বা অচেনা প্রতারণা ধরা নাও পড়তে পারে—তবুও নিশ্চিত না হয়ে টাকা বা কোড দেবেন না।",
      "কোনো লেনদেনের আগে অফিসিয়াল মাধ্যমে যাচাই করে নিন।",
    ],
    recommendedActionsEn: [
      "New or subtle scams may not be flagged—always stay cautious before sending money or codes.",
      "Verify independently through trusted official channels.",
    ],
    limitationsBn: [
      "গুরুত্বপূর্ণ: 'কোনো ঝুঁকির চিহ্ন পাওয়া যায়নি' মানে '১০০% নিরাপদ' নয়। এটি প্রোটোটাইপ সিমুলেশন।",
    ],
    limitationsEn: [
      "Important: 'No red flags found' does NOT mean '100% safe'. This is a simulated prototype.",
    ],
    modelVersion: "prototype-mock-1.0",
    timestamp: now,
    isSimulated: true,
  };
}

export async function runMockUrlAnalysis(
  rawUrl: string,
  signal?: AbortSignal,
): Promise<MockAnalysisResult> {
  const normalized = rawUrl.trim().toLowerCase();
  if (normalized.includes("timeout")) {
    await delay(3000, signal);
    throw new Error("SIMULATED_TIMEOUT");
  }
  await delay(500, signal);

  const defanged = defangUrl(rawUrl);
  const now = new Date().toISOString();

  if (
    normalized.includes("bkash-reward-sample") ||
    normalized.includes("verify-sample")
  ) {
    return {
      analysisId: "sim_url_scam_01",
      mode: "url",
      verdict: "likely_scam",
      defangedUrl: defanged,
      summaryBn:
        "সিমুলেটেড লিংক পরীক্ষায় এটি একটি নকল (Lookalike) ডোমেইন হিসেবে শনাক্ত হয়েছে।",
      summaryEn:
        "Simulated URL check flagged this as a synthetic lookalike domain.",
      reasons: [
        {
          id: "u1",
          textBn: `ডোমেইনটি (${defanged}) আসল অফিসিয়াল ওয়েবসাইট নয়, বরং তার মতো দেখতে ভুয়া নাম।`,
          textEn: `Domain (${defanged}) mimics a well-known MFS brand rather than using an official domain.`,
          provenance: "verified_indicator",
        },
      ],
      recommendedActionsBn: [
        "এই লিংকটি খুলবেন না এবং এখানে কোনো পিন বা পাসওয়ার্ড লিখবেন না।",
        "সর্বদা অফিসিয়াল অ্যাপ ব্যবহার করুন।",
      ],
      recommendedActionsEn: [
        "Do not open this link or enter any PIN or password.",
        "Always use official apps directly.",
      ],
      limitationsBn: [
        "প্রোটোটাইপ নিরাপত্তার জন্য লাইভ ওয়েবসাইটটি ভিজিট করা হয়নি (সিমুলেটেড পরীক্ষা)।",
      ],
      limitationsEn: [
        "Prototype does not fetch live external websites (simulated static check).",
      ],
      relatedGuideSlug: "mfs-account-block-scam",
      modelVersion: "prototype-mock-1.0",
      timestamp: now,
      isSimulated: true,
    };
  }

  if (normalized.includes("promo-check") || normalized.includes("urgent")) {
    return {
      analysisId: "sim_url_susp_02",
      mode: "url",
      verdict: "suspicious",
      defangedUrl: defanged,
      summaryBn:
        "লিংকটিতে সন্দেহজনক প্যারামিটার বা অচেনা প্রচারণার লক্ষণ দেখা যাচ্ছে।",
      summaryEn:
        "This link shows suspicious promotional parameters; verify before opening.",
      reasons: [
        {
          id: "u1",
          textBn: `ডোমেইন (${defanged}) পরিচিত কোনো অফিসিয়াল প্রতিষ্ঠানের তালিকায় নেই।`,
          textEn: `Domain (${defanged}) is not on the prototype's verified official allowlist.`,
          provenance: "pattern_detected",
        },
      ],
      recommendedActionsBn: ["অচেনা লিংকে লগইন বা পেমেন্ট করা থেকে বিরত থাকুন।"],
      recommendedActionsEn: [
        "Avoid logging in or making payments on unfamiliar links.",
      ],
      limitationsBn: ["সিমুলেটেড প্রোটোটাইপ—লাইভ রেপুটেশন সার্ভিস সংযুক্ত নয়।"],
      limitationsEn: [
        "Simulated prototype—not connected to live reputation providers.",
      ],
      modelVersion: "prototype-mock-1.0",
      timestamp: now,
      isSimulated: true,
    };
  }

  if (normalized.includes("unknown-portal")) {
    return {
      analysisId: "sim_url_cant_04",
      mode: "url",
      verdict: "cant_tell",
      defangedUrl: defanged,
      summaryBn: "এই লিংক সম্পর্কে সিমুলেটেড ডেটাবেসে পর্যাপ্ত তথ্য নেই।",
      summaryEn:
        "Insufficient information in the prototype dataset to assess this URL.",
      reasons: [
        {
          id: "u1",
          textBn: `ডোমেইন (${defanged}) সম্পর্কে পরিচিত ভালো বা খারাপ কোনো তথ্য মেলেনি।`,
          textEn: `No reputation record found for (${defanged}) in synthetic test data.`,
          provenance: "pattern_detected",
        },
      ],
      recommendedActionsBn: ["উৎস সম্পর্কে নিশ্চিত না হলে লিংকটি খোলা এড়িয়ে চলুন।"],
      recommendedActionsEn: [
        "Avoid opening the link unless you trust the sender independently.",
      ],
      limitationsBn: ["সিমুলেটেড প্রোটোটাইপে সীমিত নমুনা ডোমেইন রয়েছে।"],
      limitationsEn: [
        "Simulated prototype contains synthetic sample domains only.",
      ],
      modelVersion: "prototype-mock-1.0",
      timestamp: now,
      isSimulated: true,
    };
  }

  return {
    analysisId: "sim_url_clear_03",
    mode: "url",
    verdict: "no_red_flags_found",
    defangedUrl: defanged,
    summaryBn: "সিমুলেটেড পরীক্ষায় এই নমুনা লিংকে ঝুঁকির চিহ্ন পাওয়া যায়নি।",
    summaryEn:
      "No red flags found for this sample URL in the prototype simulation.",
    reasons: [
      {
        id: "u1",
        textBn: `নমুনা ডোমেইন (${defanged}) পরিচিত ভুয়া তালিকায় মেলেনি।`,
        textEn: `Sample domain (${defanged}) did not match synthetic phishing patterns.`,
        provenance: "pattern_detected",
      },
    ],
    recommendedActionsBn: [
      "তবুও যেকোনো সাইটে সংবেদনশীল তথ্য দেওয়ার আগে ঠিকানা (URL) ভালোভাবে মিলিয়ে নিন।",
    ],
    recommendedActionsEn: [
      "Still verify the exact domain address before entering any sensitive information.",
    ],
    limitationsBn: [
      "গুরুত্বপূর্ণ: 'কোনো ঝুঁকির চিহ্ন পাওয়া যায়নি' মানে '১০০% নিরাপদ' নয়।",
    ],
    limitationsEn: [
      "Important: 'No red flags found' does NOT guarantee safety.",
    ],
    modelVersion: "prototype-mock-1.0",
    timestamp: now,
    isSimulated: true,
  };
}
