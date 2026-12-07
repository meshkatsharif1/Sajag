"use client";

import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";
import type { AdminNotification } from "@/server/admin/notifications";

interface AdminOverviewProps {
  staffId: string;
  role: string;
  metrics: {
    storageConfigured: boolean;
    reportsAwaitingReview: number | null;
    reportsUnderReview: number | null;
    verifiedPublishedIndicators: number;
    activeScamAlerts: number;
    pendingCorrections: number;
    auditEventCount: number;
  };
  notifications: AdminNotification[];
}

export function AdminQueueClient({
  staffId,
  role,
  metrics,
  notifications,
}: AdminOverviewProps) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <div className="space-y-6">
      {!metrics.storageConfigured && (
        <Alert variant="warning" role="status">
          <p className="text-xs">
            {isBn ? (
              <>
                লাইভ PostgreSQL রিপোর্ট কিউ স্টোরেজ এখনো কনফিগার করা হয়নি (
                <code>DEC-012</code>)। তাই রিপোর্ট সংখ্যা শূন্য না দেখিয়ে
                &ldquo;অনুপলব্ধ&rdquo; হিসেবে দেখানো হচ্ছে।
              </>
            ) : (
              <>
                Live PostgreSQL report queue storage is unconfigured (
                <code>DEC-012</code>). Report queue counts are shown as
                unavailable rather than zero.
              </>
            )}
          </p>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">
              {isBn ? "পর্যালোচনার অপেক্ষায় রিপোর্ট" : "Reports Awaiting Review"}
            </p>
            <p className="text-2xl font-bold text-foreground">
              {metrics.reportsAwaitingReview ??
                (isBn ? "অনুপলব্ধ" : "Unavailable")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">
              {isBn ? "যাচাইকৃত ও প্রকাশিত সূচক" : "Verified Published Indicators"}
            </p>
            <p className="text-2xl font-bold text-foreground">
              {metrics.verifiedPublishedIndicators}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">
              {isBn ? "অমীমাংসিত সংশোধন অনুরোধ" : "Pending Corrections"}
            </p>
            <p className="text-2xl font-bold text-foreground">
              {metrics.pendingCorrections}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="space-y-2 p-4">
          <h2 className="text-sm font-semibold text-foreground">
            {isBn
              ? `অপারেশনাল নোটিফিকেশন (${notifications.length})`
              : `Operational Notifications (${notifications.length})`}
          </h2>
          {notifications.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              {isBn
                ? "কোনো অপারেশনাল নোটিফিকেশন নেই।"
                : "No operational notifications."}
            </p>
          ) : (
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              {notifications.map((n) => (
                <li key={n.id} className="rounded border border-border p-2">
                  <span className="font-semibold uppercase text-foreground">
                    [{n.category}]
                  </span>{" "}
                  {n.title}
                </li>
              ))}
            </ul>
          )}
          <p className="pt-2 font-mono text-[11px] text-muted-foreground">
            {isBn
              ? `সাইন-ইন আইডি: ${staffId} · ভূমিকা: ${role}`
              : `Signed in: ${staffId} · Role: ${role}`}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
