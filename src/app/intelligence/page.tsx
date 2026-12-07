"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, BookOpen, Search, ShieldCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/api/client";
import { useLocale } from "@/lib/localization/context";
import type {
  IndicatorType,
  PublicIntelligenceItem,
  ScamAlertItem,
} from "@/server/intelligence/types";

interface IntelligenceResponse {
  items: PublicIntelligenceItem[];
  total: number;
  alerts: ScamAlertItem[];
}

export default function IntelligenceDirectoryPage() {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const [query, setQuery] = useState("");
  const [indicatorType, setIndicatorType] = useState<IndicatorType | "all">(
    "all",
  );
  const [items, setItems] = useState<PublicIntelligenceItem[]>([]);
  const [alerts, setAlerts] = useState<ScamAlertItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (indicatorType !== "all") params.set("type", indicatorType);
        const data = await apiRequest<IntelligenceResponse>(
          `/api/v1/intelligence?${params.toString()}`,
        );
        if (!cancelled) {
          setItems(data.items);
          setAlerts(data.alerts);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [query, indicatorType]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          {isBn
            ? "থ্রেট ইন্টেলিজেন্স ও যাচাইকৃত সতর্কতা ডিরেক্টরি"
            : "Verified Threat Intelligence Directory"}
        </h1>
        <p className="text-sm text-text-secondary">
          {isBn
            ? "অনুমোদিত মডারেটরদের দ্বারা যাচাইকৃত প্রতারণার ধরন, ফিশিং ডোমেইন এবং জনসচেতনতামূলক সতর্কতা অনুসন্ধান করুন।"
            : "Search verified scam patterns, phishing domains, and public impersonation advisories reviewed by SAJAG."}
        </p>
      </header>

      <Alert variant="warning" role="note">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="text-xs font-medium">
          {isBn
            ? "গুরুত্বপূর্ণ: সজাগ ডিরেক্টরিতে কোনো নম্বর, লিংক বা ডোমেইন না থাকা মানেই সেটি বৈধ বা নিরাপদ হওয়ার প্রমাণ নয়।"
            : "Important: Not finding an indicator in SAJAG does not prove that a phone number, message, domain, or organisation is legitimate."}
        </p>
      </Alert>

      {alerts.length > 0 && (
        <section
          aria-label={isBn ? "সাম্প্রতিক সতর্কতা" : "Public scam alerts"}
          className="space-y-3"
        >
          <h2 className="text-base font-semibold text-foreground">
            {isBn ? "সাম্প্রতিক যাচাইকৃত সতর্কতা" : "Recent Public Scam Alerts"}
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {alerts.map((al) => (
              <Card key={al.id} className="border-amber-300 bg-amber-50/40">
                <CardContent className="space-y-2 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-900">
                      {isBn ? "যাচাইকৃত সতর্কতা" : "Verified Alert"}
                    </span>
                    <span>{al.publishedAt.slice(0, 10)}</span>
                  </div>
                  <h3 className="text-sm font-bold text-foreground">
                    {isBn ? al.titleBn : al.titleEn}
                  </h3>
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
        aria-label={isBn ? "ডিরেক্টরি অনুসন্ধান" : "Directory search"}
        className="space-y-4"
      >
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label={
                isBn ? "ইন্টেলিজেন্স খুঁজুন" : "Search threat intelligence"
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isBn
                  ? "ডোমেইন, ধরন বা কীওয়ার্ড লিখুন..."
                  : "Search domain, pattern, or category..."
              }
              className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            aria-label={isBn ? "ইন্ডিকেটর ধরন" : "Indicator type"}
            value={indicatorType}
            onChange={(e) =>
              setIndicatorType(e.target.value as IndicatorType | "all")
            }
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="all">{isBn ? "সব ধরন" : "All types"}</option>
            <option value="domain">{isBn ? "ডোমেইন" : "Domain"}</option>
            <option value="pattern">{isBn ? "প্রতারণার ধরন" : "Pattern"}</option>
            <option value="impersonation_advisory">
              {isBn ? "ছদ্মবেশ সতর্কতা" : "Impersonation Advisory"}
            </option>
          </select>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">
            {isBn ? "লোড হচ্ছে..." : "Loading verified indicators..."}
          </p>
        ) : items.length === 0 ? (
          <Alert variant="info" role="status">
            <p className="text-sm">
              {isBn
                ? "আপনার অনুসন্ধানের সাথে মিলে এমন কোনো যাচাইকৃত তথ্য পাওয়া যায়নি।"
                : "No verified indicators matched your search."}
            </p>
          </Alert>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {items.map((item) => {
              const typeLabel =
                item.indicatorType === "domain"
                  ? isBn
                    ? "ডোমেইন"
                    : "Domain"
                  : item.indicatorType === "pattern"
                    ? isBn
                      ? "প্রতারণার ধরন"
                      : "Pattern"
                    : item.indicatorType === "impersonation_advisory"
                      ? isBn
                        ? "ছদ্মবেশ সতর্কতা"
                        : "Impersonation Advisory"
                      : item.indicatorType;

              return (
                <Card
                  key={item.id}
                  interactive
                  className="hover:border-secondary/50"
                >
                  <CardContent className="space-y-2.5 p-5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-900">
                        <ShieldCheck
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        {isBn ? "যাচাইকৃত" : "Verified"}
                      </span>
                      <span className="rounded-md bg-surface-muted px-2 py-0.5 text-xs font-medium text-text-secondary">
                        {typeLabel}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-foreground">
                      <Link
                        href={`/intelligence/${item.id}`}
                        className="hover:underline"
                      >
                        {isBn ? item.titleBn : item.titleEn}
                      </Link>
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {isBn ? item.summaryBn : item.summaryEn}
                    </p>
                    <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
                      <span>
                        {isBn ? "সর্বশেষ যাচাই: " : "Verified: "}
                        {item.lastVerifiedAt.slice(0, 10)}
                      </span>
                      <Link
                        href={`/intelligence/${item.id}`}
                        className="font-semibold text-foreground underline"
                      >
                        {isBn ? "বিস্তারিত দেখুন" : "View details"}
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
        <Link
          href="/intelligence/correction"
          className="font-semibold underline text-foreground"
        >
          {isBn
            ? "ভুল তথ্য সংশোধন বা আপিল অনুরোধ করুন"
            : "Request correction or appeal an indicator"}
        </Link>
        <Link
          href="/learn"
          className="inline-flex items-center gap-1 underline"
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          {isBn ? "সচেতনতা কেন্দ্র" : "Awareness Centre"}
        </Link>
      </footer>
    </div>
  );
}
