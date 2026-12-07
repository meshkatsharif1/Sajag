"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";
import type { AdminAuditEvent } from "@/server/admin/audit";

export function AdminReportsView({
  total,
  shownCount,
}: {
  total: number;
  shownCount: number;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <Card>
      <CardContent className="p-4 text-sm text-muted-foreground">
        {total === 0
          ? isBn
            ? "মডারেশন কিউতে বর্তমানে কোনো রিপোর্ট নেই।"
            : "No reports currently in the moderation queue."
          : isBn
            ? `মোট ${total}টি রিপোর্টের মধ্যে ${shownCount}টি দেখানো হচ্ছে।`
            : `Showing ${shownCount} of ${total} reports.`}
      </CardContent>
    </Card>
  );
}

export function AdminIntelligenceView({ total }: { total: number }) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <Card>
      <CardContent className="space-y-2 p-4 text-sm">
        <p className="text-muted-foreground">
          {isBn
            ? `সক্রিয় প্রকাশিত সূচক: ${total}টি। প্রতিটি যাচাই ও প্রকাশনার ধাপে দায়িত্ব পৃথকীকরণ (Separation of duties) কার্যকর রয়েছে।`
            : `Active published indicators: ${total}. Separation of duties is enforced for all verification and publication transitions.`}
        </p>
      </CardContent>
    </Card>
  );
}

export function AdminCorrectionsView({ count }: { count: number }) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <Card>
      <CardContent className="p-4 text-sm text-muted-foreground">
        {count === 0
          ? isBn
            ? "বর্তমানে কোনো অপেক্ষমাণ সংশোধন বা আপিল অনুরোধ নেই।"
            : "No pending correction or appeal requests."
          : isBn
            ? `পর্যালোচনার জন্য ${count}টি সংশোধন অনুরোধ অপেক্ষমাণ রয়েছে।`
            : `${count} correction request(s) queued for review.`}
      </CardContent>
    </Card>
  );
}

export function AdminAuditLogsView({
  total,
  items,
}: {
  total: number;
  items: readonly AdminAuditEvent[];
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <Card>
      <CardContent className="space-y-2 p-4 text-sm">
        {total === 0 ? (
          <p className="text-muted-foreground">
            {isBn
              ? "এখনো কোনো অডিট ইভেন্ট সংরক্ষিত হয়নি।"
              : "No audit events recorded yet."}
          </p>
        ) : (
          <ul className="space-y-1.5 font-mono text-xs">
            {items.map((ev) => (
              <li key={ev.eventId} className="rounded border border-border p-2">
                {ev.timestamp} · {ev.actorRole} · {ev.action} · {ev.targetId} (
                {ev.result})
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function AdminSystemHealthView({
  health,
}: {
  health: {
    apiStatus: string;
    databaseConfigured: boolean;
    redisConfigured: boolean;
    authConfigured: boolean;
    sentryConfigured: boolean;
  };
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const boolLabel = (val: boolean) =>
    isBn ? (val ? "সক্রিয়" : "নিষ্ক্রিয়") : String(val);

  return (
    <Card>
      <CardContent className="space-y-2 p-4 font-mono text-xs">
        <p>
          {isBn ? "API অবস্থা:" : "API Status:"} {health.apiStatus}
        </p>
        <p>
          {isBn ? "ডাটাবেজ কনফিগারেশন:" : "Database Configured:"}{" "}
          {boolLabel(health.databaseConfigured)}
        </p>
        <p>
          {isBn ? "Redis কনফিগারেশন:" : "Redis Configured:"}{" "}
          {boolLabel(health.redisConfigured)}
        </p>
        <p>
          {isBn ? "অথেনটিকেশন কনফিগারেশন:" : "Auth Configured:"}{" "}
          {boolLabel(health.authConfigured)}
        </p>
        <p>
          {isBn ? "Sentry মনিটরিং:" : "Sentry Configured:"}{" "}
          {boolLabel(health.sentryConfigured)}
        </p>
      </CardContent>
    </Card>
  );
}
