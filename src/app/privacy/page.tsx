"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";

export default function PrivacyPage() {
  const { locale } = useLocale();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          {locale === "bn"
            ? "গোপনীয়তা ও তথ্য সুরক্ষা কেন্দ্র"
            : "Privacy & Data Protection Centre"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {locale === "bn"
            ? "প্রোটোটাইপ খসড়া নীতি • ব্যক্তিগত তথ্য সুরক্ষা আইন, ২০২৬-এর আলোকে পরিকল্পিত"
            : "Prototype Policy Copy • Designed for alignment with Bangladesh Personal Data Protection Act, 2026"}
        </p>
      </header>

      <Alert variant="info" role="note">
        <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>
          {locale === "bn"
            ? "এই প্রোটোটাইপ সংস্করণে আপনার লেখা কোনো সার্ভারে বা ডেটাবেসে সংরক্ষণ করা হয় না।"
            : "In this interactive prototype, none of your inputs are transmitted to or stored on a live server."}
        </p>
      </Alert>

      <Card>
        <CardContent className="space-y-4 pt-6 text-sm text-text-secondary">
          <section className="space-y-1.5">
            <h2 className="text-base font-semibold text-foreground">
              {locale === "bn"
                ? "১. আমরা কী সংগ্রহ করি না"
                : "1. What We Do Not Collect"}
            </h2>
            <p>
              {locale === "bn"
                ? "সাধারণ যাচাইয়ের জন্য কোনো অ্যাকাউন্ট, নাম, NID বা ফোন নম্বর নেওয়া হয় না। ব্যবহারকারীকে নিজের PIN বা OTP না দেওয়ার জন্য স্পষ্টভাবে সতর্ক করা হয়।"
                : "Anonymous checking requires no account, name, NID, or phone number. Users are warned never to paste personal PINs or OTPs."}
            </p>
          </section>

          <section className="space-y-1.5 border-t border-border-muted pt-4">
            <h2 className="text-base font-semibold text-foreground">
              {locale === "bn"
                ? "২. যাচাই ও রিপোর্ট প্রক্রিয়া"
                : "2. Checking & Reporting Architecture"}
            </h2>
            <p>
              {locale === "bn"
                ? "অনুমোদিত আর্কিটেকচার অনুযায়ী, মেসেজ যাচাই মেমোরিতে সম্পন্ন হয় (Cache-Control: no-store) এবং প্রেরিত রিপোর্টগুলো জনসমক্ষে প্রকাশের আগে মডারেশন যাচাই ও PII মাস্কিং করা হয়।"
                : "Per the approved architecture, message checks run transiently (no-store), and user reports undergo server-side PII masking and moderator review before any indicator is used."}
            </p>
          </section>

          <p className="pt-2">
            <Link href="/" className="font-semibold text-primary underline">
              {locale === "bn" ? "চেকারে ফিরে যান" : "Return to Checker"}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
