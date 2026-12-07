"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, ShieldAlert } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";

export default function WhatToDoPage() {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  const scenarios = [
    {
      id: "suspicious-msg",
      titleBn: "১. সন্দেহজনক মেসেজ বা লিংক পেলে",
      titleEn: "1. If you received a suspicious message or link",
      stepsBn: [
        "তাৎক্ষণিক উত্তর দেবেন না এবং কোনো লিংকে ক্লিক করবেন না।",
        "প্রেরককে অফিশিয়াল অ্যাপ বা ওয়েবসাইট থেকে আলাদাভাবে যাচাই করুন।",
        "সজাগে (/check/message বা /check/url) পরীক্ষা করে দেখতে পারেন।",
      ],
      stepsEn: [
        "Do not reply immediately or click unfamiliar links.",
        "Verify the claimed sender via an official app or verified helpline.",
        "Check the message or URL in SAJAG (/check/message or /check/url).",
      ],
    },
    {
      id: "shared-otp",
      titleBn: "২. ভুলবশত OTP বা PIN শেয়ার করে ফেললে",
      titleEn: "2. If you already shared an OTP or PIN",
      stepsBn: [
        "অবিলম্বে আপনার ব্যাংক বা MFS প্রতিষ্ঠানের অফিশিয়াল হেল্পলাইনে কল করুন।",
        "দ্রুত পিন বা পাসওয়ার্ড পরিবর্তন করুন এবং অ্যাকাউন্ট লক করার অনুরোধ করুন।",
        "সকল লেনদেনের স্ক্রিনশট ও বার্তা সংরক্ষণ করুন।",
      ],
      stepsEn: [
        "Contact your bank or MFS provider immediately through their official helpline.",
        "Change your PIN/password right away and request temporary account protection.",
        "Preserve transaction references and communication screenshots.",
      ],
    },
    {
      id: "sent-money",
      titleBn: "৩. টাকা পাঠিয়ে ফেললে",
      titleEn: "3. If you already transferred money",
      stepsBn: [
        "সাথে সাথে প্রেরক ব্যাংক বা MFS সেবাদাতাকে লেনদেন আইডিসহ জানান।",
        "প্রয়োজনে নিকটস্থ থানায় জিডি বা আইনশৃঙ্খলা বাহিনীর সহায়তা নিন।",
        "টাকা ফেরত এনে দেওয়ার প্রলোভন দেখানো কোনো অচেনা 'রিকভারি এজেন্ট'-কে টাকা দেবেন না।",
      ],
      stepsEn: [
        "Notify your sending bank or MFS provider immediately with the transaction ID.",
        "File an official complaint with relevant authorities where appropriate.",
        "Beware of anyone promising guaranteed fund recovery for an upfront fee.",
      ],
    },
    {
      id: "apk-app",
      titleBn: "৪. সন্দেহজনক অ্যাপ (APK) বা রিমোট-অ্যাক্সেস অ্যাপ ইনস্টল করলে",
      titleEn: "4. If you installed a suspicious APK or remote-access app",
      stepsBn: [
        "অ্যাপটি ব্যবহার বন্ধ করুন এবং কোনো পিন বা পাসওয়ার্ড দেবেন না।",
        "অ্যাপটি আনইনস্টল করুন এবং প্রয়োজনে ফোনের নিরাপত্তা পরীক্ষা করুন।",
      ],
      stepsEn: [
        "Stop using the app immediately and do not enter credentials.",
        "Uninstall the suspicious app and review your financial accounts from a trusted device.",
      ],
    },
    {
      id: "social-compromise",
      titleBn: "৫. সোশ্যাল মিডিয়া অ্যাকাউন্ট হ্যাক হলে",
      titleEn: "5. If your social-media account was compromised",
      stepsBn: [
        "সংশ্লিষ্ট প্ল্যাটফর্মের অফিশিয়াল অ্যাকাউন্ট রিকভারি প্রক্রিয়া ব্যবহার করুন।",
        "সংযুক্ত ইমেইলের পাসওয়ার্ড বদলান এবং পরিচিতদের সতর্ক করুন।",
      ],
      stepsEn: [
        "Use the platform's official account-recovery flow and revoke unfamiliar sessions.",
        "Secure your linked email and warn contacts against impersonation requests.",
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <Link
        href="/learn"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {isBn ? "সচেতনতা কেন্দ্রে ফিরে যান" : "Back to Awareness Centre"}
      </Link>

      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-primary">
          {isBn
            ? "প্রতারণার মুখোমুখি হলে করণীয়"
            : "What to Do If You Encounter a Scam"}
        </h1>
        <p className="text-sm text-text-secondary">
          {isBn
            ? "ঘটনা ঘটার পর দ্রুত ও নিরাপদ পদক্ষেপ নিতে নিচের নির্দেশনা অনুসরণ করুন।"
            : "Follow these calm, practical steps depending on what happened."}
        </p>
      </header>

      <Alert variant="danger" role="note">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="text-xs font-medium">
          {isBn
            ? "জরুরি ঘোষণা: সজাগ কোনো লেনদেন বাতিল বা হারানো টাকা ফেরত আনতে পারে না। আর্থিক সুরক্ষার জন্য সরাসরি আপনার ব্যাংক বা এমএফএস সেবাদাতার অফিশিয়াল চ্যানেলে যোগাযোগ করুন।"
            : "Important: SAJAG cannot reverse transactions or recover lost funds. Contact your bank or MFS provider directly for urgent account protection."}
        </p>
      </Alert>

      <div className="space-y-4">
        {scenarios.map((sc) => (
          <Card key={sc.id}>
            <CardContent className="space-y-2 p-5">
              <h2 className="text-base font-bold text-foreground">
                {isBn ? sc.titleBn : sc.titleEn}
              </h2>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {(isBn ? sc.stepsBn : sc.stepsEn).map((st, idx) => (
                  <li key={idx}>{st}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <Alert variant="info" role="note">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="text-xs">
          {isBn
            ? "ঘটনাটি অন্যদের সতর্ক করতে সাহায্য করলে বেনামে রিপোর্ট (/report) করতে পারেন।"
            : "When safe to do so, you may also submit an anonymised report (/report)."}
        </p>
      </Alert>
    </div>
  );
}
