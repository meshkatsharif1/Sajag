"use client";

import Link from "next/link";
import { ChevronDown, HelpCircle, PhoneCall, ShieldCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";

export default function AboutPage() {
  const { locale } = useLocale();

  const faqs = [
    {
      qBn: "SAJAG কী কী যাচাই করতে পারে?",
      qEn: "What can SAJAG check?",
      aBn: "সন্দেহজনক বাংলা, বাংলিশ, ইংরেজি মেসেজ এবং http/https ওয়েব লিংক। (বর্তমান প্রোটোটাইপে ফলাফলগুলো সিমুলেটেড।)",
      aEn: "Suspicious Bangla, Banglish, English messages and http/https URLs. (In this prototype, results are simulated.)",
    },
    {
      qBn: "'কোনো ঝুঁকির চিহ্ন পাওয়া যায়নি' মানে কি ১০০% নিরাপদ?",
      qEn: "Does 'No red flags found' mean 100% safe?",
      aBn: "না। এর অর্থ শুধু স্বয়ংক্রিয় পরীক্ষায় পরিচিত ঝুঁকির চিহ্ন মেলেনি। নতুন প্রতারণা তবুও থাকতে পারে।",
      aEn: "No. It only means known scam markers were not detected. New or subtle scams may still exist.",
    },
    {
      qBn: "আমার নিজস্ব OTP বা PIN কি এখানে দেওয়া উচিত?",
      qEn: "Should I paste my own OTP or PIN?",
      aBn: "না। কখনোই আপনার ব্যক্তিগত OTP, PIN, পাসওয়ার্ড বা NID নম্বর এখানে দেবেন না।",
      aEn: "No. Never paste your personal OTP, PIN, password, or NID number.",
    },
    {
      qBn: "SAJAG কি হারানো টাকা ফেরত এনে দিতে পারে?",
      qEn: "Can SAJAG recover lost money?",
      aBn: "না। SAJAG শুধু সতর্কতা ও যাচাইয়ে সাহায্য করে। টাকা হারালে দ্রুত ৯৯৯ বা অফিসিয়াল হেল্পলাইনে যোগাযোগ করুন।",
      aEn: "No. SAJAG is a verification and awareness tool. Contact 999 or official MFS helplines immediately for financial recovery.",
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          {locale === "bn"
            ? "SAJAG (সজাগ) সম্পর্কে ও সহায়তা"
            : "About SAJAG & Help"}
        </h1>
        <p className="text-base text-text-secondary">
          {locale === "bn"
            ? "SAJAG একটি স্বাধীন, বাংলা-প্রথম ডিজিটাল প্রতারণা যাচাই ও সচেতনতা উদ্যোগ—এটি কোনো সরকারি সংস্থা নয়।"
            : "SAJAG is an independent, Bangla-first scam verification and awareness initiative—it is not a government agency."}
        </p>
      </header>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <ShieldCheck
              className="h-5 w-5 text-secondary"
              aria-hidden="true"
            />
            <span>
              {locale === "bn"
                ? "চারটি ফলাফলের অর্থ"
                : "What the Four Verdicts Mean"}
            </span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border-muted p-3 text-sm">
              <Badge variant="scam">
                {locale === "bn" ? "প্রতারণার উচ্চ ঝুঁকি" : "Likely scam"}
              </Badge>
              <p className="mt-2 text-text-secondary">
                {locale === "bn"
                  ? "একাধিক শক্তিশালী প্রতারণার লক্ষণ পাওয়া গেছে।"
                  : "Strong fraud indicators observed."}
              </p>
            </div>
            <div className="rounded-lg border border-border-muted p-3 text-sm">
              <Badge variant="suspicious">
                {locale === "bn" ? "সন্দেহজনক" : "Suspicious"}
              </Badge>
              <p className="mt-2 text-text-secondary">
                {locale === "bn"
                  ? "সতর্কতামূলক লক্ষণ আছে; আলাদাভাবে যাচাই করুন।"
                  : "Warning signs found; verify independently."}
              </p>
            </div>
            <div className="rounded-lg border border-border-muted p-3 text-sm">
              <Badge variant="clear">
                {locale === "bn"
                  ? "কোনো ঝুঁকির চিহ্ন পাওয়া যায়নি"
                  : "No red flags found"}
              </Badge>
              <p className="mt-2 text-text-secondary">
                {locale === "bn"
                  ? "পরিচিত ঝুঁকি মেলেনি, তবে নিরাপদ হওয়ার নিশ্চয়তা নয়।"
                  : "No known markers found—not a guarantee of safety."}
              </p>
            </div>
            <div className="rounded-lg border border-border-muted p-3 text-sm">
              <Badge variant="unknown">
                {locale === "bn" ? "নিশ্চিত হওয়া যায়নি" : "Can't tell"}
              </Badge>
              <p className="mt-2 text-text-secondary">
                {locale === "bn"
                  ? "পর্যাপ্ত তথ্য না থাকায় সিদ্ধান্ত নেওয়া যায়নি।"
                  : "Insufficient context to assess reliably."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <section id="faq" className="space-y-3">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-foreground">
          <HelpCircle className="h-5 w-5 text-primary" aria-hidden="true" />
          <span>
            {locale === "bn"
              ? "সাধারণ জিজ্ঞাসা (FAQ)"
              : "Frequently Asked Questions"}
          </span>
        </h2>
        <div className="space-y-2.5">
          {faqs.map((item, idx) => (
            <details
              key={idx}
              className="rounded-xl border border-border-muted bg-surface px-4 py-3 text-sm"
            >
              <summary className="flex cursor-pointer items-center justify-between font-semibold text-foreground">
                <span>{locale === "bn" ? item.qBn : item.qEn}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2.5 border-t border-border-muted pt-2.5 text-text-secondary">
                {locale === "bn" ? item.aBn : item.aEn}
              </p>
            </details>
          ))}
        </div>
      </section>

      <Alert variant="info" role="note">
        <PhoneCall className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold">
            {locale === "bn"
              ? "অনুমোদিত জরুরি সহায়তা মাধ্যম"
              : "Approved Official Help Channels"}
          </p>
          <p>
            {locale === "bn"
              ? "জাতীয় জরুরি সেবা: ৯৯৯ • বিকাশ: ১৬২৪৭ • নগদ: ১৬১৬৭ • সরকারি পোর্টাল: scamcheck.gov.bd"
              : "National Emergency: 999 • bKash: 16247 • Nagad: 16167 • Official portal: scamcheck.gov.bd"}
          </p>
          <p className="pt-1 text-xs">
            <Link href="/privacy" className="font-semibold underline">
              {locale === "bn" ? "গোপনীয়তা কেন্দ্র দেখুন" : "View Privacy Centre"}
            </Link>
          </p>
        </div>
      </Alert>
    </div>
  );
}
