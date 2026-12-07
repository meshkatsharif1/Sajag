export const REPORT_TAXONOMY_VERSION = "report-tax-1.0.0";

export const REPORT_CATEGORIES = [
  {
    id: "phishing_links",
    bn: "ভুয়া ওয়েবসাইট / ফিশিং লিংক",
    en: "Phishing and suspicious links",
  },
  {
    id: "otp_pin_theft",
    bn: "OTP বা PIN চুরির চেষ্টা",
    en: "OTP, PIN, and credential theft attempts",
  },
  {
    id: "mfs_impersonation",
    bn: "বিকাশ/নগদ/রকেট/উপায় ছদ্মবেশ",
    en: "Mobile Financial Services impersonation",
  },
  {
    id: "bank_impersonation",
    bn: "ব্যাংক বা কার্ড ছদ্মবেশ",
    en: "Bank impersonation",
  },
  {
    id: "government_impersonation",
    bn: "সরকারি সেবা বা সংস্থা ছদ্মবেশ",
    en: "Government or public-service impersonation",
  },
  {
    id: "fake_job",
    bn: "ভুয়া চাকরি ও নিয়োগ প্রতারণা",
    en: "Fake job and recruitment offers",
  },
  {
    id: "lottery_prize",
    bn: "ভুয়া পুরস্কার, লটারি বা বোনাস",
    en: "Fake prizes, lotteries, and rewards",
  },
  {
    id: "investment_scam",
    bn: "অবাস্তব বিনিয়োগ ও মুনাফা প্রতারণা",
    en: "Investment and financial scams",
  },
  {
    id: "marketplace_shopping",
    bn: "অনলাইন শপিং ও মার্কেটপ্লেস প্রতারণা",
    en: "Marketplace and online-shopping scams",
  },
  {
    id: "delivery_courier",
    bn: "ডেলিভারি ও কুরিয়ার চার্জ প্রতারণা",
    en: "Delivery and courier scams",
  },
  {
    id: "advance_payment",
    bn: "অগ্রিম টাকা পাঠানোর অনুরোধ",
    en: "Advance-payment requests",
  },
  {
    id: "fake_customer_support",
    bn: "ভুয়া কাস্টমার সাপোর্ট যোগাযোগ",
    en: "Fake customer-support activity",
  },
  {
    id: "suspicious_calls",
    bn: "সন্দেহজনক ফোন কল",
    en: "Suspicious phone calls",
  },
  {
    id: "other",
    bn: "অন্যান্য সন্দেহজনক কার্যক্রম",
    en: "Other suspicious activity",
  },
] as const;

export type ReportCategoryId = (typeof REPORT_CATEGORIES)[number]["id"];

export const REPORT_CHANNELS = [
  { id: "sms", bn: "SMS", en: "SMS" },
  { id: "whatsapp", bn: "WhatsApp", en: "WhatsApp" },
  { id: "facebook", bn: "Facebook / Messenger", en: "Facebook / Messenger" },
  { id: "phone_call", bn: "ফোন কল", en: "Phone Call" },
  { id: "email", bn: "ইমেইল", en: "Email" },
  { id: "website", bn: "ওয়েবসাইট", en: "Website" },
  { id: "other", bn: "অন্যান্য", en: "Other" },
] as const;

export type ReportChannelId = (typeof REPORT_CHANNELS)[number]["id"];

export const CLAIMED_ORGANISATIONS = [
  { id: "none", bn: "কোনোটিই নয় / প্রযোজ্য নয়", en: "None / Not applicable" },
  {
    id: "bkash",
    bn: "বিকাশ (bKash - ছদ্মবেশ হতে পারে)",
    en: "bKash (alleged impersonation)",
  },
  {
    id: "nagad",
    bn: "নগদ (Nagad - ছদ্মবেশ হতে পারে)",
    en: "Nagad (alleged impersonation)",
  },
  {
    id: "rocket",
    bn: "রকেট (Rocket - ছদ্মবেশ হতে পারে)",
    en: "Rocket (alleged impersonation)",
  },
  {
    id: "upay",
    bn: "উপায় (Upay - ছদ্মবেশ হতে পারে)",
    en: "Upay (alleged impersonation)",
  },
  { id: "bank", bn: "ব্যাংক", en: "Bank" },
  {
    id: "mobile_operator",
    bn: "মোবাইল অপারেটর",
    en: "Mobile network operator",
  },
  { id: "government_service", bn: "সরকারি সেবা", en: "Government service" },
  {
    id: "marketplace",
    bn: "ই-কমার্স / মার্কেটপ্লেস",
    en: "E-commerce / Marketplace",
  },
  { id: "other", bn: "অন্যান্য প্রতিষ্ঠান", en: "Other organisation" },
] as const;

export type ClaimedOrganisationId =
  (typeof CLAIMED_ORGANISATIONS)[number]["id"];
