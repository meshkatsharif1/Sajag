import type { Locale } from "@/types/prototype";

export const UI_COPY = {
  bn: {
    brandName: "সজাগ | SAJAG",
    skipToMain: "মূল অংশে যান",
    nav: {
      home: "হোম",
      checkMessage: "মেসেজ চেক",
      checkUrl: "লিংক চেক",
      check: "চেক করুন",
      report: "রিপোর্ট করুন",
      learn: "সচেতনতা",
      about: "সম্পর্কে",
      privacy: "গোপনীয়তা",
      admin: "অ্যাডমিন",
    },
    hero: {
      badge: "বাংলাদেশ-কেন্দ্রিক ডিজিটাল নিরাপত্তা সহায়িকা",
      headline: "প্রতারণা কি না নিশ্চিত নন? পদক্ষেপ নেওয়ার আগে যাচাই করুন।",
      subheadline:
        "টাকা পাঠানোর বা গোপন কোড দেওয়ার আগে সন্দেহজনক মেসেজ ও লিংকের সতর্কতামূলক লক্ষণ বুঝুন এবং সচেতন সিদ্ধান্ত নিন।",
      primaryCta: "সন্দেহজনক মেসেজ চেক করুন",
      secondaryCta: "সন্দেহজনক লিংক চেক করুন",
      learnCta: "প্রতারণা চেনার উপায় শিখুন",
    },
    quickCheck: {
      heading: "কী যাচাই করতে চান?",
      subheading:
        "আপনার পাওয়া মেসেজ বা লিংক অনুযায়ী বেছে নিন—কোনো অ্যাকাউন্ট ছাড়াই যাচাই করা যাবে।",
      statusTag: "তাৎক্ষণিক যাচাই",
      msgTitle: "মেসেজ চেক করুন",
      msgDesc:
        "SMS, WhatsApp বা Messenger-এ পাওয়া বাংলা, বাংলিশ বা ইংরেজি মেসেজ যাচাই করুন।",
      msgCta: "মেসেজ চেকারে যান",
      urlTitle: "লিংক / URL চেক করুন",
      urlDesc:
        "অচেনা ওয়েবসাইট বা সংক্ষিপ্ত লিংকে ক্লিক করার আগে ঝুঁকির লক্ষণ দেখে নিন।",
      urlCta: "লিংক চেকারে যান",
    },
    howItWorks: {
      heading: "SAJAG কীভাবে সাহায্য করে",
      subheading:
        "কোনো অ্যাকাউন্ট বা লগইন ছাড়াই চারটি সহজ ধাপে সন্দেহজনক বার্তা ও লিংকের ঝুঁকি বুঝুন।",
      steps: [
        {
          num: "১",
          title: "সন্দেহজনক মেসেজ বা লিংক দিন",
          desc: "আপনার ব্যক্তিগত পিন বা ওটিপি বাদ দিয়ে সন্দেহজনক বার্তা বা লিংক জমা দিন।",
        },
        {
          num: "২",
          title: "লক্ষণ ও তথ্য মিলিয়ে দেখা",
          desc: "সজাগ পরিচিত প্রতারণার ধরন ও যাচাইকৃত সতর্কতার সাথে মেসেজ বা লিংক মিলিয়ে দেখে।",
        },
        {
          num: "৩",
          title: "ফলাফল, কারণ ও সীমাবদ্ধতা দেখুন",
          desc: "কেন ঝুঁকিপূর্ণ বা অনিশ্চিত মনে হয়েছে তা সহজ ভাষায় ও সীমাবদ্ধতাসহ জানুন।",
        },
        {
          num: "৪",
          title: "প্রস্তাবিত করণীয় অনুসরণ করুন",
          desc: "টাকা পাঠানো বা কোড দেওয়ার আগে নিরাপদ পরবর্তী পদক্ষেপ বেছে নিন।",
        },
      ],
    },
    verdictsExplain: {
      heading: "SAJAG-এর ফলাফলগুলোর অর্থ বুঝুন",
      subheading: "কোন ফলাফলের মানে কী এবং এরপর আপনার কী করা উচিত তা জানুন।",
      disclaimerTitle:
        "গুরুত্বপূর্ণ: 'কোনো ঝুঁকির চিহ্ন পাওয়া যায়নি' মানে 'নিরাপদ' নয়।",
      disclaimerBody:
        "প্রতারকরা প্রতিনিয়ত নতুন কৌশল তৈরি করে। তাই কোনো মেসেজে পরিচিত ঝুঁকি না মিললেও শতভাগ নিরাপদ ধরে নেবেন না।",
      items: [
        {
          key: "likely_scam" as const,
          label: "প্রতারণার উচ্চ ঝুঁকি (Likely scam)",
          desc: "উপলব্ধ প্রমাণে প্রতারণার একাধিক শক্তিশালী লক্ষণ পাওয়া গেছে।",
          action: "লিংকে ক্লিক, রিপ্লাই বা টাকা পাঠানো থেকে বিরত থাকুন।",
        },
        {
          key: "suspicious" as const,
          label: "সন্দেহজনক (Suspicious)",
          desc: "এক বা একাধিক সতর্কতামূলক লক্ষণ আছে; আলাদাভাবে যাচাই করা প্রয়োজন।",
          action:
            "সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল অ্যাপ বা নম্বরে যোগাযোগ করে নিশ্চিত হোন।",
        },
        {
          key: "no_red_flags_found" as const,
          label: "কোনো ঝুঁকির চিহ্ন পাওয়া যায়নি",
          desc: "প্রচলিত পরীক্ষায় ঝুঁকির চিহ্ন মেলেনি—তবে এটি নিরাপত্তার নিশ্চয়তা নয়।",
          action: "তবুও সতর্ক থাকুন; কখনোই অপরিচিত কাউকে পিন বা ওটিপি দেবেন না।",
        },
        {
          key: "cant_tell" as const,
          label: "নিশ্চিত হওয়া যায়নি (Can't tell)",
          desc: "তথ্য অপর্যাপ্ত বা অস্পষ্ট হওয়ায় নির্ভরযোগ্য সিদ্ধান্ত নেওয়া যায়নি।",
          action:
            "আরও প্রেক্ষাপট দেখুন অথবা অফিসিয়াল চ্যানেল থেকে সরাসরি যাচাই করুন।",
        },
      ],
    },
    commonScams: {
      heading: "বাংলাদেশে প্রচলিত প্রতারণার ধরন",
      subheading:
        "বৈধ প্রতিষ্ঠানের নাম ভাঙিয়ে প্রতারকরা কীভাবে ফাঁদ পাতে তা বাস্তবসম্মত নমুনার মাধ্যমে চিনতে শিখুন।",
      cta: "সচেতনতা কেন্দ্র দেখুন",
      items: [
        {
          title: "ভুয়া বিকাশ, নগদ বা রকেট সহায়তা বার্তা",
          desc: "অ্যাকাউন্ট বন্ধের ভয় দেখিয়ে ভুয়া কাস্টমার কেয়ার লিংক বা কলব্যাক চাওয়া।",
          signal: "জরুরি ভয় + ভুয়া ডোমেইন",
          example: "“অ্যাকাউন্ট সাময়িক বন্ধ হয়েছে, চালু করতে [লিংক]-এ তথ্য দিন”",
        },
        {
          title: "OTP ও PIN চুরির চেষ্টা",
          desc: "ভুল করে কোড গেছে বা অ্যাকাউন্ট আপডেটের কথা বলে গোপন নম্বর চাওয়া।",
          signal: "৬ সংখ্যার কোড চাওয়া",
          example: "“ভুলে আপনার নম্বরে ৬ সংখ্যার কোড গেছে, দয়া করে পাঠান”",
        },
        {
          title: "ভুয়া পুরস্কার ও লটারি",
          desc: "অপ্রত্যাশিত পুরস্কার জেতার লোভ দেখিয়ে অগ্রিম ফি চাওয়া।",
          signal: "অগ্রিম চার্জ দাবি",
          example: "“আপনি পুরস্কার জিতেছেন, কুরিয়ার চার্জ ৫০০ টাকা পাঠান”",
        },
        {
          title: "ভুয়া চাকরি ও অনলাইন টাস্ক",
          desc: "সহজ আয়ের প্রলোভন দেখিয়ে অগ্রিম জামানত জমা দিতে বলা।",
          signal: "আয়ের আগে টাকা জমা",
          example: "“বাসায় বসে দৈনিক আয়—রেজিস্ট্রেশনের জন্য অগ্রিম জমা দিন”",
        },
        {
          title: "সন্দেহজনক বিনিয়োগ প্রস্তাব",
          desc: "অস্বাভাবিক দ্রুত ও নিশ্চিত মুনাফার প্রতিশ্রুতি।",
          signal: "অবাস্তব নিশ্চিত লাভ",
          example: "“প্রতি সপ্তাহে নিশ্চিত ৩০% মুনাফা—আজই বিনিয়োগ করুন”",
        },
        {
          title: "ভুয়া ডেলিভারি বা কাস্টমস ফি",
          desc: "অচেনা পার্সেল ছাড়াতে ছোট অঙ্কের পেমেন্ট লিংক পাঠানো।",
          signal: "অজানা পার্সেল ও পেমেন্ট লিংক",
          example: "“আপনার পার্সেল আটকে আছে, কাস্টমস ফি দিতে ক্লিক করুন”",
        },
        {
          title: "সরকারি ভাতা বা দপ্তরের ছদ্মবেশ",
          desc: "অফিসিয়াল পরিচয়ের ভান করে তাৎক্ষণিক ফি বা তথ্য চাওয়া।",
          signal: "ভুয়া অফিসিয়াল জরুরি নোটিশ",
          example: "“সরকারি ভাতা বা এনআইডি যাচাই করতে জরুরি ফি পাঠান”",
        },
      ],
    },
    reportCallout: {
      heading: "সন্দেহজনক প্রতারণা রিপোর্ট করুন",
      body: "আপনার রিপোর্ট কমিউনিটি সচেতনতা ও থ্রেট-ইন্টেলিজেন্স উন্নত করতে সাহায্য করে।",
      bullets: [
        "রিপোর্ট জমা দিলেই তা স্বয়ংক্রিয়ভাবে যাচাইকৃত তথ্য হিসেবে ধরে নেওয়া হয় না।",
        "অপ্রয়োজনীয় ব্যক্তিগত তথ্য (নাম, পিন, ওটিপি, NID) দেবেন না।",
        "রিপোর্ট করা মানে হারানো টাকা ফেরতের নিশ্চয়তা নয়।",
        "জরুরি আর্থিক ক্ষতির ক্ষেত্রে অবিলম্বে সংশ্লিষ্ট প্রতিষ্ঠান বা ৯৯৯-এ জানান।",
      ],
      cta: "রিপোর্ট পাতায় যান",
    },
    privacyTrust: {
      heading: "গোপনীয়তা ও দায়িত্বশীল ব্যবহার",
      bullets: [
        "কখনোই আপনার পাসওয়ার্ড, OTP, PIN বা অ্যাকাউন্টের গোপন তথ্য দেবেন না।",
        "প্রয়োজন ছাড়া ব্যক্তিগত পরিচয় বা সংবেদনশীল তথ্য শেয়ার করা থেকে বিরত থাকুন।",
        "তথ্য প্রক্রিয়াকরণ প্রকাশিত গোপনীয়তা নীতির অধীনে পরিচালিত হওয়ার জন্য পরিকল্পিত।",
        "উপলব্ধ প্রমাণের ওপর ভিত্তি করে ফলাফল সীমিত হতে পারে এবং কিছু রিপোর্টে মানবিক যাচাই প্রয়োজন হয়।",
      ],
      cta: "গোপনীয়তা নীতি পড়ুন",
    },
    finalCta: {
      heading: "টাকা পাঠানো বা কোড দেওয়ার আগে এক মুহূর্ত থামুন",
      body: "সন্দেহ হলে তাড়াহুড়ো করবেন না—যাচাই করুন অথবা পরিচিত প্রতারণার কৌশলগুলো দেখে নিন।",
      primary: "মেসেজ চেক করুন",
      secondary: "সচেতনতা গাইড পড়ুন",
    },
    checkStub: {
      msgTitle: "মেসেজ যাচাই",
      urlTitle: "লিংক / URL যাচাই",
      notice:
        "প্রকৃত প্রতারণা শনাক্তকরণ ইঞ্জিন ও থ্রেট-ইন্টেলিজেন্স সার্ভিস পরবর্তী ধাপে যুক্ত হবে। এই মুহূর্তে কোনো ভুয়া বা কাল্পনিক ফলাফল দেখানো হচ্ছে না।",
      backHome: "হোমে ফিরে যান",
      goLearn: "সচেতনতা গাইড দেখুন",
    },
    checker: {
      tabMessage: "মেসেজ চেক করুন",
      tabUrl: "লিংক / URL চেক করুন",
      messageLabel: "সন্দেহজনক মেসেজ লিখুন বা পেস্ট করুন",
      messagePlaceholder:
        "যেমন: আপনার বিকাশ একাউন্ট বন্ধ হবে, সচল করতে এই লিংকে পিন দিন...",
      urlLabel: "সন্দেহজনক ওয়েব লিংক (URL) দিন",
      urlPlaceholder: "যেমন: https://example.com বা সন্দেহজনক কোনো লিংক",
      pasteBtn: "পেস্ট করুন",
      clearBtn: "মুছুন",
      pasteFallback: "ব্রাউজার অনুমতি না দিলে বক্সে চেপে ধরে Paste করুন।",
      privacyNote: "আপনার ব্যক্তিগত PIN, OTP বা NID নম্বর এখানে দেবেন না।",
      piiWarning:
        "সতর্কতা: আপনার লেখায় ব্যক্তিগত PIN/OTP বা NID-এর মতো তথ্য থাকতে পারে—অনুগ্রহ করে তা মুছে তারপর যাচাই করুন।",
      submitMsg: "মেসেজ যাচাই করুন",
      submitUrl: "লিংক যাচাই করুন",
      checking: "যাচাই করা হচ্ছে...",
      slowChecking: "একটু সময় লাগছে — পরিচিত প্রতারণার ধরন মিলিয়ে দেখা হচ্ছে...",
      cancelBtn: "বাতিল করুন",
      retryBtn: "আবার চেষ্টা করুন",
      sampleLabel: "নমুনা দিয়ে দেখুন:",
      errEmptyMsg: "অনুগ্রহ করে যাচাই করার জন্য অন্তত ১০ অক্ষরের মেসেজ দিন।",
      errMaxMsg: "সর্বোচ্চ ২,০০০ অক্ষরের মধ্যে মেসেজ দিন।",
      errEmptyUrl: "অনুগ্রহ করে একটি ওয়েব লিংক (URL) দিন।",
      errSchemeUrl: "শুধুমাত্র http:// বা https:// ওয়েব লিংক যাচাই করা যায়।",
      errPrivateUrl: "স্থানীয় বা প্রাইভেট নেটওয়ার্ক ঠিকানা যাচাইযোগ্য নয়।",
      errInvalidUrl: "সঠিক ওয়েব লিংক ফরম্যাট দিন।",
      errNetwork: "নেটওয়ার্ক ত্রুটি হয়েছে। আপনার লেখা নিরাপদ আছে—আবার চেষ্টা করুন।",
      errTimeout: "যাচাই করতে বেশি সময় লাগছে। তাড়াহুড়ো না করে আবার চেষ্টা করুন।",
      switchMsgHint: "এটি একটি মেসেজ মনে হচ্ছে—মেসেজ হিসেবে চেক করতে চান?",
      switchToMsgBtn: "মেসেজ মোডে যান",
    },
    verdict: {
      simulatedTag: "যাচাইকৃত বিশ্লেষণ",
      whyTitle: "কেন এই ফলাফল?",
      actionsTitle: "এখন আপনার করণীয়",
      limitsTitle: "সীমাবদ্ধতা ও সতর্কতা",
      techToggle: "কারিগরি বিস্তারিত ও উৎস দেখুন",
      reportBtn: "প্রতারণা রিপোর্ট করুন",
      copyBtn: "পরামর্শ কপি করুন",
      copiedBtn: "কপি হয়েছে ✓",
      checkAnotherBtn: "আরেকটি চেক করুন",
      learnMoreBtn: "এই কৌশল সম্পর্কে পড়ুন",
      labels: {
        likely_scam: "প্রতারণার উচ্চ ঝুঁকি",
        suspicious: "সন্দেহজনক",
        no_red_flags_found: "কোনো ঝুঁকির চিহ্ন পাওয়া যায়নি",
        cant_tell: "নিশ্চিত হওয়া যায়নি",
      },
      provenance: {
        verified_indicator: "যাচাইকৃত থ্রেট ইন্ডিকেটর",
        pattern_detected: "স্বয়ংক্রিয় বিশ্লেষণের লক্ষণ",
        unverified_report: "অযাচাইকৃত রিপোর্ট",
      },
      feedbackPrompt: "এই ফলাফল কি আপনাকে সিদ্ধান্ত নিতে সাহায্য করেছে?",
      fbHelpedAvoid: "হ্যাঁ, সতর্ক হয়েছি",
      fbHelpedConfirm: "নিশ্চিত হতে সাহায্য করেছে",
      fbIncorrect: "ফলাফল ভুল / অস্পষ্ট",
      fbThanks: "ধন্যবাদ! আপনার মতামত সংরক্ষণ করা হয়েছে।",
    },
    footer: {
      exploreTitle: "ব্যবহার করুন",
      aboutTitle: "SAJAG সম্পর্কে",
      trustTitle: "বিশ্বাস ও গোপনীয়তা",
      description:
        "SAJAG (সজাগ) একটি স্বাধীন, বাংলা-প্রথম ডিজিটাল প্রতারণা যাচাই ও সচেতনতা প্ল্যাটফর্ম (সরকারি সংস্থা নয়)।",
      howItWorks: "কীভাবে কাজ করে",
      termsNotice: "দায়িত্বশীল ব্যবহার নির্দেশিকা",
      emergency: "জরুরি সহায়তা: ৯৯৯ • বিকাশ ১৬২৪৭ • নগদ ১৬১৬৭",
      copyright: "© ২০২৬ SAJAG (সজাগ)। সর্বস্বত্ব সংরক্ষিত।",
    },
  },
  en: {
    brandName: "SAJAG | সজাগ",
    skipToMain: "Skip to main content",
    nav: {
      home: "Home",
      checkMessage: "Check Message",
      checkUrl: "Check Link",
      check: "Check",
      report: "Report a Scam",
      learn: "Awareness",
      about: "About SAJAG",
      privacy: "Privacy",
      admin: "Admin",
    },
    hero: {
      badge: "Bangladesh-Focused Digital Safety Initiative",
      headline: "Not sure if it's a scam? Check before you act.",
      subheadline:
        "Check suspicious messages and links, understand the warning signs, and make more informed decisions before sending money or sharing sensitive information.",
      primaryCta: "Check a suspicious message",
      secondaryCta: "Check a suspicious link",
      learnCta: "Learn how to spot scams",
    },
    quickCheck: {
      heading: "What would you like to check?",
      subheading:
        "Choose the option that matches what you received—no account required.",
      statusTag: "Instant Check",
      msgTitle: "Check a message",
      msgDesc:
        "Check suspicious Bangla, Banglish, or English SMS and chat messages.",
      msgCta: "Go to message check",
      urlTitle: "Check a link",
      urlDesc:
        "Inspect unfamiliar web addresses or shortened links before tapping.",
      urlCta: "Go to link check",
    },
    howItWorks: {
      heading: "How SAJAG Helps",
      subheading:
        "Four transparent steps from a suspicious message or link to calm, practical next actions—no account required.",
      steps: [
        {
          num: "1",
          title: "Submit a suspicious message or link",
          desc: "Paste the suspicious text or URL after removing your own PIN or OTP.",
        },
        {
          num: "2",
          title: "Examine warning signs & intelligence",
          desc: "SAJAG checks known scam patterns and threat-intelligence indicators.",
        },
        {
          num: "3",
          title: "Review verdict, reasons & limitations",
          desc: "See plain-language reasons and honest limits so you know why.",
        },
        {
          num: "4",
          title: "Follow recommended next steps",
          desc: "Take calm, practical action before sending money or codes.",
        },
      ],
    },
    verdictsExplain: {
      heading: "Understanding SAJAG's Results",
      subheading: "Learn what each result means and what you should do next.",
      disclaimerTitle: '"No red flags found" does not mean "safe."',
      disclaimerBody:
        "Scammers create new scripts daily. Absence of known warning signs is never a guarantee of legitimacy.",
      items: [
        {
          key: "likely_scam" as const,
          label: "Likely scam",
          desc: "Available evidence strongly supports a scam classification.",
          action: "Do not reply, tap links, or send money.",
        },
        {
          key: "suspicious" as const,
          label: "Suspicious",
          desc: "One or more meaningful warning signs exist; verify independently.",
          action:
            "Confirm directly through an official app or verified helpline.",
        },
        {
          key: "no_red_flags_found" as const,
          label: "No red flags found",
          desc: "Available checks found no known warning signs—not a safety guarantee.",
          action: "Stay cautious and never share a PIN, OTP, or password.",
        },
        {
          key: "cant_tell" as const,
          label: "Can't tell",
          desc: "Information is insufficient or unclear to reach a reliable verdict.",
          action: "Seek more context or verify through an official channel.",
        },
      ],
    },
    commonScams: {
      heading: "Common Scam Patterns in Bangladesh",
      subheading:
        "Recognize realistic warning signs when scammers impersonate trusted services or offer urgent rewards.",
      cta: "Visit Awareness Centre",
      items: [
        {
          title: "Fake bKash, Nagad, or Rocket support",
          desc: "Claims your account is restricted to trick you into tapping fake links or calling scammers.",
          signal: "Urgent fear + lookalike link",
          example: "“Account restricted—verify immediately via [link]”",
        },
        {
          title: "OTP and PIN theft attempts",
          desc: "Asking for SMS verification codes under false 'mistake' or 'account update' pretexts.",
          signal: "Request for 6-digit code",
          example: "“Sent a 6-digit code by mistake, please forward it”",
        },
        {
          title: "Fake prizes and rewards",
          desc: "Unexpected lottery or gift notices demanding advance processing fees.",
          signal: "Upfront fee to claim prize",
          example: "“You won a reward—send a small processing fee to claim”",
        },
        {
          title: "Fraudulent job offers",
          desc: "Online task or job promises requiring upfront deposits.",
          signal: "Deposit required for work",
          example: "“Guaranteed daily income—pay a registration deposit first”",
        },
        {
          title: "Suspicious investment schemes",
          desc: "Promises of guaranteed, unrealistically high daily or weekly returns.",
          signal: "Unrealistic fixed returns",
          example: "“Fixed 30% weekly returns—join our verified group today”",
        },
        {
          title: "Fake delivery or parcel messages",
          desc: "Unfamiliar parcel or customs fee payment links.",
          signal: "Unexpected parcel fee link",
          example: "“Parcel held at customs—tap [link] to pay clearance fee”",
        },
        {
          title: "Government benefit or official impersonation",
          desc: "Pretending to be an official body to demand urgent money or personal details.",
          signal: "Fake official deadline",
          example:
            "“Official allowance notice—submit verification fee before deadline”",
        },
      ],
    },
    reportCallout: {
      heading: "Report a Suspected Scam",
      body: "Reporting suspicious activity helps improve community awareness and threat intelligence.",
      bullets: [
        "A submitted report is not automatically a verified finding.",
        "Do not include unnecessary personal information (PIN, OTP, NID).",
        "Submitting a report does not guarantee recovery of lost funds.",
        "Report urgent financial losses directly to your provider or authorities (999).",
      ],
      cta: "Go to Report Page",
    },
    privacyTrust: {
      heading: "Trust & Privacy First",
      bullets: [
        "Never submit passwords, OTPs, PINs, or account credentials.",
        "Avoid sharing unnecessary personal information.",
        "Submissions are designed to be handled under our published privacy policy.",
        "Results depend on available evidence; some reports require human review.",
      ],
      cta: "Read Privacy Policy",
    },
    finalCta: {
      heading: "Before you send money or share a code, pause and check",
      body: "Never rush under pressure—verify the signs or learn common tactics first.",
      primary: "Check a message",
      secondary: "Explore Awareness Centre",
    },
    checkStub: {
      msgTitle: "Message Check (Backend Integration Pending)",
      urlTitle: "Link / URL Check (Backend Integration Pending)",
      notice:
        "The live detection engine and threat-intelligence backend will be connected in the next implementation stage. No fabricated analysis results are displayed here.",
      backHome: "Return to Homepage",
      goLearn: "Explore Scam Guides",
    },
    checker: {
      tabMessage: "Check Message",
      tabUrl: "Check Link / URL",
      messageLabel: "Paste or type the suspicious message",
      messagePlaceholder:
        "e.g., Your bKash account will be suspended, click this link to verify...",
      urlLabel: "Enter the suspicious web link (URL)",
      urlPlaceholder: "e.g., https://example.com or a suspicious link",
      pasteBtn: "Paste",
      clearBtn: "Clear",
      pasteFallback:
        "If clipboard access is blocked, long-press inside the box and tap Paste.",
      privacyNote: "Do not paste your personal PIN, OTP, or NID number.",
      piiWarning:
        "Notice: Your text may contain a personal PIN, OTP, or NID—please remove sensitive secrets before checking.",
      submitMsg: "Check Message",
      submitUrl: "Check Link",
      checking: "Checking...",
      slowChecking: "Taking a moment — checking scam patterns...",
      cancelBtn: "Cancel",
      retryBtn: "Try Again",
      sampleLabel: "Try a synthetic sample:",
      errEmptyMsg: "Please enter at least 10 characters to check.",
      errMaxMsg: "Message must be 2,000 characters or fewer.",
      errEmptyUrl: "Please enter a web link (URL) to check.",
      errSchemeUrl: "Only http:// or https:// web links can be checked.",
      errPrivateUrl: "Local or private network addresses cannot be checked.",
      errInvalidUrl: "Please enter a valid web link format.",
      errNetwork:
        "Network error occurred. Your text is preserved—please try again.",
      errTimeout: "Check timed out. Pause before acting and try again.",
      switchMsgHint: "This looks like a text message—switch to Message mode?",
      switchToMsgBtn: "Switch to Message Mode",
    },
    verdict: {
      simulatedTag: "Automated Analysis",
      whyTitle: "Why this assessment?",
      actionsTitle: "What to do next",
      limitsTitle: "Limitations & Caution",
      techToggle: "View technical details & provenance",
      reportBtn: "Report this scam",
      copyBtn: "Copy safety summary",
      copiedBtn: "Copied ✓",
      checkAnotherBtn: "Check another",
      learnMoreBtn: "Read scam guide",
      labels: {
        likely_scam: "Likely scam",
        suspicious: "Suspicious",
        no_red_flags_found: "No red flags found",
        cant_tell: "Can't tell",
      },
      provenance: {
        verified_indicator: "Verified Threat Indicator",
        pattern_detected: "Automated Pattern Signal",
        unverified_report: "Unverified Report",
      },
      feedbackPrompt: "Did this result help you decide what to do?",
      fbHelpedAvoid: "Yes, stayed cautious",
      fbHelpedConfirm: "Helped confirm",
      fbIncorrect: "Result seems wrong / unclear",
      fbThanks: "Thank you! Your feedback has been recorded.",
    },
    footer: {
      exploreTitle: "Explore",
      aboutTitle: "About",
      trustTitle: "Trust & Privacy",
      description:
        "SAJAG (সজাগ) is an independent, Bangla-first digital scam verification and awareness platform (not a government agency).",
      howItWorks: "How it works",
      termsNotice: "Responsible use guidance",
      emergency: "Official Help: 999 • bKash 16247 • Nagad 16167",
      copyright: "© 2026 SAJAG (সজাগ). All rights reserved.",
    },
  },
} as const satisfies Record<Locale, unknown>;
