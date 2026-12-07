"use client";

import Link from "next/link";
import { SajagLogoMark } from "@/components/layout/sajag-logo";
import { useLocale } from "@/lib/localization/context";

export function SiteFooter() {
  const { t } = useLocale();

  return (
    <footer className="border-t border-border-muted bg-surface-muted py-12 text-sm text-muted-foreground">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-primary">
              <SajagLogoMark className="h-6 w-6 text-primary" />
              <span>{t.brandName}</span>
            </div>
            <p className="text-xs leading-relaxed text-text-secondary">
              {t.footer.description}
            </p>
          </div>

          {/* Explore */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {t.footer.exploreTitle}
            </h2>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <Link href="/" className="hover:text-foreground">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/check/message" className="hover:text-foreground">
                  {t.nav.checkMessage}
                </Link>
              </li>
              <li>
                <Link href="/check/url" className="hover:text-foreground">
                  {t.nav.checkUrl}
                </Link>
              </li>
              <li>
                <Link href="/report" className="hover:text-foreground">
                  {t.nav.report}
                </Link>
              </li>
              <li>
                <Link href="/learn" className="hover:text-foreground">
                  {t.nav.learn}
                </Link>
              </li>
            </ul>
          </div>

          {/* About */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {t.footer.aboutTitle}
            </h2>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <Link href="/about" className="hover:text-foreground">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-foreground">
                  {t.footer.howItWorks}
                </Link>
              </li>
              <li>
                <Link href="/about#faq" className="hover:text-foreground">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Privacy */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {t.footer.trustTitle}
            </h2>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <Link href="/privacy" className="hover:text-foreground">
                  {t.nav.privacy}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-foreground">
                  {t.footer.termsNotice}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-border-muted pt-5 text-xs sm:flex-row sm:items-center">
          <p className="font-medium text-text-secondary">
            {t.footer.emergency}
          </p>
          <p>{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
