import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter, Noto_Sans_Bengali } from "next/font/google";
import { MotionConfig } from "motion/react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { APP_NAME, APP_NAME_BN, APP_TAGLINE } from "@/lib/constants/app";
import { LocaleProvider } from "@/lib/localization/context";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${APP_NAME} (${APP_NAME_BN}) — Digital Scam Verification`,
  description: APP_TAGLINE,
};

export const viewport: Viewport = {
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${inter.variable} ${notoSansBengali.variable} ${geistMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-background text-foreground">
        <MotionConfig reducedMotion="user">
          <LocaleProvider>
            <SiteHeader />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </LocaleProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
