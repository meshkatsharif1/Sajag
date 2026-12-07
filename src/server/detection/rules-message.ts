import type { DetectionRule } from "./types";

const CREDENTIAL_TERMS_RE =
  /(?:otp|pin|password|passcode|পিন|ওটিপি|পাসওয়ার্ড|গোপন\s*নম্বর|ভেরিফিকেশন\s*কোড)/i;

const DISCLOSURE_VERBS_RE =
  /(?:দিন|পাঠান|শেয়ার\s*করুন|বলুন|জানান|লিখুন|সাবমিট|din|pathan|share\s*korun|bolun|janan|send|share|reply|provide|submit|enter|verify\s*with)/i;

const EDUCATIONAL_NEGATION_RE =
  /(?:never\s+share|do\s+not\s+share|don't\s+share|never\s+disclose|কখনো\s*শেয়ার\s*করবেন\s*না|শেয়ার\s*করবেন\s*না|কাউকে\s*দেবেন\s*না|কাউকে\s*দিবেন\s*না|কাউকে\s*বলবেন\s*না|kokhono\s+share\s+korben\s+na|kauke\s+diben\s+na)/i;

const MFS_BRANDS_RE = /(?:bkash|বিকাশ|nagad|নগদ|rocket|রকেট|upay|উপায়)/i;
const BANK_TERMS_RE =
  /(?:bank|ব্যাংক|atm|debit\s*card|credit\s*card|ডেবিট\s*কার্ড|ক্রেডিট\s*কার্ড|sonali|brac|dutch[\s-]?bangla|city\s*bank|islami\s*bank)/i;

const ACCOUNT_PRESSURE_RE =
  /(?:suspend|suspended|blocked|block|closed|freeze|frozen|kyc|re-?verify|verify\s+your\s+account|বন্ধ\s*হয়ে\s*যাবে|বন্ধ\s*করা\s*হবে|ব্লক|স্থগিত|ভেরিফাই|হালনাগাদ|bondho\s+hoye\s+jabe|bondho\s+kora\s+hobe|verify\s+korun)/i;

const URGENCY_DEADLINE_RE =
  /(?:এখনই|জরুরি|আজকের\s*মধ্যে|২৪\s*ঘণ্টার|আধা\s*ঘণ্টার|অবিলম্বে|ekhoni|joruri|ajker\s*moddhe|immediately|urgent|within\s+24\s*hours|right\s+now|last\s+chance)/i;

const THREAT_CONSEQUENCE_RE =
  /(?:বন্ধ|ব্লক|বাতিল|জরিমানা|মামলা|গ্রেপ্তার|bondho|block|suspend|cancel|terminated|legal\s+action|penalty|fine|arrest)/i;

const PAYMENT_FEE_RE =
  /(?:registration\s*fee|processing\s*fee|delivery\s*charge|customs\s*fee|tax\s*fee|advance\s*payment|send\s*money|cash\s*in|রেজিস্ট্রেশন\s*ফি|প্রসেসিং\s*ফি|ডেলিভারি\s*চার্জ|অগ্রিম\s*টাকা|টাকা\s*পাঠান|ফি\s*দিন|taka\s*pathan|fee\s*din)/i;

const PRIZE_CLAIM_RE =
  /(?:lottery|prize|winner|congratulations|jackpot|reward|লটারি|পুরস্কার|বিজয়ী|অভিনন্দন|বোনাস\s*জিতেছেন|জিতেছেন|jithechen|puroshkar)/i;

const JOB_OFFER_RE =
  /(?:job\s*offer|appointment\s*letter|recruitment|interview|part[\s-]?time\s*job|চাকরি|নিয়োগ|ইন্টারভিউ|পার্ট\s*টাইম|chakri|niyog)/i;

const GOV_AUTHORITY_RE =
  /(?:government|ministry|police|court|nid|tax\s*authority|nbr|বাংলাদেশ\s*সরকার|পুলিশ|আদালত|থানা|মন্ত্রণালয়|জাতীয়\s*পরিচয়পত্র|আয়কর|sorkar|thana|adalot)/i;

const INVESTMENT_PROMISE_RE =
  /(?:guaranteed\s*return|double\s*your\s*money|daily\s*profit|100%\s*profit|risk[\s-]?free\s*profit|নিশ্চিত\s*লাভ|দ্বিগুণ\s*টাকা|দৈনিক\s*আয়|ইনভেস্ট|invest\s*korle)/i;

const UNOFFICIAL_CHANNEL_RE =
  /(?:whatsapp|telegram|imo|হোয়াটসঅ্যাপ|টেলিগ্রাম|ইমো|personal\s*number|পার্সোনাল\s*নাম্বার|inbox\s*me|ইনবক্স\s*করুন)/i;

export const MESSAGE_RULES: DetectionRule[] = [
  {
    id: "MSG-CRED-001",
    name: "Context-Aware OTP/PIN/Password Disclosure Request",
    description:
      "Detects requests asking the recipient to disclose or forward an OTP, PIN, or password while excluding educational warnings.",
    category: "social_engineering",
    inputType: "message",
    languages: ["bangla", "banglish", "english", "mixed"],
    requiredFeatures: ["redactedText"],
    severity: "high",
    reliability: "high",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Educational OTP warnings mentioning 'never share OTP' must not trigger.",
    evaluate(ctx) {
      if (ctx.inputType !== "message") return null;
      const text = ctx.preprocessed.redactedText;
      if (EDUCATIONAL_NEGATION_RE.test(text)) {
        return null;
      }
      if (CREDENTIAL_TERMS_RE.test(text) && DISCLOSURE_VERBS_RE.test(text)) {
        return {
          signalId: "SIG-CRED-DISCLOSURE",
          matchedPatternCategory: "credential_disclosure_request",
          nonSensitiveContext:
            "Credential term (OTP/PIN/password) co-occurs with a sharing or submission request.",
          dedupKey: "SIG-CRED-DISCLOSURE",
          explanationBn:
            "বার্তাটিতে ওটিপি (OTP), পিন বা পাসওয়ার্ড দেওয়ার বা শেয়ার করার অনুরোধ রয়েছে।",
          explanationEn:
            "The message asks the recipient to share, send, or enter a verification code (OTP), PIN, or password.",
          whyItMattersBn:
            "ওটিপি বা পিন শেয়ার করলে অন্য কেউ আপনার অ্যাকাউন্টে প্রবেশ বা লেনদেন করতে পারে।",
          whyItMattersEn:
            "Sharing an OTP or PIN can allow another person to access your account or authorise transactions.",
          limitationBn:
            "কোনো বার্তায় OTP শব্দটি থাকা মানেই সেটি প্রতারণা নয়; তবে কোড চাওয়ার অনুরোধ উচ্চ ঝুঁকিপূর্ণ লক্ষণ।",
          limitationEn:
            "Mentioning OTP alone does not prove fraud, though requesting disclosure is a strong warning sign.",
        };
      }
      return null;
    },
  },
  {
    id: "MSG-IMP-MFS-001",
    name: "MFS Brand Combined with Account Pressure",
    description:
      "Detects bKash, Nagad, Rocket, or Upay mentions paired with suspension warnings or verification demands.",
    category: "mfs_impersonation",
    inputType: "message",
    languages: ["bangla", "banglish", "english", "mixed"],
    requiredFeatures: ["redactedText"],
    severity: "high",
    reliability: "high",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Legitimate MFS transaction receipts without suspension/verification pressure should not trigger.",
    evaluate(ctx) {
      if (ctx.inputType !== "message") return null;
      const text = ctx.preprocessed.redactedText;
      if (EDUCATIONAL_NEGATION_RE.test(text)) return null;
      if (MFS_BRANDS_RE.test(text) && ACCOUNT_PRESSURE_RE.test(text)) {
        return {
          signalId: "SIG-IMP-MFS",
          matchedPatternCategory: "mfs_account_pressure",
          nonSensitiveContext:
            "MFS brand reference co-occurs with account suspension or verification language.",
          dedupKey: "SIG-IMP-MFS",
          explanationBn:
            "বার্তাটিতে মোবাইল ফিন্যান্সিয়াল সার্ভিস (যেমন বিকাশ/নগদ/রকেট) উল্লেখ করে অ্যাকাউন্ট বন্ধ বা ভেরিফাই করার চাপ দেওয়া হয়েছে।",
          explanationEn:
            "The message references a mobile financial service alongside an account suspension or verification claim.",
          whyItMattersBn:
            "প্রতারকরা প্রায়ই ভুয়া অ্যাকাউন্ট বন্ধের ভয় দেখিয়ে জরুরি ভেরিফিকেশনের নামে তথ্য বা টাকা চায়।",
          whyItMattersEn:
            "Impersonators frequently claim an MFS account will be suspended to pressure recipients into verifying or sharing secrets.",
          limitationBn:
            "ব্র্যান্ডের নাম উল্লেখ থাকা মানেই ছদ্মবেশ ধারণ প্রমাণিত নয়; প্রেরকের অফিশিয়াল চ্যানেল যাচাই করা জরুরি।",
          limitationEn:
            "A brand mention alone does not prove impersonation; always verify through official app or helpline channels.",
        };
      }
      return null;
    },
  },
  {
    id: "MSG-IMP-BANK-001",
    name: "Bank or Card Reference with Suspension/KYC Pressure",
    description:
      "Detects bank or card references paired with suspension or urgent KYC verification demands.",
    category: "bank_impersonation",
    inputType: "message",
    languages: ["bangla", "banglish", "english", "mixed"],
    requiredFeatures: ["redactedText"],
    severity: "high",
    reliability: "moderate",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Genuine bank KYC reminders may match if they mention suspension; severity does not imply verdict.",
    evaluate(ctx) {
      if (ctx.inputType !== "message") return null;
      const text = ctx.preprocessed.redactedText;
      if (EDUCATIONAL_NEGATION_RE.test(text)) return null;
      if (BANK_TERMS_RE.test(text) && ACCOUNT_PRESSURE_RE.test(text)) {
        return {
          signalId: "SIG-IMP-BANK",
          matchedPatternCategory: "bank_account_pressure",
          nonSensitiveContext:
            "Banking or card terminology co-occurs with suspension or KYC verification pressure.",
          dedupKey: "SIG-IMP-BANK",
          explanationBn:
            "বার্তাটিতে ব্যাংক বা কার্ডের কথা বলে অ্যাকাউন্ট স্থগিত বা দ্রুত ভেরিফিকেশনের দাবি করা হয়েছে।",
          explanationEn:
            "The message references a bank or payment card alongside an account suspension or KYC verification claim.",
          whyItMattersBn:
            "ভুয়া ব্যাংক বার্তায় প্রায়ই কার্ড বা অ্যাকাউন্ট বন্ধ হওয়ার ভয় দেখিয়ে ব্যক্তিগত তথ্য চাওয়া হয়।",
          whyItMattersEn:
            "Fake banking alerts often threaten card or account suspension to harvest credentials or trick users into calling fake numbers.",
          limitationBn:
            "বৈধ ব্যাংকও কখনো কখনো KYC হালনাগাদের নোটিশ দিতে পারে; সরাসরি ব্যাংকের অফিশিয়াল নম্বরে যোগাযোগ করুন।",
          limitationEn:
            "Legitimate banks may send KYC reminders; confirm directly via your bank's official app or branch.",
        };
      }
      return null;
    },
  },
  {
    id: "MSG-SOC-URG-001",
    name: "Coercive Urgency Paired with Threat",
    description:
      "Detects artificial time pressure combined with threats of closure, blocking, or penalties.",
    category: "social_engineering",
    inputType: "message",
    languages: ["bangla", "banglish", "english", "mixed"],
    requiredFeatures: ["redactedText"],
    severity: "moderate",
    reliability: "moderate",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Ordinary urgent reminders without threats are excluded by requiring both deadline and consequence.",
    evaluate(ctx) {
      if (ctx.inputType !== "message") return null;
      const text = ctx.preprocessed.redactedText;
      if (URGENCY_DEADLINE_RE.test(text) && THREAT_CONSEQUENCE_RE.test(text)) {
        return {
          signalId: "SIG-SOC-URGENCY",
          matchedPatternCategory: "coercive_urgency_threat",
          nonSensitiveContext:
            "Immediate deadline language paired with account closure or penalty threat.",
          dedupKey: "SIG-SOC-URGENCY",
          explanationBn:
            "বার্তাটিতে তাৎক্ষণিক সময়ের চাপ দিয়ে অ্যাকাউন্ট বন্ধ বা ক্ষতির হুমকি দেওয়া হয়েছে।",
          explanationEn:
            "The message combines an urgent deadline with a threat of account closure, blocking, or legal penalty.",
          whyItMattersBn:
            "অতিরিক্ত তাড়াহুড়ো ও ভয় দেখিয়ে প্রতারকরা মানুষকে যাচাই করার সুযোগ না দিয়ে সিদ্ধান্ত নিতে বাধ্য করে।",
          whyItMattersEn:
            "Artificial urgency and fear are common social-engineering tactics used to prevent recipients from verifying claims.",
          limitationBn:
            "জরুরি ভাষা একা প্রতারণার প্রমাণ নয়; এটি সহায়ক সতর্কতা সংকেত হিসেবে বিবেচিত হয়।",
          limitationEn:
            "Urgency alone is supporting evidence, not conclusive proof of fraud.",
        };
      }
      return null;
    },
  },
  {
    id: "MSG-PAY-FEE-001",
    name: "Advance Fee or Upfront Payment Demand",
    description:
      "Detects requests for upfront registration, processing, delivery, or tax fees.",
    category: "delivery_marketplace",
    inputType: "message",
    languages: ["bangla", "banglish", "english", "mixed"],
    requiredFeatures: ["redactedText"],
    severity: "high",
    reliability: "moderate",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Legitimate e-commerce cash-on-delivery notifications rarely ask for upfront fees via personal transfer.",
    evaluate(ctx) {
      if (ctx.inputType !== "message") return null;
      const text = ctx.preprocessed.redactedText;
      if (PAYMENT_FEE_RE.test(text)) {
        return {
          signalId: "SIG-PAY-ADVANCE-FEE",
          matchedPatternCategory: "advance_fee_demand",
          nonSensitiveContext:
            "Detected upfront processing, registration, or delivery-fee payment language.",
          dedupKey: "SIG-PAY-ADVANCE-FEE",
          explanationBn:
            "বার্তাটিতে অগ্রিম ফি, ডেলিভারি চার্জ বা প্রসেসিং ফি পরিশোধের কথা বলা হয়েছে।",
          explanationEn:
            "The message asks for an upfront registration, processing, delivery, or advance fee.",
          whyItMattersBn:
            "অগ্রিম টাকা পাঠানোর পর প্রতারকরা সাধারণত যোগাযোগ বন্ধ করে দেয়।",
          whyItMattersEn:
            "Advance-fee requests are a primary mechanism in parcel, job, and reward scams.",
          limitationBn:
            "বৈধ ডেলিভারি বা নিবন্ধন ফি থাকতে পারে; অচেনা প্রাপককে অগ্রিম টাকা পাঠানোর আগে যাচাই করুন।",
          limitationEn:
            "Some legitimate services charge fees; verify the recipient before sending any advance payment.",
        };
      }
      return null;
    },
  },
  {
    id: "MSG-PRIZE-001",
    name: "Unexpected Prize or Lottery Claim",
    description: "Detects lottery, jackpot, or bonus winner claims.",
    category: "prize_reward",
    inputType: "message",
    languages: ["bangla", "banglish", "english", "mixed"],
    requiredFeatures: ["redactedText"],
    severity: "moderate",
    reliability: "moderate",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Legitimate promotional giveaways may use winner/bonus terms.",
    evaluate(ctx) {
      if (ctx.inputType !== "message") return null;
      const text = ctx.preprocessed.redactedText;
      if (PRIZE_CLAIM_RE.test(text)) {
        return {
          signalId: "SIG-PRIZE-LOTTERY",
          matchedPatternCategory: "unexpected_prize_claim",
          nonSensitiveContext:
            "Detected lottery, reward, or prize-winner claim.",
          dedupKey: "SIG-PRIZE-LOTTERY",
          explanationBn:
            "বার্তাটিতে অপ্রত্যাশিত পুরস্কার, লটারি বা বোনাস জেতার দাবি করা হয়েছে।",
          explanationEn:
            "The message claims the recipient has won a prize, lottery, or unexpected reward.",
          whyItMattersBn:
            "ভুয়া পুরস্কার জেতার প্রলোভন দেখিয়ে ফি বা ব্যক্তিগত তথ্য আদায় করা হয়।",
          whyItMattersEn:
            "Fake prize notifications are commonly used to extract advance fees or personal credentials.",
          limitationBn:
            "বৈধ প্রচারণামূলক অফারও হতে পারে; কোনো প্রতিযোগিতায় অংশ না নিয়ে থাকলে সতর্ক থাকুন।",
          limitationEn:
            "Legitimate promotions exist; be cautious if you never entered a contest.",
        };
      }
      return null;
    },
  },
  {
    id: "MSG-JOB-001",
    name: "Recruitment Offer Paired with Payment Request",
    description:
      "Detects job or appointment offers co-occurring with fee/payment language.",
    category: "job_recruitment",
    inputType: "message",
    languages: ["bangla", "banglish", "english", "mixed"],
    requiredFeatures: ["redactedText"],
    severity: "moderate",
    reliability: "moderate",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Legitimate job announcements without fee demands do not trigger.",
    evaluate(ctx) {
      if (ctx.inputType !== "message") return null;
      const text = ctx.preprocessed.redactedText;
      if (JOB_OFFER_RE.test(text) && PAYMENT_FEE_RE.test(text)) {
        return {
          signalId: "SIG-JOB-FEE",
          matchedPatternCategory: "job_upfront_fee",
          nonSensitiveContext:
            "Job or recruitment offer co-occurs with registration or processing fee request.",
          dedupKey: "SIG-JOB-FEE",
          explanationBn:
            "বার্তাটিতে চাকরির প্রস্তাবের সাথে অগ্রিম রেজিস্ট্রেশন বা প্রসেসিং ফি চাওয়া হয়েছে।",
          explanationEn:
            "The message pairs a job or recruitment offer with an upfront fee or payment request.",
          whyItMattersBn:
            "বিশ্বস্ত নিয়োগদাতারা সাধারণত চাকরির আগে আবেদনকারীর কাছ থেকে টাকা চান না।",
          whyItMattersEn:
            "Legitimate employers rarely require upfront fees from applicants for interviews or appointments.",
          limitationBn:
            "সরকারি/পরীক্ষার নির্ধারিত ফি ব্যতীত ব্যক্তিগত নম্বরে টাকা পাঠানো ঝুঁকিপূর্ণ।",
          limitationEn:
            "Distinguish official exam fees paid through verified portals from personal transfer demands.",
        };
      }
      return null;
    },
  },
  {
    id: "MSG-GOV-001",
    name: "Government or Authority Penalty/Verification Claim",
    description:
      "Detects official/government/police/NID references paired with fines, threats, or urgent verification.",
    category: "government_impersonation",
    inputType: "message",
    languages: ["bangla", "banglish", "english", "mixed"],
    requiredFeatures: ["redactedText"],
    severity: "high",
    reliability: "moderate",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Public awareness campaigns mentioning police/NID without threats are excluded.",
    evaluate(ctx) {
      if (ctx.inputType !== "message") return null;
      const text = ctx.preprocessed.redactedText;
      if (
        GOV_AUTHORITY_RE.test(text) &&
        (THREAT_CONSEQUENCE_RE.test(text) || PAYMENT_FEE_RE.test(text))
      ) {
        return {
          signalId: "SIG-IMP-GOV",
          matchedPatternCategory: "government_penalty_claim",
          nonSensitiveContext:
            "Government or law-enforcement terminology paired with penalty, threat, or fee demand.",
          dedupKey: "SIG-IMP-GOV",
          explanationBn:
            "বার্তাটিতে সরকারি সংস্থা বা আইনশৃঙ্খলা বাহিনীর নাম ব্যবহার করে জরিমানা, মামলা বা জরুরি অর্থের দাবি করা হয়েছে।",
          explanationEn:
            "The message references a government or law-enforcement authority alongside a penalty, threat, or payment demand.",
          whyItMattersBn:
            "সরকারি সংস্থার ছদ্মবেশে ভয় দেখিয়ে দ্রুত টাকা বা সংবেদনশীল তথ্য হাতিয়ে নেওয়ার চেষ্টা হতে পারে।",
          whyItMattersEn:
            "Impersonating officials creates fear and authority pressure to coerce immediate compliance.",
          limitationBn:
            "অফিশিয়াল সরকারি পোর্টাল বা সরাসরি দপ্তরের মাধ্যমে যেকোনো নোটিশ যাচাই করুন।",
          limitationEn:
            "Always verify official notices directly through verified government portals or offices.",
        };
      }
      return null;
    },
  },
  {
    id: "MSG-INV-001",
    name: "Guaranteed Return or Unrealistic Profit Claim",
    description:
      "Detects investment pitches promising guaranteed or doubled returns.",
    category: "investment_financial",
    inputType: "message",
    languages: ["bangla", "banglish", "english", "mixed"],
    requiredFeatures: ["redactedText"],
    severity: "moderate",
    reliability: "moderate",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Financial education articles discussing scams could match if they quote guaranteed-return slogans.",
    evaluate(ctx) {
      if (ctx.inputType !== "message") return null;
      const text = ctx.preprocessed.redactedText;
      if (INVESTMENT_PROMISE_RE.test(text)) {
        return {
          signalId: "SIG-INV-GUARANTEED",
          matchedPatternCategory: "guaranteed_profit_pitch",
          nonSensitiveContext:
            "Detected guaranteed return or unrealistic profit language.",
          dedupKey: "SIG-INV-GUARANTEED",
          explanationBn:
            "বার্তাটিতে নিশ্চিত লাভ বা অল্প সময়ে টাকা দ্বিগুণ হওয়ার মতো অবাস্তব প্রতিশ্রুতি রয়েছে।",
          explanationEn:
            "The message promises guaranteed returns, daily profits, or doubled money.",
          whyItMattersBn:
            "অবাস্তব ও নিশ্চিত মুনাফার প্রতিশ্রুতি সাধারণত প্রতারণামূলক বিনিয়োগ প্রকল্পের লক্ষণ।",
          whyItMattersEn:
            "Guaranteed high-return promises are a hallmark of fraudulent investment schemes.",
          limitationBn:
            "যেকোনো বিনিয়োগের আগে অনুমোদিত নিয়ন্ত্রক সংস্থার নিবন্ধন যাচাই করা প্রয়োজন।",
          limitationEn:
            "Verify regulatory registration before committing funds to any investment offer.",
        };
      }
      return null;
    },
  },
  {
    id: "MSG-SUP-OFFCHANNEL-001",
    name: "Financial/Support Claim Moving to Unofficial Channel",
    description:
      "Detects messages claiming MFS or bank support that direct users to personal WhatsApp/Telegram/Imo numbers.",
    category: "social_engineering",
    inputType: "message",
    languages: ["bangla", "banglish", "english", "mixed"],
    requiredFeatures: ["redactedText"],
    severity: "moderate",
    reliability: "high",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-07",
    falsePositiveConsiderations:
      "Legitimate support notifications do not ask customers to contact personal messaging accounts.",
    evaluate(ctx) {
      if (ctx.inputType !== "message") return null;
      const text = ctx.preprocessed.redactedText;
      if (
        (MFS_BRANDS_RE.test(text) || BANK_TERMS_RE.test(text)) &&
        UNOFFICIAL_CHANNEL_RE.test(text)
      ) {
        return {
          signalId: "SIG-OFFCHANNEL-SUPPORT",
          matchedPatternCategory: "unofficial_channel_redirect",
          nonSensitiveContext:
            "Financial/MFS claim directs recipient to an unofficial messaging channel.",
          dedupKey: "SIG-OFFCHANNEL-SUPPORT",
          explanationBn:
            "বার্তাটিতে আর্থিক বা এমএফএস সেবার নামে ব্যক্তিগত হোয়াটসঅ্যাপ, টেলিগ্রাম বা ইমোতে যোগাযোগ করতে বলা হয়েছে।",
          explanationEn:
            "The message references a financial or MFS service and directs you to an unofficial messaging channel (WhatsApp/Telegram/Imo).",
          whyItMattersBn:
            "প্রকৃত ব্যাংক বা এমএফএস প্রতিষ্ঠান ব্যক্তিগত মেসেজিং অ্যাপে গোপন তথ্য বা সমাধান দেয় না।",
          whyItMattersEn:
            "Official banks and MFS providers do not conduct account verification via personal messaging apps.",
          limitationBn:
            "কোনো এজেন্ট বা পরিচিত ব্যক্তি নিজে থেকে যোগাযোগ করলে অফিসিয়াল অ্যাপ বা হেল্পলাইনে যাচাই করুন।",
          limitationEn:
            "Verify directly through official in-app support or published helplines before responding.",
        };
      }
      return null;
    },
  },
  {
    id: "MSG-IMP-LEGACY-001",
    name: "Deprecated Broad Keyword Rule (Inactive / Unreviewed)",
    description:
      "Inactive placeholder rule demonstrating governance isolation for unreviewed rules.",
    category: "social_engineering",
    inputType: "message",
    languages: ["any"],
    requiredFeatures: ["redactedText"],
    severity: "low",
    reliability: "low",
    version: "0.9.0",
    active: false,
    reviewed: false,
    activatedAt: null,
    falsePositiveConsiderations: "Disabled due to high false-positive rate.",
    evaluate() {
      return null;
    },
  },
];
