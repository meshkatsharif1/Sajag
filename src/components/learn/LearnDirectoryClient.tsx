"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  HelpCircle,
  LifeBuoy,
  Search,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";
import { cn } from "@/lib/utils/cn";
import type {
  AwarenessArticle,
  AwarenessContentType,
} from "@/server/awareness/types";
import type { ScamAlertItem } from "@/server/intelligence/types";

interface LearnDirectoryClientProps {
  articles: AwarenessArticle[];
  alerts: ScamAlertItem[];
}

const CONTENT_TYPE_LABELS: Record<
  AwarenessContentType,
  { bn: string; en: string }
> = {
  scam_category: { bn: "প্রতারণার ধরন", en: "Scam Type" },
  safety_guide: { bn: "সুরক্ষা গাইড", en: "Safety Guide" },
  explainer: { bn: "কীভাবে কাজ করে", en: "How Scams Work" },
  incident_response: { bn: "জরুরি করণীয়", en: "Incident Response" },
};

export function LearnDirectoryClient({
  articles,
  alerts,
}: LearnDirectoryClientProps) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const [query, setQuery] = useState("");
  const [contentType, setContentType] = useState<AwarenessContentType | "all">(
    "all",
  );

  const q = query.trim().toLowerCase();
  const filtered = articles.filter((art) => {
    if (contentType !== "all" && art.contentType !== contentType) return false;
    if (q) {
      const hay =
        `${art.titleBn} ${art.titleEn} ${art.summaryBn} ${art.summaryEn} ${art.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filters: Array<{
    id: AwarenessContentType | "all";
    bn: string;
    en: string;
  }> = [
    { id: "all", bn: "সব গাইড", en: "All" },
    { id: "scam_category", bn: "প্রতারণার ধরন", en: "Scam Types" },
    { id: "safety_guide", bn: "সুরক্ষা গাইড", en: "Safety Guides" },
    { id: "explainer", bn: "কীভাবে কাজ করে", en: "How Scams Work" },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <header className="space-y-3 rounded-2xl border border-border bg-muted/30 p-6">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          {isBn
            ? "প্রতারণা আপনার কাছে পৌঁছানোর আগেই চিনে নিন"
            : "Learn to Recognise Scams Before They Reach You"}
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          {isBn
            ? "বাংলাদেশ-কেন্দ্রিক সাধারণ অনলাইন প্রতারণা, সতর্কতা সংকেত এবং নিজেকে ও পরিবারকে সুরক্ষিত রাখার ব্যবহারিক উপায় জানুন।"
            : "Understand common online scams, recognise manipulation signs, and learn practical ways to protect your money and personal information."}
        </p>
        <div className="flex flex-wrap gap-3 pt-2 text-xs font-semibold">
          <Link
            href="/learn/what-to-do"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 hover:bg-muted"
          >
            <LifeBuoy className="h-4 w-4 text-red-700" aria-hidden="true" />
            {isBn ? "প্রতারণার শিকার হলে কী করবেন" : "What to Do If Scammed"}
          </Link>
          <Link
            href="/learn/quizzes"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 hover:bg-muted"
          >
            <Sparkles className="h-4 w-4 text-amber-700" aria-hidden="true" />
            {isBn ? "ইন্টারেক্টিভ কুইজ" : "Interactive Quizzes"}
          </Link>
          <Link
            href="/learn/glossary"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 hover:bg-muted"
          >
            <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
            {isBn ? "শব্দকোষ (Glossary)" : "Safety Glossary"}
          </Link>
          <Link
            href="/learn/faq"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 hover:bg-muted"
          >
            <HelpCircle className="h-4 w-4 text-primary" aria-hidden="true" />
            {isBn ? "সাধারণ প্রশ্নোত্তর (FAQ)" : "FAQ"}
          </Link>
        </div>
      </header>

      {alerts.length > 0 && (
        <section
          aria-label={isBn ? "সাম্প্রতিক সতর্কতা" : "Latest scam alerts"}
          className="space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">
              {isBn ? "সাম্প্রতিক যাচাইকৃত সতর্কতা" : "Latest Verified Scam Alerts"}
            </h2>
            <Link
              href="/intelligence"
              className="text-xs font-semibold underline"
            >
              {isBn ? "সব দেখুন" : "View directory"}
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {alerts.map((al) => (
              <Card key={al.id} className="border-amber-300 bg-amber-50/40">
                <CardContent className="space-y-1.5 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    {isBn ? al.titleBn : al.titleEn}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isBn ? al.summaryBn : al.summaryEn}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section
        aria-label={isBn ? "জ্ঞানকোষ অনুসন্ধান" : "Knowledge base"}
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label={isBn ? "গাইড খুঁজুন" : "Search awareness guides"}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isBn ? "OTP, বিকাশ, চাকরি বা লিংক খুঁজুন..." : "Search guides..."
              }
              className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={contentType === f.id}
                onClick={() => setContentType(f.id)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium",
                  contentType === f.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-muted",
                )}
              >
                {isBn ? f.bn : f.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((art) => (
            <Card
              key={art.id}
              className="hover:border-primary/50 transition-colors"
            >
              <CardContent className="space-y-2 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                    {isBn
                      ? (CONTENT_TYPE_LABELS[art.contentType]?.bn ??
                        art.contentType)
                      : (CONTENT_TYPE_LABELS[art.contentType]?.en ??
                        art.contentType)}
                  </span>
                  <span>
                    {isBn
                      ? `হালনাগাদ: ${art.lastReviewedAt}`
                      : `Reviewed: ${art.lastReviewedAt}`}
                  </span>
                </div>
                <h3 className="text-base font-bold text-foreground">
                  <Link href={`/learn/${art.slug}`} className="hover:underline">
                    {isBn ? art.titleBn : art.titleEn}
                  </Link>
                </h3>
                <p className="text-xs text-muted-foreground">
                  {isBn ? art.summaryBn : art.summaryEn}
                </p>
                <Link
                  href={`/learn/${art.slug}`}
                  className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-primary underline"
                >
                  {isBn ? "বিস্তারিত পড়ুন" : "Read guide"}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
