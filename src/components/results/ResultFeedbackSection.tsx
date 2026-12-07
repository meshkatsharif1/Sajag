"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import { trackResultEvent } from "@/lib/analytics/events";

interface ResultFeedbackSectionProps {
  analysisId: string;
  locale: "bn" | "en";
}

export function ResultFeedbackSection({
  analysisId,
  locale,
}: ResultFeedbackSectionProps) {
  const isBn = locale === "bn";
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [decisionOutcome, setDecisionOutcome] = useState<
    "confirmed" | "changed" | "unsure"
  >("confirmed");

  async function submitFeedback(helpful: boolean) {
    if (submitting || submitted) return;
    setSubmitting(true);
    setFeedbackMessage(null);

    try {
      await apiRequest<{ recorded: boolean }>("/api/v1/feedback", {
        method: "POST",
        body: {
          analysisId,
          helpful,
          decisionOutcome,
          category: helpful ? "correct_assessment" : "unclear_or_incorrect",
        },
      });
      setSubmitted(true);
      trackResultEvent({
        type: "feedback_submitted",
        helpful,
        decisionOutcome,
      });
      setFeedbackMessage(
        isBn
          ? "আপনার মতামতের জন্য ধন্যবাদ! এটি কেবল গুণগত মানোন্নয়নে ব্যবহৃত হবে।"
          : "Thank you for your feedback! It helps improve SAJAG's guidance.",
      );
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 503) {
        setSubmitted(true);
        setFeedbackMessage(
          isBn
            ? "মতামত গ্রহণ করা হয়েছে (স্থানীয় প্রিভিউ মোডে সংরক্ষিত হয়নি)।"
            : "Feedback noted (persistent storage is not enabled in this preview environment).",
        );
      } else {
        setFeedbackMessage(
          isBn
            ? "মতামত পাঠানো যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।"
            : "Could not submit feedback right now. Please try again.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-label={isBn ? "ব্যবহারকারীর মতামত" : "Assessment feedback"}
      className="rounded-lg border border-border bg-muted/20 p-4 space-y-3"
    >
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-foreground">
          {isBn
            ? "এই ফলাফলটি কি আপনার সিদ্ধান্ত নিতে সাহায্য করেছে?"
            : "Was this assessment helpful?"}
        </h3>
        <p className="text-xs text-muted-foreground">
          {isBn
            ? "মতামত ঐচ্ছিক এবং এটি কোনো ব্যক্তিগত তথ্য সংগ্রহ করে না।"
            : "Feedback is optional, private, and does not alter verdicts automatically."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <label
          htmlFor={`outcome-${analysisId}`}
          className="text-muted-foreground"
        >
          {isBn ? "আপনার পদক্ষেপ:" : "Decision impact:"}
        </label>
        <select
          id={`outcome-${analysisId}`}
          value={decisionOutcome}
          disabled={submitted}
          onChange={(e) =>
            setDecisionOutcome(
              e.target.value as "confirmed" | "changed" | "unsure",
            )
          }
          className="rounded border border-border bg-background px-2 py-1 text-xs"
        >
          <option value="confirmed">
            {isBn ? "সন্দেহ নিশ্চিত হয়েছে" : "Confirmed my caution"}
          </option>
          <option value="changed">
            {isBn ? "সিদ্ধান্ত পরিবর্তন করেছি" : "Changed my decision"}
          </option>
          <option value="unsure">
            {isBn ? "এখনো নিশ্চিত নই" : "Still unsure"}
          </option>
        </select>
      </div>

      {!submitted && (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={submitting}
            onClick={() => submitFeedback(true)}
          >
            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
            {isBn ? "হ্যাঁ, সহায়ক" : "Helpful"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={submitting}
            onClick={() => submitFeedback(false)}
          >
            <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
            {isBn ? "অস্পষ্ট বা ভুল" : "Needs improvement"}
          </Button>
        </div>
      )}

      {feedbackMessage && (
        <Alert variant="info" role="status">
          <p className="text-xs">{feedbackMessage}</p>
        </Alert>
      )}
    </section>
  );
}
