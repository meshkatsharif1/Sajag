"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";
import type { AwarenessArticle } from "@/server/awareness/types";

export function LearnArticleClient({
  guide,
}: {
  guide: AwarenessArticle | null;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  if (!guide) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-10 sm:px-6">
        <h1 className="text-xl font-bold text-foreground">
          {isBn ? "গাইডটি পাওয়া যায়নি" : "Guide Not Found"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isBn
            ? "এই গাইডটি প্রকাশিত নয় অথবা সরানো হয়েছে।"
            : "This guide is unavailable or not yet published."}
        </p>
        <Link href="/learn" className="text-sm font-semibold underline">
          {isBn ? "সচেতনতা কেন্দ্রে ফিরে যান" : "Back to Awareness Centre"}
        </Link>
      </div>
    );
  }

  const how = isBn ? guide.howItWorksBn : guide.howItWorksEn;
  const flags = isBn ? guide.redFlagsBn : guide.redFlagsEn;
  const actions = isBn ? guide.actionsBn : guide.actionsEn;

  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <Link
        href="/learn"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{isBn ? "সব গাইডে ফিরুন" : "Back to Awareness Centre"}</span>
      </Link>

      <header className="space-y-2">
        <span className="font-mono text-xs text-muted-foreground">
          {guide.contentType} ·{" "}
          {isBn ? "সর্বশেষ পর্যালোচনা: " : "Last reviewed: "}
          {guide.lastReviewedAt}
        </span>
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          {isBn ? guide.titleBn : guide.titleEn}
        </h1>
        <p className="text-base text-text-secondary">
          {isBn ? guide.summaryBn : guide.summaryEn}
        </p>
      </header>

      <Alert variant="warning" role="note">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="text-sm font-medium">
          {isBn ? guide.fictionalExampleBn : guide.fictionalExampleEn}
        </p>
      </Alert>

      <Card>
        <CardContent className="space-y-5 pt-6">
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-foreground">
              {isBn ? "কীভাবে এটি কাজ করে" : "How this works"}
            </h2>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-text-secondary">
              {how.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-foreground">
              {isBn ? "সতর্কতা সংকেত" : "Common warning signs"}
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-text-secondary">
              {flags.map((flag, i) => (
                <li key={i}>{flag}</li>
              ))}
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-foreground">
              {isBn ? "সুরক্ষিত থাকার উপায়" : "Practical steps"}
            </h2>
            <ul className="space-y-1.5 text-sm text-foreground">
              {actions.map((act, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </section>

          <footer className="border-t border-border pt-3 text-xs text-muted-foreground">
            {isBn ? "সূত্র: " : "References: "}
            {guide.references.join(", ")}
          </footer>
        </CardContent>
      </Card>
    </article>
  );
}
