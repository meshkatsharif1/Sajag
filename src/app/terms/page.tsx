import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms of Use — SAJAG (সজাগ)",
  description:
    "General terms of use, advisory nature, acceptable use, and limitations of SAJAG.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Terms of Use (ব্যবহারের শর্তাবলি)
        </h1>
        <p className="text-sm text-text-secondary">
          Draft baseline terms subject to ongoing Bangladesh legal counsel
          review.
        </p>
      </header>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">1. Advisory Nature Only</h2>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-text-secondary">
          <p>
            SAJAG provides automated risk signals and educational digital-safety
            guidance. Verdicts are advisory indicators only and do not
            constitute legal advice, financial guarantees, or official
            law-enforcement determinations.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">2. Acceptable Use</h2>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-text-secondary">
          <p>
            You agree not to abuse rate limits, submit false or harassing
            reports, attempt unauthorised access, or submit others&apos; private
            credentials (such as OTPs, PINs, or passwords).
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">
            3. Service Availability &amp; Privacy
          </h2>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-text-secondary">
          <p>
            SAJAG is provided on an as-available basis. Please review our{" "}
            <Link href="/privacy" className="text-primary underline">
              Privacy Policy
            </Link>{" "}
            for details on how submitted content is handled.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
