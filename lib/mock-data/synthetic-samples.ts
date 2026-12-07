import type { AwarenessGuide, MockReportItem } from "@/types/prototype";

export interface SampleMessageChip {
  id: string;
  labelBn: string;
  labelEn: string;
  text: string;
  expectedVerdict:
    "likely_scam" | "suspicious" | "no_red_flags_found" | "cant_tell";
}

export const SYNTHETIC_MESSAGE_SAMPLES: SampleMessageChip[] = [
  {
    id: "mfs-scam-bn",
    labelBn: "ভুয়া বিকাশ এসএমএস (উচ্চ ঝুঁকি)",
    labelEn: "Fake bKash SMS (Likely scam)",
    text: "জরুরি বিজ্ঞপ্তি: আপনার বিকাশ একাউন্ট সাময়িকভাবে বন্ধ করা হয়েছে। সচল করতে ২৪ ঘণ্টার মধ্যে এই লিংকে পিন ও ওটিপি দিন: https://bkash-verify-sample.invalid/login",
    expectedVerdict: "likely_scam",
  },
  {
    id: "parcel-suspicious-banglish",
    labelBn: "সন্দেহজনক পার্সেল (Banglish)",
    labelEn: "Suspicious Parcel (Banglish)",
    text: "Vai apnar parcel Dhaka customs e hold hoyeche. Release korte ajkei ei link e click kore Tk 350 fee confirm korun: https://parcel-fee-sample.invalid",
    expectedVerdict: "suspicious",
  },
  {
    id: "normal-delivery-en",
    labelBn: "সাধারণ ডেলিভারি বার্তা",
    labelEn: "Routine Delivery Note",
    text: "Hello, your bookstore order #4412 is scheduled for delivery tomorrow between 2 PM and 5 PM. Cash on delivery is Tk 480.",
    expectedVerdict: "no_red_flags_found",
  },
  {
    id: "ambiguous-short",
    labelBn: "অস্পষ্ট সংক্ষিপ্ত বার্তা",
    labelEn: "Unclear Short Message",
    text: "Call me back urgently on this matter please.",
    expectedVerdict: "cant_tell",
  },
];

export interface SampleUrlChip {
  id: string;
  labelBn: string;
  labelEn: string;
  url: string;
}

export const SYNTHETIC_URL_SAMPLES: SampleUrlChip[] = [
  {
    id: "url-scam",
    labelBn: "নকল ডোমেইন নমুনা",
    labelEn: "Lookalike Sample",
    url: "https://bkash-reward-sample.invalid/claim",
  },
  {
    id: "url-suspicious",
    labelBn: "সংক্ষিপ্ত/অচেনা লিংক",
    labelEn: "Unknown Shortlink",
    url: "https://promo-check.example.com/offer?ref=urgent",
  },
  {
    id: "url-clear",
    labelBn: "নিরাপদ নমুনা ডোমেইন",
    labelEn: "Reserved Example Domain",
    url: "https://example.com/help",
  },
  {
    id: "url-cant-tell",
    labelBn: "অজানা / অসম্পূর্ণ লিংক",
    labelEn: "Unreachable Sample",
    url: "https://unknown-portal.example.org/status",
  },
];

export const SYNTHETIC_AWARENESS_GUIDES: AwarenessGuide[] = [
  {
    slug: "mfs-account-block-scam",
    category: "mfs_impersonation",
    titleBn: "বিকাশ, নগদ বা রকেট অ্যাকাউন্ট বন্ধের ভুয়া ভয়",
    titleEn: "Fake bKash, Nagad, or Rocket Account Suspension Scams",
    summaryBn:
      "প্রতারকরা অ্যাকাউন্ট বন্ধ হওয়ার জরুরি ভয় দেখিয়ে আপনার পিন, ওটিপি বা ভুয়া লিংকে লগইন করতে বলে।",
    summaryEn:
      "Scammers create false urgency claiming your mobile wallet will be blocked to steal your PIN, OTP, or login.",
    howItWorksBn: [
      "অপরিচিত নম্বর থেকে এসএমএস বা কল করে বলে আপনার অ্যাকাউন্ট সাসপেন্ড হয়েছে।",
      "দ্রুত সমাধানের কথা বলে একটি ভুয়া লিংক দেয় অথবা ফোনে আসা OTP কোড জানতে চায়।",
      "কোড বা পিন দিলেই অ্যাকাউন্ট থেকে টাকা তুলে নেয়।",
    ],
    howItWorksEn: [
      "An unknown sender claims your MFS account is blocked or under verification.",
      "They pressure you to tap a lookalike link or read back an SMS OTP immediately.",
      "Once shared, they take over the wallet and transfer funds.",
    ],
    redFlagsBn: [
      "অস্বাভাবিক তাড়াহুড়ো ('এখনই করুন', '২ ঘণ্টায় বন্ধ হবে')।",
      "ব্যক্তিগত মোবাইল নম্বর বা নকল ওয়েবসাইট লিংক।",
      "পিন (PIN) বা ওটিপি (OTP) চাওয়া।",
    ],
    redFlagsEn: [
      "Artificial urgency ('within 2 hours' or immediate suspension).",
      "Personal phone numbers or lookalike domains instead of official apps.",
      "Any request for your PIN or OTP.",
    ],
    exampleBn:
      "নমুনা: 'আপনার বিকাশ একাউন্ট বন্ধ হয়ে যাবে, সচল করতে পিন ও ওটিপি দিন।'",
    exampleEn:
      "Sample: 'Your bKash account is suspended. Share OTP to reactivate.'",
    actionsBn: [
      "কখনোই পিন বা ওটিপি কাউকে দেবেন না—অফিসিয়াল কর্মীরাও এটা চান না।",
      "সন্দেহ হলে সরাসরি অফিসিয়াল অ্যাপ খুলুন অথবা ১৬২৪৭ (বিকাশ) / ১৬১৬৭ (নগদ)-এ কল করুন।",
    ],
    actionsEn: [
      "Never share your PIN or OTP with anyone—official support never asks for them.",
      "Open the official app directly or call official helplines (bKash 16247, Nagad 16167).",
    ],
  },
  {
    slug: "otp-pin-social-engineering",
    category: "otp_pin",
    titleBn: "ভুল করে টাকা চলে যাওয়ার নাটক ও ওটিপি চুরি",
    titleEn: "'Accidental Transfer' & OTP Theft Tricks",
    summaryBn:
      "কেউ ভুলে আপনার নম্বরে টাকা বা কোড পাঠিয়েছে বলে দাবি করে আপনার ফোনে আসা OTP কোড চায়।",
    summaryEn:
      "A caller claims they sent money or a code by mistake and asks you to read back the SMS OTP on your phone.",
    howItWorksBn: [
      "প্রতারক আপনার নম্বর দিয়ে পাসওয়ার্ড রিসেট বা ওয়ালেট লগইনের চেষ্টা করে।",
      "আপনার ফোনে আসা কোডটি 'ভুল করে চলে গেছে' বলে ফেরত চায়।",
    ],
    howItWorksEn: [
      "The scammer triggers a login or password reset using your phone number.",
      "They call pretending it was a mistake and ask for the verification code.",
    ],
    redFlagsBn: [
      "ফোনে আসা ৪–৬ সংখ্যার গোপন কোড জানতে চাওয়া।",
      "আবেগপ্রবণ বা তাড়াহুড়ো করা কথাবার্তা।",
    ],
    redFlagsEn: [
      "Asking for any 4–6 digit verification code sent to your SMS.",
      "Emotional pressure or rushing you off the phone.",
    ],
    exampleBn: "নমুনা: 'ভাই ভুল করে আপনার ফোনে একটা কোড গেছে, একটু বলেন না!'",
    exampleEn:
      "Sample: 'Brother, a code went to your phone by mistake, please read it!'",
    actionsBn: [
      "ফোনে আসা কোনো ওটিপি কোড অপরিচিত কাউকে বলবেন না।",
      "সন্দেহজনক কল কেটে দিন এবং প্রয়োজনে ৯৯৯-এ যোগাযোগ করুন।",
    ],
    actionsEn: [
      "Never read any SMS verification code aloud to a caller.",
      "Hang up calmly and contact official helplines if concerned.",
    ],
  },
  {
    slug: "fake-courier-customs-link",
    category: "courier_parcel",
    titleBn: "ভুয়া কুরিয়ার ও কাস্টমস ফি প্রতারণা",
    titleEn: "Fake Courier & Customs Fee Links",
    summaryBn:
      "অর্ডার না করা সত্ত্বেও পার্সেল আটকে যাওয়ার কথা বলে ছোট অঙ্কের ফি বা কার্ড তথ্য চায়।",
    summaryEn:
      "Messages claiming a parcel is stuck at customs and asking for a small fee via an unfamiliar link.",
    howItWorksBn: [
      "ডেলিভারি আটকে আছে জানিয়ে একটি সংক্ষিপ্ত লিংক পাঠায়।",
      "লিঙ্কে ঢুকে ২০০–৫০০ টাকা পেমেন্টের নামে কার্ড বা MFS পিন নেয়।",
    ],
    howItWorksEn: [
      "Sends a short link claiming your address is incomplete or customs duty is due.",
      "Collects card details or MFS PIN under the guise of a small fee.",
    ],
    redFlagsBn: [
      "আপনি কোনো অর্ডারই করেননি বা ট্র্যাকিং নম্বর অচেনা।",
      "অচেনা ডোমেইনে পেমেন্ট বা পিন চাওয়া।",
    ],
    redFlagsEn: [
      "You did not place an order, or the tracking link is an unfamiliar domain.",
      "Requests card/MFS PIN on an unverified web page.",
    ],
    exampleBn: "নমুনা: 'আপনার পার্সেল কাস্টমসে আটকে আছে, ৩৫০ টাকা ফি দিন।'",
    exampleEn:
      "Sample: 'Your parcel is held at customs. Pay Tk 350 to release.'",
    actionsBn: [
      "এসএমএস-এর লিংকে টাকা পরিশোধ করবেন না; মূল বিক্রেতা বা কুরিয়ারের অফিসিয়াল অ্যাপে যাচাই করুন।",
    ],
    actionsEn: [
      "Do not pay via SMS links; verify directly with the merchant or official courier app.",
    ],
  },
  {
    slug: "fake-online-job-task-scam",
    category: "fake_job",
    titleBn: "ঘরে বসে সহজ কাজ ও অগ্রিম জামানত প্রতারণা",
    titleEn: "Work-From-Home Task & Advance Deposit Scams",
    summaryBn:
      "টেলিগ্রাম বা হোয়াটসঅ্যাপে লাইক/রিভিউ দিয়ে প্রতিদিন হাজার টাকা আয়ের লোভ দেখিয়ে শেষে টাকা হাতিয়ে নেয়।",
    summaryEn:
      "Telegram/WhatsApp offers promising easy daily income for liking posts, then demanding 'upgrade deposits'.",
    howItWorksBn: [
      "শুরুতে ১০০–২০০ টাকা দিয়ে বিশ্বাস অর্জন করে।",
      "পরে বড় 'টাস্ক আনলক' করতে ৫,০০০–৫০,০০০ টাকা জমা দিতে বলে।",
    ],
    howItWorksEn: [
      "Pays a small initial reward to build trust.",
      "Later demands larger prepaid deposits to unlock higher-paying tasks.",
    ],
    redFlagsBn: [
      "কোনো দক্ষতা ছাড়াই অস্বাভাবিক বেশি আয়ের প্রতিশ্রুতি।",
      "চাকরি বা টাকা তোলার জন্য আগে টাকা জমা দিতে বলা।",
    ],
    redFlagsEn: [
      "Unrealistic guaranteed daily income with zero skills required.",
      "Asking you to deposit money before withdrawing earnings.",
    ],
    exampleBn:
      "নমুনা: 'প্রতিদিন ২,০০০ টাকা আয়—ভিআইপি টাস্ক পেতে ৫,০০০ টাকা পাঠান।'",
    exampleEn:
      "Sample: 'Earn Tk 2,000 daily—deposit Tk 5,000 to unlock VIP tasks.'",
    actionsBn: [
      "যে কাজে আগে টাকা জমা দিতে হয়, তা এড়িয়ে চলুন।",
      "ইতিমধ্যে টাকা দিলে আর কোনো 'রিকভারি ফি' দেবেন না।",
    ],
    actionsEn: [
      "Avoid any job or task requiring advance deposits.",
      "Never pay extra 'withdrawal' or 'recovery' fees.",
    ],
  },
];

export const INITIAL_MOCK_REPORTS: MockReportItem[] = [
  {
    id: "rep_sim_001",
    category: "mfs_impersonation",
    channel: "sms",
    redactedContent:
      "আপনার [BRAND_MFS] একাউন্ট বন্ধ হবে। পিন ও [OTP_MASKED] দিন: https://bkash-verify-sample.invalid",
    defangedUrl: "bkash-verify-sample[.]invalid",
    incidentDate: "2026-12-06",
    alreadyAffected: false,
    status: "pending",
    priority: "high",
    submittedAt: "2026-12-06 14:20",
    signals: ["CREDENTIAL_REQUEST", "LOOKALIKE_DOMAIN", "URGENCY"],
  },
  {
    id: "rep_sim_002",
    category: "courier_parcel",
    channel: "whatsapp",
    redactedContent:
      "Your parcel is held at customs. Pay Tk 350 fee via https://parcel-fee-sample.invalid within 2h.",
    defangedUrl: "parcel-fee-sample[.]invalid",
    incidentDate: "2026-12-05",
    alreadyAffected: true,
    status: "needs_review",
    priority: "high",
    submittedAt: "2026-12-05 19:05",
    signals: ["ADVANCE_FEE", "URGENCY"],
  },
  {
    id: "rep_sim_003",
    category: "fake_job",
    channel: "facebook",
    redactedContent:
      "Earn Tk 3000/day liking videos on Telegram. Send [AMOUNT] deposit to start.",
    incidentDate: "2026-12-04",
    alreadyAffected: false,
    status: "approved",
    priority: "medium",
    submittedAt: "2026-12-04 11:40",
    signals: ["TASK_SCAM_DEPOSIT"],
    reviewNote: "Approved synthetic pattern for awareness.",
  },
];
