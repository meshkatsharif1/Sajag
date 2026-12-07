"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";

const STEPS = [
  {
    id: "step-1",
    bnTitle: "১. সন্দেহজনক মেসেজ বা লিংক জমা দিন",
    enTitle: "1. Submit a message or link",
    bnDetail:
      "সন্দেহজনক SMS, চ্যাট মেসেজ বা ওয়েব লিংক পেস্ট করুন। কখনোই আপনার পিন (PIN), ওটিপি (OTP) বা অ্যাকাউন্টের পাসওয়ার্ড দেবেন না।",
    enDetail:
      "Paste a suspicious SMS, chat message, or URL. Never submit your PIN, OTP, or account password.",
  },
  {
    id: "step-2",
    bnTitle: "২. সংবেদনশীল তথ্য সুরক্ষা ও বিশ্লেষণ প্রস্তুতি",
    enTitle: "2. Input preprocessing & redaction",
    bnDetail:
      "বিশ্লেষণের আগে সজাগ বাংলা, বাংলিশ ও ইংরেজি লেখা স্বাভাবিক কাঠামোয় রূপান্তর করে এবং শনাক্ত হওয়া OTP বা PIN প্যাটার্ন স্বয়ংক্রিয়ভাবে গোপন করে।",
    enDetail:
      "SAJAG normalises Bangla, Banglish, and English text and redacts detected OTP/PIN patterns before analysis.",
  },
  {
    id: "step-3",
    bnTitle: "৩. ঝুঁকির সংকেত ও প্রমাণ যাচাই",
    enTitle: "3. Risk-signal & evidence evaluation",
    bnDetail:
      "স্বয়ংক্রিয় হিউরিস্টিক নিয়ম, লিংকের কাঠামো পরীক্ষা এবং যাচাইকৃত থ্রেট-ইন্টেলিজেন্স সূচক একত্রে মূল্যায়ন করা হয়।",
    enDetail:
      "Automated heuristics, URL structure checks, and verified threat-intelligence indicators are evaluated together.",
  },
  {
    id: "step-4",
    bnTitle: "৪. চারটি স্পষ্ট ফলাফল ও পরবর্তী করণীয়",
    enTitle: "4. Four-verdict explanation & next steps",
    bnDetail:
      "সজাগ সম্ভাব্য প্রতারণা, সন্দেহজনক, কোনো ঝুঁকির চিহ্ন পাওয়া যায়নি, অথবা নিশ্চিত হওয়া যায়নি — এই চারটি ফলাফলের সাথে বাস্তবসম্মত করণীয় জানায়।",
    enDetail:
      "SAJAG returns Likely scam, Suspicious, No red flags found, or Can't tell — with practical protective steps.",
  },
] as const;

export function HowItWorksClient() {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {isBn ? "সজাগ (SAJAG) কীভাবে কাজ করে" : "How SAJAG Works"}
        </h1>
        <p className="text-base text-text-secondary">
          {isBn
            ? "টাকা পাঠানো বা গোপন কোড দেওয়ার আগে এখানে যাচাই করে নিন। সন্দেহজনক মেসেজ ও লিংকের সতর্কতামূলক লক্ষণ চিনতে সজাগ আপনাকে সাহায্য করে।"
            : "Before you send money or share a code, check it here. SAJAG helps you spot warning signs in suspicious messages and links."}
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {STEPS.map((item) => (
          <Card key={item.id}>
            <CardHeader>
              <h2 className="text-base font-semibold text-foreground">
                {isBn ? item.bnTitle : item.enTitle}
              </h2>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-text-secondary">
                {isBn ? item.bnDetail : item.enDetail}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">
            {isBn ? "গুরুত্বপূর্ণ সীমাবদ্ধতা" : "Important Limitations"}
          </h2>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-text-secondary">
          <p>
            {isBn
              ? "সজাগের কাছে কোনো ব্যাংক, মোবাইল ফিন্যান্সিয়াল সার্ভিস (MFS) বা টেলিকম প্রতিষ্ঠানের অভ্যন্তরীণ সিস্টেমের প্রবেশাধিকার নেই এবং এটি প্রতিটি প্রতিষ্ঠান বা ফোন নম্বর স্বাধীনভাবে যাচাই করতে পারে না।"
              : "SAJAG does not have access to private bank, Mobile Financial Service (MFS), or telecom systems and cannot independently verify every organisation or phone number."}
          </p>
          <p>
            {isBn
              ? "“কোনো ঝুঁকির চিহ্ন পাওয়া যায়নি” ফলাফলের অর্থ হলো প্রচলিত পরীক্ষায় পরিচিত প্রতারণার লক্ষণ পাওয়া যায়নি — এটি কখনোই শতভাগ নিরাপত্তার নিশ্চয়তা নয়।"
              : "A “No red flags found” result means available checks did not detect known indicators — it is never a guarantee of safety."}
          </p>
          <div className="flex flex-wrap gap-4 pt-3 text-sm font-medium">
            <Link href="/check/message" className="text-primary underline">
              {isBn ? "মেসেজ যাচাই করুন" : "Check a message"}
            </Link>
            <Link href="/check/url" className="text-primary underline">
              {isBn ? "লিংক যাচাই করুন" : "Check a link"}
            </Link>
            <Link href="/help" className="text-primary underline">
              {isBn ? "সহায়তা ও নির্দেশিকা" : "Help & Guidance"}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
