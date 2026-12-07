import type {
  AwarenessArticle,
  FaqItem,
  GlossaryEntry,
  QuizQuestion,
} from "./types";

export const AWARENESS_ARTICLES: AwarenessArticle[] = [
  {
    id: "aw-mfs-001",
    slug: "mfs-account-suspension-scam",
    contentType: "scam_category",
    category: "mfs_impersonation",
    status: "published",
    titleBn: "ভুয়া বিকাশ/নগদ/রকেট অ্যাকাউন্ট বন্ধের প্রতারণা",
    titleEn: "Fake MFS Account Suspension & Impersonation Scams",
    summaryBn:
      "অ্যাকাউন্ট বন্ধ হয়ে যাওয়ার ভয় দেখিয়ে জরুরি ভিত্তিতে OTP বা PIN চাওয়ার কৌশল চিনুন।",
    summaryEn:
      "Learn how impersonators use fake account-closure warnings to pressure users into sharing OTPs or PINs.",
    howItWorksBn: [
      "প্রতারক SMS বা কলের মাধ্যমে নিজেকে MFS সাপোর্ট হিসেবে দাবি করে।",
      "অ্যাকাউন্ট বন্ধ বা স্থগিত হওয়ার তাৎক্ষণিক ভয় দেখায়।",
      "যাচাইয়ের নামে আপনার ৬ সংখ্যার OTP বা ৪-৫ সংখ্যার PIN চায়।",
    ],
    howItWorksEn: [
      "A caller or SMS sender claims to represent MFS customer support.",
      "They create urgency by threatening imminent account suspension.",
      "They ask you to read back an OTP or PIN to 'keep the account active'.",
    ],
    redFlagsBn: [
      "OTP, PIN বা পাসওয়ার্ড চাওয়া",
      "এখনই না করলে অ্যাকাউন্ট বন্ধের হুমকি",
      "ব্যক্তিগত নম্বর বা অজানা লিংক ব্যবহার",
    ],
    redFlagsEn: [
      "Asking for an OTP, PIN, or password",
      "Threatening immediate closure unless you act right now",
      "Using personal mobile numbers or unfamiliar lookalike links",
    ],
    actionsBn: [
      "কখনোই পিন বা ওটিপি শেয়ার করবেন না।",
      "অফিশিয়াল অ্যাপে লগইন করে অ্যাকাউন্টের অবস্থা দেখুন।",
      "সন্দেহজনক মেসেজ সজাগে যাচাই বা রিপোর্ট করুন।",
    ],
    actionsEn: [
      "Never disclose your PIN or OTP.",
      "Check your account status directly inside the official app.",
      "Verify or report the suspicious message on SAJAG.",
    ],
    fictionalExampleBn:
      "কাল্পনিক উদাহরণ: 'আপনার এমএফএস অ্যাকাউন্ট আজই বন্ধ হবে। চালু রাখতে এখনি OTP দিন।'",
    fictionalExampleEn:
      "Fictional example: 'Your MFS account will close today. Share your OTP immediately to keep it active.'",
    references: ["SAJAG Editorial Safety Guidelines v1.0"],
    lastReviewedAt: "2026-12-06",
    version: "1.0.0",
  },
  {
    id: "aw-otp-002",
    slug: "otp-pin-protection-guide",
    contentType: "safety_guide",
    category: "otp_pin",
    status: "published",
    titleBn: "OTP ও PIN সুরক্ষা গাইড: কেন কোড কখনো শেয়ার করবেন না",
    titleEn: "OTP & PIN Protection Guide: Why Codes Must Stay Private",
    summaryBn:
      "ওটিপি বা পিন কেন কেবল আপনার নিজের ব্যবহারের জন্য এবং কীভাবে তা সুরক্ষিত রাখবেন।",
    summaryEn:
      "Understand why OTPs and PINs must never be shared, even with someone claiming to be support.",
    howItWorksBn: [
      "OTP হলো একবার ব্যবহারযোগ্য নিরাপত্তা কোড যা লেনদেন বা লগইন অনুমোদন করে।",
      "কোনো বৈধ প্রতিষ্ঠান কাস্টমার কেয়ারের নামে কখনো গ্রাহকের পিন বা ওটিপি চায় না।",
    ],
    howItWorksEn: [
      "An OTP is a one-time authorisation code used to approve logins or transfers.",
      "Legitimate customer support never needs your PIN or OTP to help you.",
    ],
    redFlagsBn: [
      "সমস্যা সমাধানের অজুহাতে স্ক্রিনে আসা কোড চাওয়া",
      "ভুল করে টাকা চলে গেছে বলে কোড ফেরত চাওয়া",
    ],
    redFlagsEn: [
      "Asking for a code you just received to 'fix' an issue",
      "Claiming money was sent by mistake and asking for an OTP",
    ],
    actionsBn: [
      "কারো সাথেই OTP/PIN বলবেন না বা স্ক্রিনশট দেবেন না।",
      "ভুলে কোড দিয়ে ফেললে দ্রুত পিন পরিবর্তন করুন ও প্রতিষ্ঠানে জানান।",
    ],
    actionsEn: [
      "Never speak, forward, or screenshot your OTP/PIN.",
      "If already disclosed, contact your provider's official helpline immediately and change your PIN.",
    ],
    fictionalExampleBn:
      "কাল্পনিক উদাহরণ: 'ভুল করে আপনার নম্বরে টাকা গেছে, ফেরত দিতে আপনার ফোনে আসা কোডটি বলুন।'",
    fictionalExampleEn:
      "Fictional example: 'Money was sent to your number by mistake; read the code sent to your phone.'",
    references: ["SAJAG Editorial Safety Guidelines v1.0"],
    lastReviewedAt: "2026-12-06",
    version: "1.0.0",
  },
  {
    id: "aw-phish-003",
    slug: "inspecting-suspicious-links-lookalike-domains",
    contentType: "safety_guide",
    category: "phishing_link",
    status: "published",
    titleBn: "সন্দেহজনক লিংক ও নকল ডোমেইন চেনার উপায়",
    titleEn: "How to Inspect Unfamiliar Links & Lookalike Domains",
    summaryBn:
      "HTTPS থাকলেই কোনো লিংক নিরাপদ হয় না—ক্লিক করার আগে ডোমেইন নাম যাচাই করতে শিখুন।",
    summaryEn:
      "Why HTTPS alone does not prove legitimacy and how to spot misleading domain labels before clicking.",
    howItWorksBn: [
      "প্রতারকরা আসল ব্র্যান্ডের নামের সাথে বাড়তি শব্দ জুড়ে নকল ওয়েবসাইট তৈরি করে।",
      "শর্ট লিংক (URL shortener) ব্যবহার করে আসল ঠিকানা লুকানো হতে পারে।",
    ],
    howItWorksEn: [
      "Phishing sites often attach trusted brand names to unrelated domain names.",
      "URL shorteners hide the final destination until clicked.",
    ],
    redFlagsBn: [
      "হাইফেনযুক্ত বা অস্বাভাবিক বানানের ডোমেইন",
      "সরাসরি আইপি ঠিকানা (IP address) বা সংক্ষিপ্ত লিংক",
    ],
    redFlagsEn: [
      "Hyphenated lookalike domains or subtle misspellings",
      "Raw IP addresses or unexpected shortened URLs",
    ],
    actionsBn: [
      "ক্লিক করার আগে সজাগের লিংক চেকারে (/check/url) ঠিকানাটি পরীক্ষা করুন।",
      "লগইন বা পেমেন্টের জন্য সবসময় অফিশিয়াল অ্যাপ বা বুকমার্ক ব্যবহার করুন।",
    ],
    actionsEn: [
      "Inspect the link in SAJAG's URL Checker (/check/url) before opening.",
      "Use official apps or saved bookmarks for banking and MFS logins.",
    ],
    fictionalExampleBn:
      "কাল্পনিক উদাহরণ: https://brand-verify-login.example.com/otp",
    fictionalExampleEn:
      "Fictional example: https://brand-verify-login.example.com/otp",
    references: ["SAJAG URL Safety Documentation"],
    lastReviewedAt: "2026-12-06",
    version: "1.0.0",
  },
  {
    id: "aw-job-004",
    slug: "fake-job-upfront-fee-scams",
    contentType: "scam_category",
    category: "fake_job",
    status: "published",
    titleBn: "ভুয়া চাকরির প্রস্তাব ও অগ্রিম ফি প্রতারণা",
    titleEn: "Online Job & Upfront Recruitment Fee Scams",
    summaryBn:
      "চাকরি বা ইন্টারভিউয়ের আগে রেজিস্ট্রেশন বা প্রসেসিং ফি চাওয়া হলে কীভাবে সতর্ক হবেন।",
    summaryEn:
      "Recognise recruitment scams that demand registration, training, or appointment fees upfront.",
    howItWorksBn: [
      "সহজ পার্ট-টাইম বা নিশ্চিত চাকরির লোভ দেখানো হয়।",
      "নিয়োগপত্র বা ইন্টারভিউ নিশ্চিত করতে অগ্রিম ফি চাওয়া হয়।",
    ],
    howItWorksEn: [
      "Applicants are offered guaranteed employment or easy remote work.",
      "An upfront fee is requested for registration or processing.",
    ],
    redFlagsBn: [
      "ব্যক্তিগত নম্বরে অগ্রিম রেজিস্ট্রেশন ফি চাওয়া",
      "ইন্টারভিউ ছাড়াই তাৎক্ষণিক নিয়োগপত্রের দাবি",
    ],
    redFlagsEn: [
      "Requests to transfer registration fees to personal accounts",
      "Guaranteed job offers without proper interviews",
    ],
    actionsBn: [
      "চাকরির জন্য ব্যক্তিগত নম্বরে কোনো অগ্রিম টাকা পাঠাবেন না।",
      "প্রতিষ্ঠানের অফিশিয়াল ওয়েবসাইটে বিজ্ঞপ্তিটি যাচাই করুন।",
    ],
    actionsEn: [
      "Never pay upfront fees to personal accounts for job offers.",
      "Confirm job postings on the employer's official website.",
    ],
    fictionalExampleBn:
      "কাল্পনিক উদাহরণ: 'আপনার নিয়োগ চূড়ান্ত হয়েছে, আইডি কার্ডের জন্য ৫০০ টাকা পাঠান।'",
    fictionalExampleEn:
      "Fictional example: 'Your appointment is confirmed; send 500 BDT processing fee today.'",
    references: ["SAJAG Editorial Safety Guidelines v1.0"],
    lastReviewedAt: "2026-12-06",
    version: "1.0.0",
  },
  {
    id: "aw-explainer-005",
    slug: "how-social-engineering-urgency-works",
    contentType: "explainer",
    category: "social_engineering",
    status: "published",
    titleBn: "প্রতারণার মনস্তত্ত্ব: তাড়াহুড়ো ও ভয় দেখানোর কৌশল",
    titleEn: "How Scams Work: Urgency, Fear & Authority Pressure",
    summaryBn:
      "কেন প্রতারকরা তাড়াহুড়ো ও ভয়ের পরিবেশ তৈরি করে এবং কীভাবে শান্ত থেকে যাচাই করবেন।",
    summaryEn:
      "Why social engineers create artificial deadlines and how pausing disrupts manipulation.",
    howItWorksBn: [
      "অতিরিক্ত তাড়াহুড়ো মানুষকে যুক্তি দিয়ে ভাবার ও যাচাই করার সময় দেয় না।",
      "ব্যাংক, পুলিশ বা সরকারি সংস্থার নাম ব্যবহার করে মানসিক চাপ তৈরি করা হয়।",
    ],
    howItWorksEn: [
      "Artificial time pressure prevents recipients from pausing to verify claims.",
      "Authority claims create fear of financial loss or legal trouble.",
    ],
    redFlagsBn: [
      "'এখনই', '২৪ ঘণ্টার মধ্যে' বা 'শেষ সুযোগ' ধরনের চাপ",
      "বিষয়টি গোপন রাখার অনুরোধ",
    ],
    redFlagsEn: [
      "Deadlines like 'right now' or 'last chance'",
      "Requests to keep the communication secret",
    ],
    actionsBn: [
      "৩০ সেকেন্ড থামুন—বৈধ প্রতিষ্ঠান আপনাকে যাচাই করার সময় দেবে।",
      "নিজেরা অফিশিয়াল নম্বরে কল করে সত্যতা নিশ্চিত করুন।",
    ],
    actionsEn: [
      "Pause for 30 seconds—legitimate organisations allow independent verification.",
      "Call the organisation using an independently verified number.",
    ],
    fictionalExampleBn:
      "কাল্পনিক উদাহরণ: 'আগামী ১০ মিনিটের মধ্যে যাচাই না করলে জরিমানা হবে।'",
    fictionalExampleEn:
      "Fictional example: 'Verify within 10 minutes or face legal penalty.'",
    references: ["SAJAG Editorial Safety Guidelines v1.0"],
    lastReviewedAt: "2026-12-06",
    version: "1.0.0",
  },
  {
    id: "aw-draft-999",
    slug: "internal-unpublished-draft-guide",
    contentType: "safety_guide",
    category: "other",
    status: "draft",
    titleBn: "অপ্রকাশিত খসড়া গাইড",
    titleEn: "Unpublished Draft Guide",
    summaryBn: "পর্যালোচনাধীন খসড়া।",
    summaryEn: "Draft awaiting editorial review.",
    howItWorksBn: [],
    howItWorksEn: [],
    redFlagsBn: [],
    redFlagsEn: [],
    actionsBn: [],
    actionsEn: [],
    fictionalExampleBn: "",
    fictionalExampleEn: "",
    references: [],
    lastReviewedAt: "2026-12-06",
    version: "0.1.0",
  },
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: "gl-otp",
    term: "OTP",
    titleBn: "OTP (One-Time Password)",
    titleEn: "OTP (One-Time Password)",
    definitionBn:
      "একবার ব্যবহারযোগ্য গোপন কোড, যা লেনদেন বা লগইন অনুমোদনের জন্য ফোনে আসে।",
    definitionEn:
      "A temporary single-use code used to authorise a login or transaction.",
    exampleBn: "বৈধ কোনো কাস্টমার সাপোর্ট কখনো আপনার OTP জানতে চাইবে না।",
    exampleEn: "Legitimate support will never ask you to read back an OTP.",
  },
  {
    id: "gl-phishing",
    term: "Phishing",
    titleBn: "ফিশিং (Phishing)",
    titleEn: "Phishing",
    definitionBn:
      "বিশ্বস্ত প্রতিষ্ঠানের ছদ্মবেশে নকল লিংক বা বার্তার মাধ্যমে পিন, পাসওয়ার্ড বা তথ্য চুরির চেষ্টা।",
    definitionEn:
      "Deceptive messages or lookalike websites designed to steal credentials or money.",
    exampleBn: "ভুয়া ব্যাংক লগইন পেজের লিংক পাঠানো।",
    exampleEn: "Sending a lookalike bank login link via SMS or email.",
  },
  {
    id: "gl-smishing",
    term: "Smishing",
    titleBn: "স্মিশিং (Smishing)",
    titleEn: "Smishing",
    definitionBn: "SMS-এর মাধ্যমে প্রতারণামূলক লিংক বা অনুরোধ পাঠানো।",
    definitionEn: "Phishing carried out over SMS text messages.",
    exampleBn: "অজানা নম্বর থেকে ভুয়া পুরস্কার জেতার SMS।",
    exampleEn: "An unsolicited SMS claiming you won a prize.",
  },
  {
    id: "gl-vishing",
    term: "Vishing",
    titleBn: "ভিশিং (Vishing)",
    titleEn: "Vishing",
    definitionBn:
      "ফোন কলের মাধ্যমে নিজেকে কর্মকর্তা দাবি করে পিন বা ওটিপি আদায়ের চেষ্টা।",
    definitionEn:
      "Voice phishing where callers impersonate banks, MFS, or officials.",
    exampleBn: "কল করে কার্ড বন্ধের ভয় দেখিয়ে পিন চাওয়া।",
    exampleEn: "A caller threatening card suspension to extract your PIN.",
  },
  {
    id: "gl-social-eng",
    term: "Social Engineering",
    titleBn: "সোশ্যাল ইঞ্জিনিয়ারিং (Social Engineering)",
    titleEn: "Social Engineering",
    definitionBn:
      "ভয়, লোভ বা তাড়াহুড়ো ব্যবহার করে মানুষকে ভুল সিদ্ধান্ত নিতে প্ররোচিত করা।",
    definitionEn:
      "Psychological manipulation using urgency, fear, or rewards to trick victims.",
    exampleBn: "জরুরি অ্যাকাউন্ট বন্ধের হুমকি দিয়ে যাচাই করতে বলা।",
    exampleEn:
      "Claiming an account will be blocked immediately unless verified.",
  },
  {
    id: "gl-https",
    term: "HTTPS",
    titleBn: "HTTPS",
    titleEn: "HTTPS",
    definitionBn:
      "ব্রাউজার ও ওয়েবসাইটের মধ্যকার তথ্য এনক্রিপ্ট করার পদ্ধতি; তবে এটি ওয়েবসাইটটি বৈধ হওয়ার গ্যারান্টি নয়।",
    definitionEn:
      "Encrypts traffic in transit, though phishing sites can also use HTTPS.",
    exampleBn: "লিংকে তালা চিহ্ন থাকলেও ডোমেইন নাম যাচাই করা জরুরি।",
    exampleEn: "Always verify the domain name even when HTTPS is present.",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-what-is-sajag",
    questionBn: "সজাগ (SAJAG) কী?",
    questionEn: "What is SAJAG?",
    answerBn:
      "সজাগ হলো বাংলাদেশ-কেন্দ্রিক বাংলা-প্রধান একটি ডিজিটাল প্রতারণা যাচাই, রিপোর্টিং ও সচেতনতা প্ল্যাটফর্ম।",
    answerEn:
      "SAJAG is a Bangladesh-focused, Bangla-first scam verification, reporting, and awareness platform.",
    relatedHref: "/about",
  },
  {
    id: "faq-no-red-flags",
    questionBn:
      "'বড় কোনো সতর্কতা সংকেত পাওয়া যায়নি (No red flags found)' মানে কি এটি ১০০% নিরাপদ?",
    questionEn:
      "Does 'No red flags found' guarantee a message or link is safe?",
    answerBn:
      "না। সজাগ কখনোই 'Safe' বা শতভাগ নিরাপত্তার গ্যারান্টি দেয় না। নতুন ধরনের প্রতারণা শনাক্ত না-ও হতে পারে—তাই সবসময় নিজে যাচাই করুন।",
    answerEn:
      "No. SAJAG never guarantees safety. New or sophisticated scams may not trigger current indicators, so always verify independently.",
    relatedHref: "/check/message",
  },
  {
    id: "faq-privacy",
    questionBn: "আমি যে মেসেজ যাচাই করি তা কি সজাগ সংরক্ষণ করে?",
    questionEn: "Does SAJAG store the raw messages I check?",
    answerBn:
      "না। যাচাইয়ের সময় সংবেদনশীল পিন, ওটিপি বা এনআইডি স্বয়ংক্রিয়ভাবে বাদ দেওয়া হয় এবং মূল মেসেজ সংরক্ষণ করা হয় না।",
    answerEn:
      "No. Sensitive tokens (PIN, OTP, NID) are redacted during preprocessing and raw submitted messages are not retained.",
    relatedHref: "/privacy",
  },
  {
    id: "faq-account",
    questionBn: "মেসেজ বা লিংক যাচাই করতে কি অ্যাকাউন্ট খুলতে হয়?",
    questionEn: "Do I need an account to check a message or link?",
    answerBn:
      "না, সম্পূর্ণ বেনামে ও কোনো রেজিস্ট্রেশন ছাড়াই মেসেজ, লিংক ও রিপোর্ট করা যায়।",
    answerEn:
      "No. Public checking, reporting, and learning require no registration.",
    relatedHref: "/check/message",
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q-1",
    topic: "otp_safety",
    questionBn:
      "ফোনে একজন নিজেকে কাস্টমার সাপোর্ট দাবি করে বললেন আপনার অ্যাকাউন্ট চালু রাখতে এখনই ৬ সংখ্যার OTP দিন। আপনার কী করা উচিত?",
    questionEn:
      "Someone calling as support asks for your 6-digit OTP to keep your account active. What should you do?",
    options: [
      {
        id: "a",
        textBn: "তাড়াতাড়ি কোডটি বলে দেওয়া যাতে অ্যাকাউন্ট বন্ধ না হয়",
        textEn: "Share the code quickly so the account is not closed",
        isCorrect: false,
      },
      {
        id: "b",
        textBn: "কল কেটে দেওয়া, কোড শেয়ার না করা এবং অফিশিয়াল অ্যাপে অবস্থা দেখা",
        textEn:
          "Hang up, never share the OTP, and check status inside the official app",
        isCorrect: true,
      },
    ],
    explanationBn:
      "বৈধ কোনো প্রতিষ্ঠান কাস্টমার কেয়ারের নামে কখনো OTP চায় না। তাড়াহুড়ো ও ভয় দেখানো প্রতারণার প্রধান কৌশল।",
    explanationEn:
      "Legitimate support never asks for your OTP. Urgency and closure threats are classic social-engineering tactics.",
  },
  {
    id: "q-2",
    topic: "legitimate_vs_scam",
    isLegitimateExample: true,
    questionBn:
      "একটি বার্তায় লেখা: 'সতর্কবার্তা: আপনার পিন বা ওটিপি কখনো কারো সাথে শেয়ার করবেন না।' এটি কি সাধারণত প্রতারণার লক্ষণ?",
    questionEn:
      "A message says: 'Security tip: Never share your PIN or OTP with anyone.' Is this a scam indicator?",
    options: [
      {
        id: "a",
        textBn: "হ্যাঁ, কারণ এতে OTP শব্দটি আছে",
        textEn: "Yes, because it mentions OTP",
        isCorrect: false,
      },
      {
        id: "b",
        textBn:
          "না, এটি একটি সাধারণ সচেতনতামূলক সতর্কবার্তা, কারণ এখানে কোড চাওয়া হয়নি",
        textEn:
          "No, it is an educational warning because it does not ask you to disclose a code",
        isCorrect: true,
      },
    ],
    explanationBn:
      "শুধু OTP শব্দটি থাকলেই প্রতারণা হয় না—কোডটি শেয়ার করার অনুরোধ করা হচ্ছে কি না সেটাই আসল বিষয়।",
    explanationEn:
      "Context matters: educational security warnings tell you NOT to share codes, rather than asking you to disclose them.",
  },
  {
    id: "q-3",
    topic: "url_safety",
    questionBn:
      "একটি লিংকে https:// আছে এবং ডোমেইনটি https://bkash-verify.example.com। HTTPS থাকার কারণে কি এটি অবশ্যই অফিশিয়াল?",
    questionEn:
      "A link uses https:// on domain bkash-verify.example.com. Does HTTPS prove it is official?",
    options: [
      {
        id: "a",
        textBn:
          "না, যেকোনো ভুয়া সাইটেও HTTPS থাকতে পারে; মূল ডোমেইন নাম যাচাই করা জরুরি",
        textEn:
          "No, phishing sites can also use HTTPS; check the root domain carefully",
        isCorrect: true,
      },
      {
        id: "b",
        textBn: "হ্যাঁ, HTTPS মানেই নিরাপদ",
        textEn: "Yes, HTTPS guarantees safety",
        isCorrect: false,
      },
    ],
    explanationBn:
      "HTTPS কেবল সংযোগ এনক্রিপ্ট করে; এটি ওয়েবসাইটের মালিকানা বা বৈধতা প্রমাণ করে না।",
    explanationEn:
      "HTTPS encrypts traffic in transit but does not verify domain ownership or legitimacy.",
  },
];
