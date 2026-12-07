"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  Flag,
  Gift,
  HelpCircle,
  Info,
  KeyRound,
  Landmark,
  Link2,
  Lock,
  MessageSquareText,
  Package,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { CheckerWorkspace } from "@/components/checker/checker-workspace";
import { VerificationPipelineVisual } from "@/components/home/VerificationPipelineVisual";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/localization/context";
import { cn } from "@/lib/utils/cn";
import type { VerdictType } from "@/types/prototype";

export function HeroSection() {
  const { t } = useLocale();
  const [hasResult, setHasResult] = useState(false);

  return (
    <section className="sajag-editorial-navy border-b border-white/10 text-white">
      <div
        className={cn(
          "mx-auto max-w-6xl px-4 sm:px-6",
          hasResult
            ? "py-8 sm:py-10"
            : "grid items-start gap-8 py-10 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:py-14",
        )}
      >
        {/* Left editorial & product-storytelling column (State A only) */}
        {!hasResult && (
          <div className="space-y-5 lg:col-span-6 lg:pt-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-teal-200">
              <ShieldCheck
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.6rem] lg:leading-[1.18]">
              {t.hero.headline}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-200">
              {t.hero.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="secondary" size="lg" asChild>
                <Link href="/check/message">
                  <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                  {t.hero.primaryCta}
                </Link>
              </Button>

              <Button
                variant="outline"
                size="lg"
                asChild
                className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/learn">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  {t.hero.learnCta}
                </Link>
              </Button>
            </div>

            <div className="pt-0.5">
              <Link
                href="/check/url"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-200 underline decoration-teal-200/40 underline-offset-4 transition-colors hover:text-white"
              >
                <Link2 className="h-4 w-4" aria-hidden="true" />
                {t.hero.secondaryCta}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <VerificationPipelineVisual />
          </div>
        )}

        {/* Signature Checker Workbench (State A: right 6 cols; State B: full width) */}
        <div className={hasResult ? "w-full" : "lg:col-span-6"}>
          <CheckerWorkspace onResultChange={setHasResult} />
        </div>
      </div>
    </section>
  );
}

const STEP_ICONS = [ClipboardCheck, Lock, FileSearch, ShieldCheck];

export function HowItWorksSection() {
  const { locale, t } = useLocale();
  const isBn = locale === "bn";

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="border-b border-border-muted bg-surface-muted py-12 sm:py-16"
    >
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Editorial left column */}
        <div className="space-y-5 lg:col-span-5">
          <div className="space-y-2.5">
            <h2
              id="how-it-works-heading"
              className="text-2xl font-bold tracking-tight text-primary sm:text-3xl"
            >
              {t.howItWorks.heading}
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
              {t.howItWorks.subheading}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
              {isBn ? "গোপনীয়তা ও স্বচ্ছতা" : "Privacy & Transparency"}
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-text-secondary">
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                  aria-hidden="true"
                />
                <span>
                  {isBn
                    ? "যাচাইয়ের জন্য কোনো অ্যাকাউন্ট বা লগইনের প্রয়োজন নেই।"
                    : "No account or login is required to check a message or link."}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                  aria-hidden="true"
                />
                <span>
                  {isBn
                    ? "শনাক্ত হওয়া PIN, OTP বা NID নম্বর বিশ্লেষণের আগেই বাদ দেওয়া হয়।"
                    : "Detected PIN, OTP, or NID patterns are redacted before evaluation."}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                  aria-hidden="true"
                />
                <span>
                  {isBn
                    ? "অনিশ্চিত ফলাফলের ক্ষেত্রে কারণ ও সীমাবদ্ধতা স্পষ্টভাবে জানানো হয়।"
                    : "Every result shows plain-language reasons alongside clear limitations."}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Connected 4-step editorial rail */}
        <div className="lg:col-span-7">
          <ol className="relative space-y-6 border-l-2 border-border pl-6 sm:pl-8">
            {t.howItWorks.steps.map((step, idx) => {
              const Icon =
                STEP_ICONS[idx % STEP_ICONS.length] ?? ClipboardCheck;
              return (
                <li key={step.num} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[37px] top-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface-muted bg-primary text-xs font-bold text-white sm:-left-[45px] sm:h-8 sm:w-8"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="space-y-1 pb-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-secondary">
                        0{step.num}
                      </span>
                      <h3 className="text-base font-semibold text-foreground sm:text-lg">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-text-secondary">
                      {step.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

const VERDICT_META: Record<
  VerdictType,
  {
    variant: "scam" | "suspicious" | "clear" | "unknown";
    accentBar: string;
    Icon: typeof ShieldAlert;
  }
> = {
  likely_scam: {
    variant: "scam",
    accentBar: "bg-[var(--verdict-scam-border)]",
    Icon: ShieldAlert,
  },
  suspicious: {
    variant: "suspicious",
    accentBar: "bg-[var(--verdict-suspicious-border)]",
    Icon: AlertTriangle,
  },
  no_red_flags_found: {
    variant: "clear",
    accentBar: "bg-[var(--verdict-clear-border)]",
    Icon: Info,
  },
  cant_tell: {
    variant: "unknown",
    accentBar: "bg-[var(--verdict-unknown-border)]",
    Icon: HelpCircle,
  },
};

export function VerdictExplanationSection() {
  const { locale, t } = useLocale();
  const isBn = locale === "bn";

  return (
    <section
      aria-labelledby="verdicts-heading"
      className="border-b border-border-muted bg-background py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl space-y-7 px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="space-y-2 lg:col-span-6">
            <h2
              id="verdicts-heading"
              className="text-2xl font-bold tracking-tight text-primary sm:text-3xl"
            >
              {t.verdictsExplain.heading}
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
              {t.verdictsExplain.subheading}
            </p>
          </div>

          <div className="lg:col-span-6">
            <Alert variant="warning" role="note">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="font-semibold">
                  {t.verdictsExplain.disclaimerTitle}
                </p>
                <p>{t.verdictsExplain.disclaimerBody}</p>
              </div>
            </Alert>
          </div>
        </div>

        {/* Unified architectural 2x2 verdict ledger */}
        <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-xs md:grid md:grid-cols-2">
          {t.verdictsExplain.items.map((item, idx) => {
            const meta = VERDICT_META[item.key];
            const Icon = meta.Icon;
            const isLeftCol = idx % 2 === 0;
            const isTopRow = idx < 2;

            return (
              <div
                key={item.key}
                className={cn(
                  "relative flex flex-col justify-between gap-4 p-5 sm:p-6",
                  isLeftCol && "md:border-r md:border-border-muted",
                  isTopRow
                    ? "border-b border-border-muted"
                    : "border-b border-border-muted md:border-b-0",
                  idx === 3 && "border-b-0",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-y-5 left-0 w-1 rounded-r",
                    meta.accentBar,
                  )}
                />
                <div className="space-y-2.5 pl-2">
                  <Badge variant={meta.variant}>
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Badge>
                  <p className="text-sm leading-relaxed text-foreground">
                    {item.desc}
                  </p>
                </div>
                <p className="pl-2 text-xs font-medium leading-relaxed text-text-secondary sm:text-sm">
                  <span className="font-semibold text-primary">
                    {isBn ? "করণীয়: " : "What to do: "}
                  </span>
                  {item.action}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const SCAM_ICONS = [
  Smartphone,
  KeyRound,
  Gift,
  Briefcase,
  Link2,
  Package,
  Landmark,
];

export function CommonScamsSection() {
  const { locale, t } = useLocale();
  const isBn = locale === "bn";
  const [activeIndex, setActiveIndex] = useState(0);

  const items = t.commonScams.items;
  const activeScam = items[activeIndex] ?? items[0];

  return (
    <section
      aria-labelledby="common-scams-heading"
      className="border-b border-border-muted bg-surface py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl space-y-7 px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2">
            <h2
              id="common-scams-heading"
              className="text-2xl font-bold tracking-tight text-primary sm:text-3xl"
            >
              {t.commonScams.heading}
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
              {t.commonScams.subheading}
            </p>
          </div>
          <Button variant="outline" size="sm" asChild className="self-start">
            <Link href="/learn">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {t.commonScams.cta}
            </Link>
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Interactive list of Bangladesh-relevant scam patterns */}
          <ul className="divide-y divide-border-muted overflow-hidden rounded-xl border border-border bg-background/50 lg:col-span-7">
            {items.map((scam, idx) => {
              const Icon = SCAM_ICONS[idx % SCAM_ICONS.length] ?? Smartphone;
              const isActive = idx === activeIndex;

              return (
                <li key={scam.title}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "flex w-full items-start gap-3.5 px-4 py-3.5 text-left transition-colors sm:px-5",
                      isActive ? "bg-surface shadow-xs" : "hover:bg-surface/70",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                        isActive
                          ? "bg-primary text-white"
                          : "bg-surface-muted text-primary",
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground sm:text-base">
                          {scam.title}
                        </span>
                        <span className="rounded bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                          {scam.signal}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-text-secondary">
                        {scam.desc}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Specimen preview panel */}
          {activeScam && (
            <div className="rounded-xl border border-border bg-surface-muted p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
                    {isBn
                      ? "বাস্তবসম্মত নমুনা বার্তা"
                      : "Realistic Pattern Specimen"}
                  </span>
                  <Badge variant="suspicious">{activeScam.signal}</Badge>
                </div>

                <h3 className="text-lg font-semibold text-primary">
                  {activeScam.title}
                </h3>

                <div className="rounded-lg border border-border bg-surface p-4">
                  <p className="font-mono text-xs leading-relaxed text-foreground sm:text-sm">
                    {activeScam.example}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-text-secondary">
                  {activeScam.desc}
                </p>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {isBn
                    ? "এটি শিক্ষামূলক কাল্পনিক নমুনা। কোনো প্রকৃত প্রতিষ্ঠানকে প্রতারক হিসেবে চিহ্নিত করা হচ্ছে না।"
                    : "Fictional educational specimen illustrating common tactics—never an accusation against a legitimate service."}
                </p>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Button variant="secondary" size="sm" asChild>
                    <Link href="/check/message">
                      {isBn ? "মেসেজ চেক করে দেখুন" : "Try checking a message"}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/learn">
                      {isBn ? "বিস্তারিত গাইড" : "Read full guides"}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function ReportAndPrivacySections() {
  const { t } = useLocale();

  return (
    <section className="border-b border-border-muted bg-surface-muted py-12 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-2 md:gap-12">
        {/* Report a suspected scam */}
        <div className="flex flex-col justify-between gap-6 rounded-xl border border-border bg-surface p-6 shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center gap-3 font-bold text-primary">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
                <Flag className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-xl">{t.reportCallout.heading}</h2>
            </div>
            <p className="text-sm leading-relaxed text-text-secondary">
              {t.reportCallout.body}
            </p>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-text-secondary">
              {t.reportCallout.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
          <Button variant="secondary" asChild className="self-start">
            <Link href="/report">
              {t.reportCallout.cta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {/* Privacy and responsible use */}
        <div className="flex flex-col justify-between gap-6 rounded-xl border border-border bg-surface p-6 shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center gap-3 font-bold text-primary">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-xl">{t.privacyTrust.heading}</h2>
            </div>
            <ul className="space-y-2.5 text-sm leading-relaxed text-text-secondary">
              {t.privacyTrust.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                    aria-hidden="true"
                  />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <Button variant="outline" asChild className="self-start">
            <Link href="/privacy">{t.privacyTrust.cta}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function FinalCTASection() {
  const { t } = useLocale();

  return (
    <section className="sajag-editorial-navy border-t border-white/10 py-12 text-white sm:py-14">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t.finalCta.heading}
          </h2>
          <p className="text-sm text-slate-200 sm:text-base">
            {t.finalCta.body}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" size="lg" asChild>
            <Link href="/check/message">{t.finalCta.primary}</Link>
          </Button>
          <Button
            variant="outline"
            size="lg"
            asChild
            className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/learn">{t.finalCta.secondary}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
