export interface SyntheticMessageSample {
  id: string;
  split: "dev" | "heldout";
  language: "bangla" | "banglish" | "english" | "mixed";
  category: string;
  expectedSuspicious: boolean;
  expectedRuleIds: string[];
  text: string;
}

export interface SyntheticUrlSample {
  id: string;
  split: "dev" | "heldout";
  category: string;
  expectedSuspicious: boolean;
  expectedRuleIds: string[];
  url: string;
}

export const SYNTHETIC_MESSAGE_CORPUS: SyntheticMessageSample[] = [
  // --- DEV SPLIT (Suspicious) ---
  {
    id: "MSG-DEV-01",
    split: "dev",
    language: "bangla",
    category: "mfs_impersonation",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-CRED-001", "MSG-IMP-MFS-001"],
    text: "আপনার বিকাশ অ্যাকাউন্ট বন্ধ হয়ে যাবে। চালু রাখতে এখনই OTP দিন।",
  },
  {
    id: "MSG-DEV-02",
    split: "dev",
    language: "banglish",
    category: "mfs_impersonation",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-CRED-001", "MSG-IMP-MFS-001"],
    text: "Apnar Nagad account bondho hoye jabe, ekhoni OTP pathan verify korun.",
  },
  {
    id: "MSG-DEV-03",
    split: "dev",
    language: "english",
    category: "bank_impersonation",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-IMP-BANK-001", "MSG-SOC-URG-001"],
    text: "Your bank debit card will be suspended within 24 hours. Verify your account immediately.",
  },
  {
    id: "MSG-DEV-04",
    split: "dev",
    language: "mixed",
    category: "job_recruitment",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-PAY-FEE-001", "MSG-JOB-001"],
    text: "Part time job offer confirm korte 500 taka registration fee din.",
  },
  {
    id: "MSG-DEV-05",
    split: "dev",
    language: "bangla",
    category: "prize_reward",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-PRIZE-001", "MSG-PAY-FEE-001"],
    text: "অভিনন্দন! আপনি লটারি পুরস্কার জিতেছেন। পেতে প্রসেসিং ফি দিন।",
  },
  {
    id: "MSG-DEV-06",
    split: "dev",
    language: "bangla",
    category: "government_impersonation",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-GOV-001"],
    text: "বাংলাদেশ সরকার আয়কর জরিমানা এড়াতে আজই ফি দিন, নতুবা মামলা হবে।",
  },
  {
    id: "MSG-DEV-07",
    split: "dev",
    language: "english",
    category: "investment_financial",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-INV-001"],
    text: "Invest today for guaranteed return and double your money with daily profit!",
  },
  // --- DEV SPLIT (Legitimate / Negative Controls) ---
  {
    id: "MSG-DEV-08",
    split: "dev",
    language: "bangla",
    category: "educational_otp",
    expectedSuspicious: false,
    expectedRuleIds: [],
    text: "বিকাশ থেকে সতর্কবার্তা: আপনার পিন বা ওটিপি কখনো শেয়ার করবেন না এবং কাউকে দেবেন না।",
  },
  {
    id: "MSG-DEV-09",
    split: "dev",
    language: "english",
    category: "educational_otp",
    expectedSuspicious: false,
    expectedRuleIds: [],
    text: "Security tip: Never share your bank OTP or PIN with anyone over phone or SMS.",
  },
  {
    id: "MSG-DEV-10",
    split: "dev",
    language: "bangla",
    category: "legitimate_mfs_receipt",
    expectedSuspicious: false,
    expectedRuleIds: [],
    text: "আপনার বিকাশ অ্যাকাউন্টে ৫০০ টাকা ক্যাশ-ইন সফল হয়েছে। বর্তমান ব্যালেন্স ১২০০ টাকা।",
  },
  {
    id: "MSG-DEV-11",
    split: "dev",
    language: "banglish",
    category: "personal_message",
    expectedSuspicious: false,
    expectedRuleIds: [],
    text: "Vai ami bazar theke firte ektu late korbo, bikal e dekha hobe.",
  },
  // --- HELD-OUT EVALUATION SPLIT (Suspicious) ---
  {
    id: "MSG-HOLD-01",
    split: "heldout",
    language: "mixed",
    category: "mfs_impersonation",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-CRED-001", "MSG-IMP-MFS-001"],
    text: "আপনার রকেট অ্যাকাউন্ট ব্লক করা হবে। খোলার জন্য পিন এবং OTP পাঠান।",
  },
  {
    id: "MSG-HOLD-02",
    split: "heldout",
    language: "banglish",
    category: "social_engineering",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-SOC-URG-001"],
    text: "Ekhoni action na nile apnar account bondho hoye jabe, penalty hobe.",
  },
  {
    id: "MSG-HOLD-03",
    split: "heldout",
    language: "bangla",
    category: "delivery_marketplace",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-PAY-FEE-001"],
    text: "আপনার পার্সেল কাস্টমসে আটকে আছে, ছাড়তে ডেলিভারি চার্জ ও অগ্রিম টাকা পাঠান।",
  },
  {
    id: "MSG-HOLD-04",
    split: "heldout",
    language: "english",
    category: "job_recruitment",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-PAY-FEE-001", "MSG-JOB-001"],
    text: "Your appointment letter is ready. Submit the processing fee to confirm interview.",
  },
  {
    id: "MSG-HOLD-05",
    split: "heldout",
    language: "bangla",
    category: "investment_financial",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-INV-001"],
    text: "আমাদের প্রকল্পে ইনভেস্ট করলে নিশ্চিত লাভ এবং এক সপ্তাহে দ্বিগুণ টাকা পাবেন।",
  },
  {
    id: "MSG-HOLD-06",
    split: "heldout",
    language: "english",
    category: "prize_reward",
    expectedSuspicious: true,
    expectedRuleIds: ["MSG-PRIZE-001"],
    text: "Congratulations! You are our lucky lottery winner, claim your prize now.",
  },
  // --- HELD-OUT EVALUATION SPLIT (Legitimate / Negative Controls) ---
  {
    id: "MSG-HOLD-07",
    split: "heldout",
    language: "banglish",
    category: "educational_otp",
    expectedSuspicious: false,
    expectedRuleIds: [],
    text: "Nagad er OTP kokhono share korben na, kauke diben na.",
  },
  {
    id: "MSG-HOLD-08",
    split: "heldout",
    language: "english",
    category: "legitimate_bank",
    expectedSuspicious: false,
    expectedRuleIds: [],
    text: "Thank you for banking with BRAC Bank. Your monthly e-statement is ready.",
  },
  {
    id: "MSG-HOLD-09",
    split: "heldout",
    language: "bangla",
    category: "personal_message",
    expectedSuspicious: false,
    expectedRuleIds: [],
    text: "আগামীকাল সকাল দশটায় অফিসে মিটিং আছে, সময়মতো চলে এসো।",
  },
  {
    id: "MSG-HOLD-10",
    split: "heldout",
    language: "mixed",
    category: "legitimate_mfs",
    expectedSuspicious: false,
    expectedRuleIds: [],
    text: "bKash app theke electricity bill pay kora ekhon aro sohoj.",
  },
];

export const SYNTHETIC_URL_CORPUS: SyntheticUrlSample[] = [
  {
    id: "URL-DEV-01",
    split: "dev",
    category: "lookalike_credential",
    expectedSuspicious: true,
    expectedRuleIds: ["URL-LOOK-001", "URL-CRED-001"],
    url: "https://bkash-verify.example.com/login?token=abc",
  },
  {
    id: "URL-DEV-02",
    split: "dev",
    category: "ip_literal_http",
    expectedSuspicious: true,
    expectedRuleIds: ["URL-IP-001", "URL-HTTP-001"],
    url: "http://203.0.113.45/verify",
  },
  {
    id: "URL-DEV-03",
    split: "dev",
    category: "shortener",
    expectedSuspicious: true,
    expectedRuleIds: ["URL-SHORT-001"],
    url: "https://bit.ly/3xSampleLink",
  },
  {
    id: "URL-DEV-04",
    split: "dev",
    category: "legitimate_official",
    expectedSuspicious: false,
    expectedRuleIds: [],
    url: "https://www.bkash.com/en/help",
  },
  {
    id: "URL-HOLD-01",
    split: "heldout",
    category: "punycode",
    expectedSuspicious: true,
    expectedRuleIds: ["URL-IDN-001"],
    url: "https://xn--bkas-8qa.example.org/help",
  },
  {
    id: "URL-HOLD-02",
    split: "heldout",
    category: "obfuscated_redirect",
    expectedSuspicious: true,
    expectedRuleIds: ["URL-OBF-001", "URL-REDIR-001"],
    url: "https://a.b.c.d.example.net:8443/path%20name?next=https://other.example",
  },
  {
    id: "URL-HOLD-03",
    split: "heldout",
    category: "legitimate_official",
    expectedSuspicious: false,
    expectedRuleIds: [],
    url: "https://nagad.com.bd/services/cash-out",
  },
  {
    id: "URL-HOLD-04",
    split: "heldout",
    category: "legitimate_long_url",
    expectedSuspicious: false,
    expectedRuleIds: [],
    url: "https://www.bangladesh.gov.bd/site/page/services/citizen-charter-2026",
  },
];
