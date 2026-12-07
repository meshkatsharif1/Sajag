"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Shield } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { useLocale } from "@/lib/localization/context";
import type { SajagRole } from "@/server/security/auth-boundary";

interface AdminShellProps {
  title: string;
  titleBn?: string;
  roleLabel?: string;
  role?: SajagRole;
  children: ReactNode;
}

const ROLE_LABELS_BN: Record<SajagRole, string> = {
  public: "পাবলিক",
  authenticated_user: "ব্যবহারকারী",
  moderator: "মডারেটর",
  admin: "অ্যাডমিন",
  system_operator: "সিস্টেম অপারেটর",
};

export function AdminShell({
  title,
  titleBn,
  roleLabel = "Staff",
  role = "moderator",
  children,
}: AdminShellProps) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const navItems = [
    {
      href: "/admin",
      bn: "একনজরে কার্যক্রম",
      en: "Dashboard Overview",
      show: true,
    },
    {
      href: "/admin/reports",
      bn: "রিপোর্ট পর্যালোচনা",
      en: "Report Moderation",
      show: role === "moderator" || role === "admin",
    },
    {
      href: "/admin/intelligence",
      bn: "থ্রেট ইন্টেলিজেন্স ও প্রকাশনা",
      en: "Intelligence & Publications",
      show: role === "moderator" || role === "admin",
    },
    {
      href: "/admin/corrections",
      bn: "সংশোধন ও আপিল",
      en: "Corrections & Appeals",
      show: role === "moderator" || role === "admin",
    },
    {
      href: "/admin/audit-logs",
      bn: "অডিট লগ",
      en: "Audit Logs",
      show: role === "admin" || role === "system_operator",
    },
    {
      href: "/admin/system-health",
      bn: "সিস্টেম হেলথ",
      en: "System Health",
      show: role === "admin" || role === "system_operator",
    },
  ];

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="rounded-xl border border-border-muted bg-surface p-4 lg:col-span-3">
          <div className="mb-4 flex items-center gap-2 border-b border-border-muted pb-3">
            <Shield className="h-5 w-5 text-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-primary">
                {isBn ? "সজাগ (SAJAG) স্টাফ" : "SAJAG Staff"}
              </p>
              <p className="text-xs text-muted-foreground">
                {isBn ? (ROLE_LABELS_BN[role] ?? roleLabel) : roleLabel}
              </p>
            </div>
          </div>
          <nav
            aria-label={isBn ? "অ্যাডমিন নেভিগেশন" : "Admin Navigation"}
            className="flex flex-col gap-1 text-sm"
          >
            {navItems
              .filter((item) => item.show)
              .map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-10 items-center rounded-md px-3 font-medium text-foreground hover:bg-surface-muted"
                >
                  {isBn ? item.bn : item.en}
                </Link>
              ))}
            <Link
              href="/"
              className="mt-2 inline-flex min-h-10 items-center rounded-md border-t border-border-muted px-3 pt-2 text-text-secondary hover:bg-surface-muted"
            >
              {isBn ? "পাবলিক সাইটে ফিরে যান" : "Return to Public Site"}
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-left font-medium text-destructive hover:bg-surface-muted disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {signingOut
                ? isBn
                  ? "সাইন আউট হচ্ছে..."
                  : "Signing out..."
                : isBn
                  ? "সাইন আউট করুন"
                  : "Sign Out"}
            </button>
          </nav>
        </aside>

        <section className="space-y-4 lg:col-span-9">
          <h1 className="text-xl font-bold text-primary sm:text-2xl">
            {isBn && titleBn ? titleBn : title}
          </h1>
          {children}
        </section>
      </div>
    </div>
  );
}
