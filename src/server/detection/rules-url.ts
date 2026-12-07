import type { DetectionRule } from "./types";

const OFFICIAL_BRAND_DOMAINS: Array<{
  brand: string;
  officialRoots: string[];
}> = [
  { brand: "bkash", officialRoots: ["bkash.com"] },
  { brand: "nagad", officialRoots: ["nagad.com.bd"] },
  { brand: "rocket", officialRoots: ["dutchbanglabank.com"] },
  { brand: "dutchbangla", officialRoots: ["dutchbanglabank.com"] },
  { brand: "bracbank", officialRoots: ["bracbank.com"] },
  { brand: "sonalibank", officialRoots: ["sonalibank.com.bd"] },
  { brand: "citybank", officialRoots: ["thecitybank.com"] },
];

const CREDENTIAL_PATH_RE =
  /(?:login|signin|verify|otp|pin|password|kyc|update-account)/i;

function isOfficialDomain(hostname: string, officialRoots: string[]): boolean {
  return officialRoots.some(
    (root) => hostname === root || hostname.endsWith(`.${root}`),
  );
}

function hasExactBrandLabel(hostname: string, brand: string): boolean {
  const tokens = hostname.toLowerCase().split(/[.-]/).filter(Boolean);
  return tokens.includes(brand);
}

export const URL_RULES: DetectionRule[] = [
  {
    id: "URL-IP-001",
    name: "IP-Address Literal Hostname",
    description:
      "Flags URLs using raw IPv4 or IPv6 addresses instead of domain names.",
    category: "phishing_url",
    inputType: "url",
    languages: ["any"],
    requiredFeatures: ["isIpAddressHost"],
    severity: "high",
    reliability: "high",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Public services rarely address consumer login pages by raw IP.",
    evaluate(ctx) {
      if (ctx.inputType !== "url") return null;
      if (!ctx.preprocessed.features.isIpAddressHost) return null;
      return {
        signalId: "SIG-URL-IP-HOST",
        matchedPatternCategory: "ip_literal_host",
        nonSensitiveContext:
          "Hostname is a raw IP literal rather than a domain name.",
        dedupKey: "SIG-URL-IP-HOST",
        explanationBn:
          "লিংকটিতে ডোমেইন নামের পরিবর্তে সরাসরি আইপি (IP) ঠিকানা ব্যবহার করা হয়েছে।",
        explanationEn:
          "The URL uses a raw IP address instead of a registered domain name.",
        whyItMattersBn:
          "বৈধ ব্যাংক বা সেবা প্রতিষ্ঠান সাধারণত গ্রাহকদের জন্য সরাসরি আইপি-ভিত্তিক লিংক ব্যবহার করে না।",
        whyItMattersEn:
          "Legitimate banks and public services rarely serve user-facing login or payment pages on raw IP addresses.",
        limitationBn:
          "কারিগরি বা ডেভেলপমেন্ট সার্ভারও আইপি ব্যবহার করতে পারে; তবে অজানা লিংকে এটি সতর্কতার সংকেত।",
        limitationEn:
          "Technical endpoints can use IP addresses, but caution is warranted for unsolicited links.",
      };
    },
  },
  {
    id: "URL-IDN-001",
    name: "Punycode or Mixed-Script Domain",
    description: "Detects Punycode (xn--) or mixed-script labels in hostnames.",
    category: "phishing_url",
    inputType: "url",
    languages: ["any"],
    requiredFeatures: ["hasPunycode", "hasMixedScriptLabels"],
    severity: "high",
    reliability: "moderate",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Legitimate internationalised domain names (IDNs) can use Punycode.",
    evaluate(ctx) {
      if (ctx.inputType !== "url") return null;
      const { hasPunycode, hasMixedScriptLabels } = ctx.preprocessed.features;
      if (!hasPunycode && !hasMixedScriptLabels) return null;
      return {
        signalId: "SIG-URL-IDN-PUNYCODE",
        matchedPatternCategory: "idn_or_mixed_script_host",
        nonSensitiveContext: hasPunycode
          ? "Hostname contains xn-- Punycode label."
          : "Hostname mixes Latin and non-Latin scripts.",
        dedupKey: "SIG-URL-IDN-PUNYCODE",
        explanationBn:
          "লিংকের ডোমেইনে বিশেষ ইউনিকোড বা মিশ্র অক্ষর (Punycode/Mixed-Script) রয়েছে।",
        explanationEn:
          "The domain contains Punycode (xn--) or mixed-script characters.",
        whyItMattersBn:
          "প্রতারকরা কখনো কখনো দেখতে আসল ডোমেইনের মতো অক্ষর ব্যবহার করে বিভ্রান্তিকর লিংক তৈরি করে।",
        whyItMattersEn:
          "Lookalike domains sometimes use visually similar characters from different scripts to mimic trusted brands.",
        limitationBn:
          "বৈধ আন্তর্জাতিক ডোমেইনও Punycode ব্যবহার করতে পারে; তাই ডোমেইনটির বানান ভালোভাবে যাচাই করুন।",
        limitationEn:
          "Legitimate internationalised domains also use Punycode; verify the exact domain carefully.",
      };
    },
  },
  {
    id: "URL-LOOK-001",
    name: "Brand Lookalike Domain Label",
    description:
      "Detects well-known Bangladesh MFS/bank brand labels on non-official domains using exact label boundaries.",
    category: "phishing_url",
    inputType: "url",
    languages: ["any"],
    requiredFeatures: ["hostname"],
    severity: "high",
    reliability: "moderate",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "News articles or blogs with brand slugs in the subdomain could match; paths are excluded.",
    evaluate(ctx) {
      if (ctx.inputType !== "url") return null;
      const hostname = ctx.preprocessed.hostname;
      for (const entry of OFFICIAL_BRAND_DOMAINS) {
        if (
          hasExactBrandLabel(hostname, entry.brand) &&
          !isOfficialDomain(hostname, entry.officialRoots)
        ) {
          return {
            signalId: "SIG-URL-LOOKALIKE",
            matchedPatternCategory: "brand_lookalike_label",
            nonSensitiveContext: `Hostname contains '${entry.brand}' label outside official domain boundaries.`,
            dedupKey: "SIG-URL-LOOKALIKE",
            explanationBn:
              "লিংকের ডোমেইন নামে পরিচিত আর্থিক প্রতিষ্ঠানের নামের অংশ থাকলেও এটি সংশ্লিষ্ট অফিশিয়াল ডোমেইনের সাথে মেলে না।",
            explanationEn:
              "The domain name includes a well-known financial brand label outside its official domain.",
            whyItMattersBn:
              "ভুয়া ওয়েবসাইটগুলো প্রায়ই মূল ব্র্যান্ডের নামের সাথে বাড়তি শব্দ জুড়ে বিভ্রান্তিকর ডোমেইন তৈরি করে।",
            whyItMattersEn:
              "Phishing sites frequently attach trusted brand names to unrelated domains to appear official.",
            limitationBn:
              "কোনো তৃতীয় পক্ষের বৈধ তথ্যপৃষ্ঠাও হতে পারে; তবে লগইন বা পিন দেওয়ার আগে অফিশিয়াল ডোমেইন নিশ্চিত করুন।",
            limitationEn:
              "Third-party informational sites may also use brand labels; never enter credentials outside official domains.",
          };
        }
      }
      return null;
    },
  },
  {
    id: "URL-CRED-001",
    name: "Credential-Related Path or Sensitive Query Parameters",
    description:
      "Flags URLs whose path or query keys reference login, verification, OTP, PIN, or tokens.",
    category: "phishing_url",
    inputType: "url",
    languages: ["any"],
    requiredFeatures: ["canonicalUrl", "sensitiveQueryParams"],
    severity: "moderate",
    reliability: "moderate",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Legitimate OAuth or login URLs also use login/verify paths.",
    evaluate(ctx) {
      if (ctx.inputType !== "url") return null;
      const parsed = new URL(ctx.preprocessed.canonicalUrl);
      const hasSensitiveParam =
        ctx.preprocessed.sensitiveQueryParams.length > 0;
      const hasCredPath = CREDENTIAL_PATH_RE.test(parsed.pathname);
      if (!hasSensitiveParam && !hasCredPath) return null;

      return {
        signalId: "SIG-URL-CRED-PATH",
        matchedPatternCategory: "credential_path_or_param",
        nonSensitiveContext: hasSensitiveParam
          ? "Sensitive query parameter key detected in URL."
          : "Credential or verification keyword detected in URL path.",
        dedupKey: "SIG-URL-CRED-PATH",
        explanationBn:
          "লিংকটির ঠিকানায় লগইন, ভেরিফাই বা সংবেদনশীল কোড-সম্পর্কিত শব্দ বা প্যারামিটার রয়েছে।",
        explanationEn:
          "The URL path or query parameters reference login, verification, or sensitive tokens.",
        whyItMattersBn:
          "ফিশিং লিংকগুলো প্রায়ই ব্যবহারকারীকে ভুয়া লগইন বা ভেরিফিকেশন পেজে নিয়ে যায়।",
        whyItMattersEn:
          "Credential-harvesting links commonly use verification or login paths to collect sensitive details.",
        limitationBn:
          "বৈধ ওয়েবসাইটের লগইন পেজেও এমন শব্দ থাকে; ডোমেইনটি অফিশিয়াল কিনা তা যাচাই করুন।",
        limitationEn:
          "Legitimate login pages also contain these terms; verify the domain before entering any information.",
      };
    },
  },
  {
    id: "URL-SHORT-001",
    name: "Known URL Shortener Usage",
    description: "Flags links using public URL shortening domains.",
    category: "phishing_url",
    inputType: "url",
    languages: ["any"],
    requiredFeatures: ["isKnownShortener"],
    severity: "low",
    reliability: "high",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "URL shorteners are widely used in legitimate SMS campaigns and social media.",
    evaluate(ctx) {
      if (ctx.inputType !== "url") return null;
      if (!ctx.preprocessed.features.isKnownShortener) return null;
      return {
        signalId: "SIG-URL-SHORTENER",
        matchedPatternCategory: "url_shortener",
        nonSensitiveContext: "Hostname matches a known URL shortening service.",
        dedupKey: "SIG-URL-SHORTENER",
        explanationBn:
          "লিংকটি একটি সংক্ষিপ্ত (Shortened) ইউআরএল, যা ক্লিক করার আগে আসল গন্তব্য আড়াল করে।",
        explanationEn:
          "This is a shortened URL that conceals the final destination domain.",
        whyItMattersBn: "আসল ডোমেইন লুকাতে অনেক সময় সংক্ষিপ্ত লিংক ব্যবহার করা হয়।",
        whyItMattersEn:
          "Shortened links prevent you from inspecting the true destination domain beforehand.",
        limitationBn:
          "সাধারণ মার্কেটিং বা তথ্য শেয়ারেও শর্ট লিংক ব্যবহৃত হয়; এটি একা ক্ষতিকর হওয়ার প্রমাণ নয়।",
        limitationEn:
          "Shorteners are common in legitimate communications and are not proof of malice on their own.",
      };
    },
  },
  {
    id: "URL-OBF-001",
    name: "URL Structural Obfuscation",
    description:
      "Detects combinations of excessive subdomains, unusual ports, or heavy percent-encoding.",
    category: "phishing_url",
    inputType: "url",
    languages: ["any"],
    requiredFeatures: ["subdomainCount", "hasUnusualPort", "hasEncodedChars"],
    severity: "moderate",
    reliability: "low",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Cloud storage or CDN URLs can have deep subdomains or percent-encoded filenames.",
    evaluate(ctx) {
      if (ctx.inputType !== "url") return null;
      const f = ctx.preprocessed.features;
      const indicators = [
        f.subdomainCount >= 3,
        f.hasUnusualPort,
        f.hasEncodedChars,
      ].filter(Boolean).length;
      if (indicators < 2) return null;

      return {
        signalId: "SIG-URL-OBFUSCATION",
        matchedPatternCategory: "structural_obfuscation",
        nonSensitiveContext:
          "Multiple structural anomalies detected (deep subdomains, unusual port, or percent-encoding).",
        dedupKey: "SIG-URL-OBFUSCATION",
        explanationBn:
          "লিংকটির গঠনে অস্বাভাবিক জটিলতা (যেমন একাধিক সাবডোমেইন, অপ্রচলিত পোর্ট বা এনকোডিং) রয়েছে।",
        explanationEn:
          "The URL structure combines multiple obfuscation indicators such as excessive subdomains, unusual ports, or encoding.",
        whyItMattersBn:
          "জটিল বা বিভ্রান্তিকর লিংক কাঠামো ব্যবহার করে আসল ডোমেইন আড়াল করার চেষ্টা করা হতে পারে।",
        whyItMattersEn:
          "Complex URL structures can obscure the true host from casual inspection.",
        limitationBn: "কিছু বৈধ ক্লাউড বা ডকুমেন্ট লিংকেও এমন গঠন থাকতে পারে।",
        limitationEn:
          "Some legitimate cloud and tracking URLs also exhibit complex structures.",
      };
    },
  },
  {
    id: "URL-REDIR-001",
    name: "Redirect Query Parameter",
    description: "Detects redirect/next/target query parameter keys.",
    category: "phishing_url",
    inputType: "url",
    languages: ["any"],
    requiredFeatures: ["hasRedirectParam"],
    severity: "low",
    reliability: "low",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "Standard authentication flows commonly use redirect_uri or next parameters.",
    evaluate(ctx) {
      if (ctx.inputType !== "url") return null;
      if (!ctx.preprocessed.features.hasRedirectParam) return null;
      return {
        signalId: "SIG-URL-REDIRECT-PARAM",
        matchedPatternCategory: "redirect_query_param",
        nonSensitiveContext:
          "URL contains a redirect or next-destination parameter.",
        dedupKey: "SIG-URL-REDIRECT-PARAM",
        explanationBn:
          "লিংকটিতে রিডাইরেক্ট (Redirect) প্যারামিটার রয়েছে, যা অন্য ঠিকানায় নিয়ে যেতে পারে।",
        explanationEn:
          "The URL contains a redirect query parameter that may forward visitors to another destination.",
        whyItMattersBn:
          "ওপেন রিডাইরেক্ট ব্যবহার করে বিশ্বস্ত ডোমেইনের আড়ালে অন্য সাইটে পাঠানো সম্ভব।",
        whyItMattersEn:
          "Redirect parameters can sometimes forward users away from an expected domain.",
        limitationBn: "স্বাভাবিক লগইন প্রক্রিয়াতেও redirect প্যারামিটার ব্যবহৃত হয়।",
        limitationEn:
          "Redirect parameters are standard in legitimate sign-in flows.",
      };
    },
  },
  {
    id: "URL-HTTP-001",
    name: "Unencrypted HTTP Scheme",
    description: "Flags plain http:// links lacking TLS encryption.",
    category: "phishing_url",
    inputType: "url",
    languages: ["any"],
    requiredFeatures: ["isUnencryptedHttp"],
    severity: "informational",
    reliability: "high",
    version: "1.0.0",
    active: true,
    reviewed: true,
    activatedAt: "2026-12-06",
    falsePositiveConsiderations:
      "An HTTP URL is not automatically malicious, though unsafe for credentials.",
    evaluate(ctx) {
      if (ctx.inputType !== "url") return null;
      if (!ctx.preprocessed.features.isUnencryptedHttp) return null;
      return {
        signalId: "SIG-URL-UNENCRYPTED",
        matchedPatternCategory: "unencrypted_http",
        nonSensitiveContext: "URL uses unencrypted http:// scheme.",
        dedupKey: "SIG-URL-UNENCRYPTED",
        explanationBn:
          "লিংকটি এনক্রিপ্টেড নয় (HTTPS-এর বদলে সাধারণ HTTP ব্যবহার করছে)।",
        explanationEn: "The URL uses unencrypted HTTP instead of HTTPS.",
        whyItMattersBn:
          "এনক্রিপশন না থাকায় এই ঠিকানায় কোনো তথ্য দিলে তা নিরাপদ থাকে না।",
        whyItMattersEn:
          "Unencrypted connections do not protect submitted information in transit.",
        limitationBn:
          "HTTP ব্যবহার মানেই ওয়েবসাইটটি প্রতারণামূলক নয়; তবে এখানে কোনো পিন বা পাসওয়ার্ড দেবেন না।",
        limitationEn:
          "An HTTP URL is not automatically malicious, but you should never submit credentials on it.",
      };
    },
  },
];
