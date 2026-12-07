"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";
import type { GlossaryEntry } from "@/server/awareness/types";

export function GlossaryClient({ entries }: { entries: GlossaryEntry[] }) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = q
    ? entries.filter((g) =>
        `${g.term} ${g.titleBn} ${g.titleEn} ${g.definitionBn} ${g.definitionEn}`
          .toLowerCase()
          .includes(q),
      )
    : entries;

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
          {isBn ? "ডিজিটাল নিরাপত্তা শব্দকোষ" : "Digital Safety Glossary"}
        </h1>
        <p className="text-sm text-text-secondary">
          {isBn
            ? "অনলাইন নিরাপত্তা ও প্রতারণা-সম্পর্কিত শব্দগুলোর সহজ ব্যাখ্যা।"
            : "Plain-language definitions of common digital safety terms."}
        </p>
      </header>

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label={isBn ? "শব্দ খুঁজুন" : "Search glossary"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            isBn ? "যেমন: OTP, Phishing..." : "e.g., OTP, Phishing..."
          }
          className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((entry) => (
          <Card key={entry.id}>
            <CardContent className="space-y-1.5 p-4">
              <h2 className="text-base font-bold text-foreground">
                {isBn ? entry.titleBn : entry.titleEn}
              </h2>
              <p className="text-sm text-foreground">
                {isBn ? entry.definitionBn : entry.definitionEn}
              </p>
              <p className="text-xs text-muted-foreground italic">
                {isBn ? entry.exampleBn : entry.exampleEn}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
