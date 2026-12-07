"use client";

import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";
import type { PublicIntelligenceItem } from "@/server/intelligence/types";

interface IndicatorDetailClientProps {
  item: PublicIntelligenceItem | null;
}

export function IndicatorDetailClient({ item }: IndicatorDetailClientProps) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  if (!item) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-10 sm:px-6">
        <h1 className="text-xl font-bold text-foreground">
          {isBn ? "তথ্যটি পাওয়া যায়নি" : "Indicator Not Found"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isBn
            ? "এই ইন্ডিকেটরটি মেয়াদোত্তীর্ণ, প্রত্যাহৃত বা প্রকাশিত নয়।"
            : "This indicator is expired, revoked, or not publicly available."}
        </p>
        <Link href="/intelligence" className="text-sm font-semibold underline">
          {isBn ? "ডিরেক্টরিতে ফিরে যান" : "Back to Intelligence Directory"}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-6">
      <Link
        href="/intelligence"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {isBn ? "ডিরেক্টরিতে ফিরে যান" : "Back to Directory"}
      </Link>

      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-900">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {isBn ? "যাচাইকৃত (Verified)" : "Verified Indicator"}
            </span>
            <span className="font-mono text-muted-foreground">
              {item.indicatorType} · {item.category}
            </span>
          </div>
          <h1 className="text-xl font-bold text-foreground">
            {isBn ? item.titleBn : item.titleEn}
          </h1>
          <p className="text-sm text-foreground">
            {isBn ? item.summaryBn : item.summaryEn}
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">
              {isBn ? "কী কী লক্ষণ খেয়াল রাখবেন" : "What to watch for"}
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
              {(isBn ? item.watchForBn : item.watchForEn).map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">
              {isBn ? "নিরাপত্তা পরামর্শ" : "Protective actions"}
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-sm text-foreground">
              {(isBn ? item.actionsBn : item.actionsEn).map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          </section>

          <div className="grid gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground sm:grid-cols-3">
            <div>
              <strong>{isBn ? "প্রথম শনাক্ত: " : "First observed: "}</strong>
              {item.firstObservedAt.slice(0, 10)}
            </div>
            <div>
              <strong>{isBn ? "সর্বশেষ যাচাই: " : "Last verified: "}</strong>
              {item.lastVerifiedAt.slice(0, 10)}
            </div>
            <div>
              <strong>{isBn ? "প্রকাশ: " : "Published: "}</strong>
              {item.publishedAt.slice(0, 10)}
            </div>
          </div>

          <Alert variant="info" role="note">
            <p className="text-xs">
              {isBn
                ? "সীমাবদ্ধতা: ডোমেইন বা প্যাটার্নের ব্যবহার সময়ের সাথে পরিবর্তিত হতে পারে। কোনো তথ্য ভুল মনে হলে সংশোধন অনুরোধ করুন।"
                : "Limitation: Domain ownership and threat patterns can change over time. Submit a correction request if this record appears outdated or inaccurate."}
            </p>
          </Alert>

          <div className="flex flex-wrap gap-4 text-xs font-semibold">
            <Link
              href={`/intelligence/correction?id=${encodeURIComponent(item.id)}`}
              className="underline"
            >
              {isBn ? "সংশোধন বা আপিল অনুরোধ" : "Request Correction / Appeal"}
            </Link>
            <Link href="/learn" className="underline">
              {isBn ? "সচেতনতা গাইড" : "Awareness Guides"}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
