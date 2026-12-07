"use client";

import type {
  EvidenceItem,
  ReliabilityLevel,
  ScamCategory,
  SeverityLevel,
} from "@/server/detection/types";

interface EvidenceListProps {
  evidence: EvidenceItem[];
  locale: "bn" | "en";
}

const GROUP_LABELS: Record<ScamCategory, { bn: string; en: string }> = {
  social_engineering: {
    bn: "ক্রেডেনশিয়াল, জরুরি চাপ ও সামাজিক প্রকৌশল",
    en: "Credential & social-engineering indicators",
  },
  mfs_impersonation: {
    bn: "মোবাইল ফিন্যান্সিয়াল সার্ভিস ছদ্মবেশ",
    en: "MFS impersonation indicators",
  },
  bank_impersonation: {
    bn: "ব্যাংক ও কার্ড ছদ্মবেশ",
    en: "Bank & card impersonation indicators",
  },
  government_impersonation: {
    bn: "সরকারি সংস্থা ছদ্মবেশ",
    en: "Government authority indicators",
  },
  delivery_marketplace: {
    bn: "ডেলিভারি ও অগ্রিম পেমেন্ট অনুরোধ",
    en: "Payment & delivery fee requests",
  },
  job_recruitment: {
    bn: "চাকরি ও নিয়োগ সংক্রান্ত ফি",
    en: "Recruitment & job fee indicators",
  },
  prize_reward: {
    bn: "পুরস্কার ও লটারি দাবি",
    en: "Prize & lottery claims",
  },
  investment_financial: {
    bn: "বিনিয়োগ ও নিশ্চিত লাভের প্রলোভন",
    en: "Investment & profit promises",
  },
  phishing_url: {
    bn: "সন্দেহজনক লিংক ও ডোমেইন কাঠামো",
    en: "Suspicious link & domain indicators",
  },
};

const SEVERITY_LABELS: Record<
  SeverityLevel,
  { bn: string; en: string; badgeClass: string }
> = {
  informational: {
    bn: "তথ্যমূলক",
    en: "Informational",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
  },
  low: {
    bn: "কম ঝুঁকি",
    en: "Low",
    badgeClass: "border-teal-200 bg-teal-50 text-teal-800",
  },
  moderate: {
    bn: "মাঝারি ঝুঁকি",
    en: "Moderate",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  high: {
    bn: "উচ্চ ঝুঁকি",
    en: "High",
    badgeClass: "border-red-200 bg-red-50 text-red-800",
  },
  critical: {
    bn: "গুরুতর ঝুঁকি",
    en: "Critical",
    badgeClass: "border-red-300 bg-red-100 text-red-900",
  },
};

const RELIABILITY_LABELS: Record<ReliabilityLevel, { bn: string; en: string }> =
  {
    low: { bn: "প্রাথমিক সংকেত", en: "Preliminary signal" },
    moderate: { bn: "মাঝারি নির্ভরযোগ্যতা", en: "Moderate reliability" },
    high: { bn: "জোরালো সংকেত", en: "Strong signal" },
  };

export function EvidenceList({ evidence, locale }: EvidenceListProps) {
  const isBn = locale === "bn";
  if (evidence.length === 0) return null;

  const grouped = new Map<ScamCategory, EvidenceItem[]>();
  for (const item of evidence) {
    const existing = grouped.get(item.evidenceCategory) ?? [];
    existing.push(item);
    grouped.set(item.evidenceCategory, existing);
  }

  return (
    <section
      aria-label={isBn ? "শনাক্তকৃত প্রমাণ" : "Detected evidence"}
      className="space-y-3"
    >
      <h3 className="text-sm font-semibold text-foreground">
        {isBn ? "শনাক্তকৃত সতর্কতা সংকেত" : "Detected Warning Signs"}
      </h3>
      <div className="space-y-3">
        {Array.from(grouped.entries()).map(([category, items]) => (
          <div key={category} className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {isBn ? GROUP_LABELS[category].bn : GROUP_LABELS[category].en}
            </h4>
            <ul className="space-y-2">
              {items.map((ev) => {
                const sev =
                  SEVERITY_LABELS[ev.severity] ?? SEVERITY_LABELS.moderate;
                const rel =
                  RELIABILITY_LABELS[ev.reliability] ??
                  RELIABILITY_LABELS.moderate;

                return (
                  <li
                    key={ev.evidenceId}
                    className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-sm"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <span className="font-medium leading-snug text-foreground">
                        {isBn ? ev.explanationBn : ev.explanationEn}
                      </span>
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${sev.badgeClass}`}
                        >
                          {isBn ? `ঝুঁকি: ${sev.bn}` : `Severity: ${sev.en}`}
                        </span>
                        <span className="inline-flex items-center whitespace-nowrap rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          {isBn ? `সংকেত: ${rel.bn}` : `Signal: ${rel.en}`}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      <strong>
                        {isBn ? "কেন গুরুত্বপূর্ণ: " : "Why it matters: "}
                      </strong>
                      {isBn ? ev.whyItMattersBn : ev.whyItMattersEn}
                    </p>
                    <p className="text-xs italic text-muted-foreground">
                      <strong>{isBn ? "সীমাবদ্ধতা: " : "Limitation: "}</strong>
                      {isBn ? ev.limitationBn : ev.limitationEn}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
