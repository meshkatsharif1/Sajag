"use client";

import { useLocale } from "@/lib/localization/context";

export function DevelopersPortalClient() {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <strong>{isBn ? "শুধুমাত্র স্যান্ডবক্স:" : "Sandbox Only:"}</strong>{" "}
        {isBn ? (
          <>
            <code>/api/partner/v1/*</code> এর অধীন সব এন্ডপয়েন্ট সম্পূর্ণ বিচ্ছিন্ন{" "}
            <code>sandbox</code> মোডে পরিচালিত হয়। স্যান্ডবক্স ক্রেডেনশিয়াল দিয়ে
            প্রোডাকশন ব্যবহারকারীর তথ্য, পাবলিক স্ক্যাম রিপোর্ট বা লাইভ
            থ্রেট-ইন্টেলিজেন্সে প্রবেশ করা যায় না।
          </>
        ) : (
          <>
            All endpoints under <code>/api/partner/v1/*</code> operate
            exclusively in isolated <code>sandbox</code> mode. Sandbox
            credentials cannot access production participant data, public scam
            reports, or live intelligence.
          </>
        )}
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        {isBn
          ? "সজাগ পার্টনার স্যান্ডবক্স ও ডেভেলপার পোর্টাল"
          : "SAJAG Partner Sandbox & Developer Portal"}
      </h1>
      <p className="mt-3 text-base text-slate-700">
        {isBn ? (
          <>
            সজাগের চার-ধাপের মূল্যায়ন চুক্তি (<code>likely_scam</code>,{" "}
            <code>suspicious</code>, <code>no_red_flags</code>,{" "}
            <code>cant_tell</code>) ব্যবহার করে অনুমোদিত স্যান্ডবক্স ওয়ার্কফ্লোতে
            বাংলা-প্রথম মেসেজ ও লিংক যাচাই সেবা যুক্ত করুন।
          </>
        ) : (
          <>
            Integrate Bangla-first scam message and URL verification into
            approved sandbox workflows using SAJAG&apos;s four-verdict
            assessment contract (<code>likely_scam</code>,{" "}
            <code>suspicious</code>, <code>no_red_flags</code>,{" "}
            <code>cant_tell</code>).
          </>
        )}
      </p>

      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">
          {isBn
            ? "পার্টনার স্যান্ডবক্স এন্ডপয়েন্ট (v1)"
            : "Partner Sandbox Endpoints (v1)"}
        </h2>
        <ul className="space-y-3 text-sm text-slate-800">
          <li className="rounded-md border border-slate-200 p-3">
            <code>POST /api/partner/v1/analyze/message</code> —{" "}
            {isBn ? (
              <>
                স্কোপ: <code>check:message</code>। <code>Idempotency-Key</code>{" "}
                সমর্থন করে।
              </>
            ) : (
              <>
                Scope: <code>check:message</code>. Supports{" "}
                <code>Idempotency-Key</code>.
              </>
            )}
          </li>
          <li className="rounded-md border border-slate-200 p-3">
            <code>POST /api/partner/v1/analyze/url</code> —{" "}
            {isBn ? (
              <>
                স্কোপ: <code>check:url</code>। <code>Idempotency-Key</code> সমর্থন
                করে।
              </>
            ) : (
              <>
                Scope: <code>check:url</code>. Supports{" "}
                <code>Idempotency-Key</code>.
              </>
            )}
          </li>
          <li className="rounded-md border border-slate-200 p-3">
            <code>GET /api/partner/v1/results/[id]</code> —{" "}
            {isBn ? (
              <>
                স্কোপ: <code>check:message</code>। প্রতিটি পার্টনারের ফলাফল
                কঠোরভাবে পৃথক ও সুরক্ষিত রাখে।
              </>
            ) : (
              <>
                Scope: <code>check:message</code>. Enforces strict partner
                ownership isolation.
              </>
            )}
          </li>
          <li className="rounded-md border border-slate-200 p-3">
            <code>GET /api/partner/v1/usage</code> —{" "}
            {isBn
              ? "মোট রিকোয়েস্ট সংখ্যা ও দৈনিক কোটার সারসংক্ষেপ প্রদান করে (কখনোই মূল মেসেজ বা লিংক সংরক্ষণ করে না)।"
              : "Returns aggregate request counts and daily quota (never logs raw messages or URLs)."}
          </li>
          <li className="rounded-md border border-slate-200 p-3">
            <code>GET /api/partner/v1/intelligence/feed</code> —{" "}
            {isBn ? (
              <>
                স্কোপ: <code>intel:read</code>। <code>synthetic: true</code>{" "}
                চিহ্নিত কৃত্রিম স্যান্ডবক্স সূচক প্রদান করে।
              </>
            ) : (
              <>
                Scope: <code>intel:read</code>. Returns synthetic sandbox
                indicators labeled <code>synthetic: true</code>.
              </>
            )}
          </li>
        </ul>
      </section>

      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">
          {isBn
            ? "অথেনটিকেশন ও ত্রুটি নীতিমালা"
            : "Authentication & Error Contract"}
        </h2>
        <p className="text-sm text-slate-700">
          {isBn ? (
            <>
              হেডারে <code>Authorization: Bearer &lt;sandbox_token&gt;</code>{" "}
              পাঠান। ত্রুটির ক্ষেত্রে <code>Cache-Control: no-store</code> সহ{" "}
              <code>AUTHENTICATION_ERROR</code> (401),{" "}
              <code>AUTHORISATION_ERROR</code> (403/404),{" "}
              <code>VALIDATION_ERROR</code> (400),{" "}
              <code>UNSUPPORTED_MEDIA_TYPE</code> (415) এবং{" "}
              <code>RATE_LIMITED</code> (429) কোড ফেরত দেওয়া হয়।
            </>
          ) : (
            <>
              Pass <code>Authorization: Bearer &lt;sandbox_token&gt;</code>.
              Errors return <code>Cache-Control: no-store</code> with codes{" "}
              <code>AUTHENTICATION_ERROR</code> (401),{" "}
              <code>AUTHORISATION_ERROR</code> (403/404),{" "}
              <code>VALIDATION_ERROR</code> (400),{" "}
              <code>UNSUPPORTED_MEDIA_TYPE</code> (415), and{" "}
              <code>RATE_LIMITED</code> (429).
            </>
          )}
        </p>
      </section>
    </main>
  );
}
