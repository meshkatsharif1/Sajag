"use client";

import type { RecommendedAction } from "@/server/verdict/types";

interface RecommendedActionsProps {
  actions: RecommendedAction[];
  locale: "bn" | "en";
}

export function RecommendedActions({
  actions,
  locale,
}: RecommendedActionsProps) {
  const isBn = locale === "bn";
  if (actions.length === 0) return null;

  return (
    <section
      aria-label={isBn ? "করণীয় পদক্ষেপ" : "Recommended actions"}
      className="space-y-2"
    >
      <h3 className="text-sm font-semibold text-foreground">
        {isBn ? "এখন আপনার করণীয়" : "Recommended Next Steps"}
      </h3>
      <ul className="list-disc pl-5 space-y-1.5 text-sm text-foreground">
        {actions.map((act) => (
          <li key={act.id}>{isBn ? act.textBn : act.textEn}</li>
        ))}
      </ul>
    </section>
  );
}
