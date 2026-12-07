"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";
import type {
  NotificationPreferences,
  SavedResourceItem,
  UserConsentSettings,
  UserDashboardProfile,
  UserHistoryItem,
  UserNotificationItem,
  UserReportItem,
} from "@/server/dashboard/types";

export function DashboardOverviewView({
  historyCount,
  reportsCount,
  savedCount,
  unreadNotificationsCount,
}: {
  historyCount: number;
  reportsCount: number;
  savedCount: number;
  unreadNotificationsCount: number;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">
              {isBn ? "সংরক্ষিত যাচাই" : "Eligible Checks"}
            </p>
            <p className="text-2xl font-bold">{historyCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">
              {isBn ? "জমাকৃত রিপোর্ট" : "Submitted Reports"}
            </p>
            <p className="text-2xl font-bold">{reportsCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">
              {isBn ? "সংরক্ষিত গাইড" : "Saved Guides"}
            </p>
            <p className="text-2xl font-bold">{savedCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">
              {isBn ? "অপঠিত নোটিফিকেশন" : "Unread Notifications"}
            </p>
            <p className="text-2xl font-bold">{unreadNotificationsCount}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-wrap gap-4 p-4 text-sm font-semibold">
          <Link href="/check/message" className="underline">
            {isBn ? "মেসেজ যাচাই করুন" : "Check a Message"}
          </Link>
          <Link href="/check/url" className="underline">
            {isBn ? "লিংক যাচাই করুন" : "Check a URL"}
          </Link>
          <Link href="/report" className="underline">
            {isBn ? "প্রতারণা রিপোর্ট করুন" : "Report a Scam"}
          </Link>
          <Link href="/learn" className="underline">
            {isBn ? "সুরক্ষা গাইড দেখুন" : "Explore Safety Guides"}
          </Link>
        </CardContent>
      </Card>
    </>
  );
}

export function DashboardHistoryView({ items }: { items: UserHistoryItem[] }) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="p-4 text-sm text-muted-foreground">
          {isBn
            ? "এই অ্যাকাউন্টের জন্য এখনো কোনো সংরক্ষিত যাচাইয়ের ইতিহাস নেই। বেনামী যাচাই ব্যক্তিগত থাকে এবং স্বয়ংক্রিয়ভাবে যুক্ত হয় না।"
            : "No retained check history for this account yet. Anonymous checks remain private and are not attached automatically."}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Card key={item.analysisId}>
          <CardContent className="flex items-center justify-between p-4 text-sm">
            <div>
              <p className="font-semibold">
                {item.verdict} · {item.inputType}
              </p>
              <p className="text-xs text-muted-foreground">
                {isBn ? item.summaryBn || item.summaryEn : item.summaryEn}
              </p>
            </div>
            <Link
              href={`/dashboard/history/${item.analysisId}`}
              className="text-xs font-semibold underline"
            >
              {isBn ? "দেখুন" : "View"}
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function DashboardHistoryDetailView({
  item,
}: {
  item: UserHistoryItem;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <Card>
      <CardContent className="space-y-2 p-4 text-sm">
        <p>
          <strong>{isBn ? "ফলাফল:" : "Verdict:"}</strong> {item.verdict}
        </p>
        <p>
          <strong>{isBn ? "নীতিমালা সংস্করণ:" : "Policy Version:"}</strong>{" "}
          {item.policyVersion}
        </p>
        <p>
          <strong>{isBn ? "সারসংক্ষেপ:" : "Summary:"}</strong>{" "}
          {isBn ? item.summaryBn || item.summaryEn : item.summaryEn}
        </p>
        <Link
          href="/dashboard/history"
          className="text-xs font-semibold underline"
        >
          {isBn ? "যাচাইয়ের ইতিহাসে ফিরে যান" : "Back to Check History"}
        </Link>
      </CardContent>
    </Card>
  );
}

export function DashboardReportsView({
  reports,
}: {
  reports: UserReportItem[];
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  if (reports.length === 0) {
    return (
      <Card>
        <CardContent className="p-4 text-sm text-muted-foreground">
          {isBn
            ? "এই অ্যাকাউন্টের সাথে যুক্ত কোনো রিপোর্ট নেই।"
            : "You have no reports linked to this account."}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {reports.map((rep) => (
        <Card key={rep.reportId}>
          <CardContent className="flex items-center justify-between p-4 text-sm">
            <div>
              <p className="font-semibold">
                {rep.category} · {rep.status}
              </p>
              <p className="text-xs text-muted-foreground">
                {rep.redactedSummary}
              </p>
            </div>
            <Link
              href={`/dashboard/reports/${rep.reportId}`}
              className="text-xs font-semibold underline"
            >
              {isBn ? "বিস্তারিত" : "Details"}
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function DashboardReportDetailView({
  report,
}: {
  report: UserReportItem;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <Card>
      <CardContent className="space-y-2 p-4 text-sm">
        <p>
          <strong>{isBn ? "রেফারেন্স:" : "Reference:"}</strong> {report.reportId}
        </p>
        <p>
          <strong>{isBn ? "ধরন:" : "Category:"}</strong> {report.category}
        </p>
        <p>
          <strong>{isBn ? "অবস্থা:" : "Status:"}</strong> {report.status}
        </p>
        <p>
          <strong>{isBn ? "সংশোধিত বিবরণ:" : "Redacted Summary:"}</strong>{" "}
          {report.redactedSummary}
        </p>
        <Link
          href="/dashboard/reports"
          className="text-xs font-semibold underline"
        >
          {isBn ? "আমার রিপোর্টে ফিরে যান" : "Back to My Reports"}
        </Link>
      </CardContent>
    </Card>
  );
}

export function DashboardSavedView({ items }: { items: SavedResourceItem[] }) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="p-4 text-sm text-muted-foreground">
          {isBn ? (
            <>
              এখনো কোনো গাইড সংরক্ষণ করা হয়নি। গাইড সংরক্ষণ করতে{" "}
              <Link href="/learn" className="underline">
                সচেতনতা কেন্দ্র
              </Link>{" "}
              ঘুরে দেখুন।
            </>
          ) : (
            <>
              No saved guides yet. Explore the{" "}
              <Link href="/learn" className="underline">
                Awareness Centre
              </Link>{" "}
              to save resources.
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Card key={item.id}>
          <CardContent className="flex items-center justify-between p-4 text-sm">
            <span className="font-medium">
              {isBn ? item.titleBn || item.titleEn : item.titleEn}
            </span>
            <Link href={item.href} className="text-xs font-semibold underline">
              {isBn ? "খুলুন" : "Open"}
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function DashboardNotificationsView({
  items,
  prefs,
}: {
  items: UserNotificationItem[];
  prefs: NotificationPreferences;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const yesNo = (v: boolean) => (isBn ? (v ? "চালু" : "বন্ধ") : v ? "On" : "Off");

  return (
    <>
      <Card>
        <CardContent className="space-y-2 p-4 text-xs text-muted-foreground">
          <p>
            {isBn
              ? `পছন্দসমূহ: রিপোর্ট আপডেট (${yesNo(prefs.reportUpdates)}) · নিরাপত্তা সতর্কতা (${yesNo(prefs.securityAlerts)}) · ইমেইল (${yesNo(prefs.emailEnabled)})`
              : `Preferences: Report Updates (${yesNo(prefs.reportUpdates)}) · Security Alerts (${yesNo(prefs.securityAlerts)}) · Email (${yesNo(prefs.emailEnabled)})`}
          </p>
        </CardContent>
      </Card>
      {items.length === 0 ? (
        <Card>
          <CardContent className="p-4 text-sm text-muted-foreground">
            {isBn
              ? "আপনার কোনো নতুন নোটিফিকেশন নেই।"
              : "You have no notifications."}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <Card key={n.id}>
              <CardContent className="p-4 text-sm">
                <p className="font-medium">
                  {isBn ? n.titleBn || n.titleEn : n.titleEn}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export function DashboardSettingsView({
  profile,
  mfaVerified,
}: {
  profile: UserDashboardProfile;
  mfaVerified: boolean;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <Card>
      <CardContent className="space-y-2 p-4 text-sm">
        <p>
          <strong>{isBn ? "প্রদর্শিত নাম:" : "Display Name:"}</strong>{" "}
          {profile.displayName}
        </p>
        <p>
          <strong>{isBn ? "ইমেইল:" : "Email:"}</strong> {profile.email}
        </p>
        <p>
          <strong>{isBn ? "পছন্দের ভাষা:" : "Preferred Language:"}</strong>{" "}
          {profile.preferredLanguage}
        </p>
        <p>
          <strong>{isBn ? "সময় অঞ্চল:" : "Timezone:"}</strong> {profile.timezone}
        </p>
        <p>
          <strong>{isBn ? "MFA সক্রিয়:" : "MFA Enabled:"}</strong>{" "}
          {isBn ? (mfaVerified ? "হ্যাঁ" : "না") : mfaVerified ? "Yes" : "No"}
        </p>
      </CardContent>
    </Card>
  );
}

export function DashboardPrivacyView({
  consent,
}: {
  consent: UserConsentSettings;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <Card>
      <CardContent className="space-y-2 p-4 text-sm">
        <p>
          <strong>
            {isBn
              ? "ঐচ্ছিক গবেষণা অবদানের সম্মতি:"
              : "Optional Research Contribution Consent:"}
          </strong>{" "}
          {isBn
            ? consent.researchContribution
              ? "সম্মতি প্রদত্ত"
              : "সম্মতি প্রদত্ত নয়"
            : consent.researchContribution
              ? "Granted"
              : "Not granted"}
        </p>
        <p className="text-xs text-muted-foreground">
          {isBn
            ? "সাধারণ মেসেজ ও লিংক যাচাইয়ের জন্য ঐচ্ছিক গবেষণা সম্মতির প্রয়োজন হয় না এবং কোনো কাঁচা OTP, PIN বা NID সংরক্ষণ করা হয় না।"
            : "Core message and URL checking never require optional research consent and never retain raw OTPs, PINs, or NIDs."}
        </p>
        <Link href="/privacy" className="text-xs font-semibold underline">
          {isBn ? "সম্পূর্ণ গোপনীয়তা নীতি পড়ুন" : "Read Full Privacy Policy"}
        </Link>
      </CardContent>
    </Card>
  );
}

export function DashboardDataView() {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <Card>
      <CardContent className="space-y-3 p-4 text-sm">
        <p className="text-muted-foreground">
          {isBn ? (
            <>
              আপনি <code>GET /api/v1/dashboard/data/export</code> এর মাধ্যমে
              আপনার প্রোফাইল, সংরক্ষিত গাইড, পছন্দসমূহ এবং অনুমোদিত যাচাই/রিপোর্ট
              মেটাডেটা এক্সপোর্ট করতে পারেন, অথবা{" "}
              <code>POST /api/v1/dashboard/data/delete</code> এর মাধ্যমে অ্যাকাউন্ট
              মুছে ফেলার অনুরোধ করতে পারেন।
            </>
          ) : (
            <>
              You may export your profile, saved guides, preferences, and
              eligible check/report metadata via{" "}
              <code>GET /api/v1/dashboard/data/export</code>, or request account
              deletion via <code>POST /api/v1/dashboard/data/delete</code>.
            </>
          )}
        </p>
        <p className="text-xs text-muted-foreground">
          {isBn
            ? "অ্যাকাউন্ট মুছে ফেলার অনুরোধে ব্যক্তিগত প্রোফাইল ও পছন্দসমূহ তাৎক্ষণিকভাবে অপসারিত হয়, তবে নীতিমালা অনুযায়ী বেনামী অডিট রেকর্ড সংরক্ষিত থাকে।"
            : "Account deletion removes personal profile and preferences immediately while preserving anonymised statutory/audit records as required by policy."}
        </p>
      </CardContent>
    </Card>
  );
}
