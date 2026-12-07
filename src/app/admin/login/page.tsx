"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, KeyRound, Lock, Shield } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/client";
import { useLocale } from "@/lib/localization/context";

type AuthStep = "credentials" | "two_factor";
type TwoFactorMode = "totp" | "backup";

function StaffLoginForm() {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState<AuthStep>("credentials");
  const [mfaMode, setMfaMode] = useState<TwoFactorMode>("totp");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rawNext = searchParams.get("next");
  const queryError = searchParams.get("error");
  const safeNext =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/admin";

  const queryBanner =
    queryError === "forbidden"
      ? isBn
        ? "এই পাতায় প্রবেশের জন্য আপনার অ্যাকাউন্টের প্রয়োজনীয় অনুমতি নেই।"
        : "Your account does not have permission to access that page."
      : queryError === "mfa_required"
        ? isBn
          ? "স্টাফ পোর্টালে প্রবেশের আগে দুই-ধাপের যাচাইকরণ (MFA) সম্পন্ন করা আবশ্যক।"
          : "Two-factor authentication (MFA) is required before accessing staff pages."
        : null;

  async function handleCredentialsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || password.length < 12) {
      setError(
        isBn
          ? "সঠিক ইমেইল ও অন্তত ১২ অক্ষরের পাসওয়ার্ড দিন।"
          : "Enter a valid email and a password of at least 12 characters.",
      );
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (res.error) {
        setError(
          isBn
            ? "প্রবেশ তথ্য যাচাই করা যায়নি অথবা সার্ভিসটি এখনো সক্রিয় নয়।"
            : "Unable to sign in with those credentials, or auth service is not yet configured.",
        );
        return;
      }

      const data = res.data as { twoFactorRedirect?: boolean } | null;
      if (data?.twoFactorRedirect) {
        setStep("two_factor");
        setMfaMode("totp");
        setCode("");
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch {
      setError(
        isBn
          ? "প্রবেশ তথ্য যাচাই করা যায়নি অথবা সার্ভিসটি এখনো সক্রিয় নয়।"
          : "Unable to sign in with those credentials, or auth service is not yet configured.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleTwoFactorSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmed = code.trim();
    if (!trimmed) {
      setError(
        mfaMode === "totp"
          ? isBn
            ? "অথেনটিকেটর অ্যাপ থেকে ৬ অঙ্কের কোড দিন।"
            : "Enter the 6-digit code from your authenticator app."
          : isBn
            ? "আপনার একটি ব্যাকআপ রিকভারি কোড দিন।"
            : "Enter one of your backup recovery codes.",
      );
      return;
    }

    setLoading(true);
    try {
      const res =
        mfaMode === "totp"
          ? await authClient.twoFactor.verifyTotp({ code: trimmed })
          : await authClient.twoFactor.verifyBackupCode({ code: trimmed });

      if (res.error) {
        const msg = (res.error.message ?? "").toLowerCase();
        if (
          msg.includes("expired") ||
          msg.includes("cookie") ||
          msg.includes("session") ||
          res.error.status === 401
        ) {
          setError(
            isBn
              ? "যাচাইকরণের সময়সীমা শেষ হয়েছে। অনুগ্রহ করে আবার ইমেইল ও পাসওয়ার্ড দিয়ে সাইন ইন করুন।"
              : "Verification session expired. Please sign in again with your email and password.",
          );
        } else if (res.error.status === 429) {
          setError(
            isBn
              ? "অনেকবার ভুল চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
              : "Too many verification attempts. Please wait before trying again.",
          );
        } else {
          setError(
            mfaMode === "totp"
              ? isBn
                ? "কোডটি সঠিক নয় বা মেয়াদোত্তীর্ণ। আবার চেষ্টা করুন অথবা ব্যাকআপ কোড ব্যবহার করুন।"
                : "Invalid or expired verification code. Try again or use a backup code."
              : isBn
                ? "ব্যাকআপ কোডটি সঠিক নয় বা আগেই ব্যবহৃত হয়েছে।"
                : "Invalid or already-used backup recovery code.",
          );
        }
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch {
      setError(
        isBn
          ? "দুই-ধাপের যাচাইকরণ সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
          : "Unable to complete two-factor verification. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-t-4 border-t-primary border-border shadow-md">
      <CardContent className="space-y-5 pt-6 sm:pt-6">
        <div className="flex items-center gap-3 text-primary">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            {step === "two_factor" ? (
              <KeyRound className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Shield className="h-6 w-6" aria-hidden="true" />
            )}
          </span>
          <div>
            <h1 className="text-xl font-bold sm:text-2xl">
              {step === "two_factor"
                ? isBn
                  ? "দুই-ধাপের যাচাইকরণ (MFA)"
                  : "Two-Factor Verification"
                : isBn
                  ? "SAJAG স্টাফ পোর্টাল লগইন"
                  : "SAJAG Staff Portal Sign-In"}
            </h1>
            <p className="text-xs text-muted-foreground">
              {step === "two_factor"
                ? isBn
                  ? "আপনার স্টাফ সেশন সম্পন্ন করতে যাচাইকরণ কোড দিন"
                  : "Enter your verification code to complete staff sign-in"
                : isBn
                  ? "শুধুমাত্র অনুমোদিত মডারেটর ও অ্যাডমিনদের জন্য (MFA সুরক্ষিত)"
                  : "Authorised moderators and administrators only (MFA-protected)"}
            </p>
          </div>
        </div>

        {queryBanner && step === "credentials" && (
          <Alert variant="warning" role="alert">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs">{queryBanner}</span>
          </Alert>
        )}

        {step === "credentials" ? (
          <>
            <Alert variant="info" role="note">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="text-xs">
                {isBn
                  ? "সাধারণ ব্যবহারকারীদের মেসেজ বা লিংক যাচাই করতে কোনো লগইন বা অ্যাকাউন্টের প্রয়োজন নেই।"
                  : "Public users never need an account or login to check suspicious messages or links."}
              </p>
            </Alert>

            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="staff-email">
                  {isBn ? "স্টাফ ইমেইল" : "Staff Email"}
                </Label>
                <Input
                  id="staff-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="staff-password">
                  {isBn ? "পাসওয়ার্ড" : "Password"}
                </Label>
                <Input
                  id="staff-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  minLength={12}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && (
                <Alert variant="danger" role="alert">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </Alert>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="w-full"
              >
                {loading
                  ? isBn
                    ? "যাচাই হচ্ছে..."
                    : "Signing in..."
                  : isBn
                    ? "সাইন ইন করুন"
                    : "Sign In"}
              </Button>
            </form>
          </>
        ) : (
          <form onSubmit={handleTwoFactorSubmit} className="space-y-4">
            <Alert variant="info" role="note">
              <KeyRound
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <p className="text-xs">
                {mfaMode === "totp"
                  ? isBn
                    ? "আপনার অথেনটিকেটর অ্যাপে প্রদর্শিত ৬ অঙ্কের কোডটি লিখুন।"
                    : "Enter the 6-digit code shown in your authenticator app."
                  : isBn
                    ? "আপনার সংরক্ষিত একটি ব্যাকআপ রিকভারি কোড লিখুন। প্রতিটি ব্যাকআপ কোড একবারই ব্যবহার করা যায়।"
                    : "Enter one of your saved backup recovery codes. Each backup code can only be used once."}
              </p>
            </Alert>

            <div className="space-y-1.5">
              <Label htmlFor="mfa-code">
                {mfaMode === "totp"
                  ? isBn
                    ? "৬ অঙ্কের অথেনটিকেটর কোড"
                    : "6-Digit Authenticator Code"
                  : isBn
                    ? "ব্যাকআপ রিকভারি কোড"
                    : "Backup Recovery Code"}
              </Label>
              <Input
                id="mfa-code"
                type="text"
                inputMode={mfaMode === "totp" ? "numeric" : "text"}
                autoComplete="one-time-code"
                required
                placeholder={mfaMode === "totp" ? "123456" : "xxxxx-xxxxx"}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="font-mono tracking-wider"
              />
            </div>

            {error && (
              <Alert variant="danger" role="alert">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </Alert>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              {loading
                ? isBn
                  ? "কোড যাচাই হচ্ছে..."
                  : "Verifying code..."
                : isBn
                  ? "যাচাই করে প্রবেশ করুন"
                  : "Verify & Continue"}
            </Button>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMfaMode((m) => (m === "totp" ? "backup" : "totp"));
                  setCode("");
                  setError(null);
                }}
                className="font-semibold text-primary hover:underline"
              >
                {mfaMode === "totp"
                  ? isBn
                    ? "ব্যাকআপ কোড ব্যবহার করুন"
                    : "Use a backup code instead"
                  : isBn
                    ? "অথেনটিকেটর কোড ব্যবহার করুন"
                    : "Use authenticator code instead"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("credentials");
                  setCode("");
                  setError(null);
                }}
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {isBn ? "লগইনে ফিরে যান" : "Back to sign-in"}
              </button>
            </div>
          </form>
        )}

        <div className="border-t border-border-muted pt-3 text-center text-xs">
          <Link href="/" className="font-semibold text-primary hover:underline">
            {isBn ? "পাবলিক হোমপেজে ফিরে যান" : "Return to Public Homepage"}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <Suspense fallback={<div className="h-72 rounded-xl bg-surface-muted" />}>
        <StaffLoginForm />
      </Suspense>
    </div>
  );
}
