"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/localization/context";
import type { QuizQuestion } from "@/server/awareness/types";

export function QuizzesClient({ questions }: { questions: QuizQuestion[] }) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const [answers, setAnswers] = useState<Record<string, string>>({});

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <Link
        href="/learn"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {isBn ? "সচেতনতা কেন্দ্রে ফিরে যান" : "Back to Awareness Centre"}
      </Link>

      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-primary">
          {isBn
            ? "ইন্টারেক্টিভ প্রতারণা সচেতনতা কুইজ"
            : "Interactive Scam Awareness Quizzes"}
        </h1>
        <p className="text-sm text-text-secondary">
          {isBn
            ? "কাল্পনিক দৃশ্যপট দেখে প্রতারণার লক্ষণ ও বৈধ বার্তার পার্থক্য অনুশীলন করুন (কোনো অ্যাকাউন্ট বা ব্যক্তিগত তথ্য লাগে না)।"
            : "Practise spotting warning signs and distinguishing legitimate messages using fictional scenarios (no login or personal data required)."}
        </p>
      </header>

      <div className="space-y-4">
        {questions.map((q, idx) => {
          const chosenId = answers[q.id];
          const chosenOpt = q.options.find((o) => o.id === chosenId);

          return (
            <Card key={q.id}>
              <CardContent className="space-y-3 p-5">
                <p className="text-xs font-mono text-muted-foreground">
                  {isBn
                    ? `প্রশ্ন ${idx + 1}/${questions.length}`
                    : `Scenario ${idx + 1}/${questions.length}`}{" "}
                  · {isBn ? "কাল্পনিক অনুশীলন" : "Fictional exercise"}
                </p>
                <h2 className="text-base font-semibold text-foreground">
                  {isBn ? q.questionBn : q.questionEn}
                </h2>
                <div className="space-y-2">
                  {q.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={chosenId === opt.id}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                      }
                      className={`w-full rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${
                        chosenId === opt.id
                          ? "border-primary bg-primary/10 font-medium"
                          : "border-border bg-background hover:bg-muted"
                      }`}
                    >
                      {isBn ? opt.textBn : opt.textEn}
                    </button>
                  ))}
                </div>

                {chosenOpt && (
                  <Alert
                    variant={chosenOpt.isCorrect ? "success" : "warning"}
                    role="status"
                  >
                    {chosenOpt.isCorrect ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <div className="space-y-1 text-xs">
                      <p className="font-semibold">
                        {chosenOpt.isCorrect
                          ? isBn
                            ? "সঠিক সিদ্ধান্ত!"
                            : "Good choice!"
                          : isBn
                            ? "আরেকটু সতর্কভাবে দেখুন:"
                            : "Look closer:"}
                      </p>
                      <p>{isBn ? q.explanationBn : q.explanationEn}</p>
                    </div>
                  </Alert>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {Object.keys(answers).length > 0 && (
        <Button type="button" variant="outline" onClick={() => setAnswers({})}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {isBn ? "আবার অনুশীলন করুন" : "Try again"}
        </Button>
      )}
    </div>
  );
}
