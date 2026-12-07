"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";
import type { FaqItem } from "@/server/awareness/types";

export function FaqClient({ faqs }: { faqs: FaqItem[] }) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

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
          {isBn ? "সাধারণ প্রশ্নোত্তর (FAQ)" : "Frequently Asked Questions"}
        </h1>
      </header>

      <div className="space-y-3">
        {faqs.map((faq) => (
          <Card key={faq.id}>
            <CardContent className="space-y-2 p-5">
              <h2 className="text-base font-bold text-foreground">
                {isBn ? faq.questionBn : faq.questionEn}
              </h2>
              <p className="text-sm text-muted-foreground">
                {isBn ? faq.answerBn : faq.answerEn}
              </p>
              <Link
                href={faq.relatedHref}
                className="inline-block text-xs font-semibold underline"
              >
                {isBn ? "সংশ্লিষ্ট পাতা দেখুন" : "Learn more"}
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
