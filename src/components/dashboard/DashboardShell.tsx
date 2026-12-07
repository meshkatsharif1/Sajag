"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { useLocale } from "@/lib/localization/context";

interface DashboardShellProps {
  title: string;
  titleBn?: string;
  displayName: string;
  children: ReactNode;
}

export function DashboardShell({
  title,
  titleBn,
  displayName,
  children,
}: DashboardShellProps) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const links = [
    { href: "/dashboard", bn: "একনজরে", en: "Overview" },
    { href: "/dashboard/history", bn: "যাচাইয়ের ইতিহাস", en: "Check History" },
    { href: "/dashboard/reports", bn: "আমার রিপোর্ট", en: "My Reports" },
    {
      href: "/dashboard/saved",
      bn: "সংরক্ষিত গাইড",
      en: "Saved Resources",
    },
    {
      href: "/dashboard/notifications",
      bn: "নোটিফিকেশন",
      en: "Notifications",
    },
    {
      href: "/dashboard/settings",
      bn: "প্রোফাইল ও নিরাপত্তা",
      en: "Profile & Security",
    },
    {
      href: "/dashboard/settings/privacy",
      bn: "গোপনীয়তা ও সম্মতি",
      en: "Privacy & Consent",
    },
    {
      href: "/dashboard/settings/data",
      bn: "ডেটা এক্সপোর্ট ও মুছুন",
      en: "Data Export & Deletion",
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
        <aside className="rounded-xl border border-border bg-surface p-4 lg:col-span-3">
          <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
            <User className="h-5 w-5 text-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-primary">{displayName}</p>
              <p className="text-xs text-muted-foreground">
                {isBn ? "ব্যক্তিগত অ্যাকাউন্ট" : "Personal Account"}
              </p>
            </div>
          </div>
          <nav
            aria-label={
              isBn
                ? "ব্যবহারকারী ড্যাশবোর্ড নেভিগেশন"
                : "User Dashboard Navigation"
            }
            className="flex flex-col gap-1 text-sm"
          >
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-10 items-center rounded-md px-3 font-medium text-foreground hover:bg-muted"
              >
                {isBn ? item.bn : item.en}
              </Link>
            ))}
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-md border-t border-border px-3 pt-2 text-left font-medium text-destructive hover:bg-muted disabled:opacity-60"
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
