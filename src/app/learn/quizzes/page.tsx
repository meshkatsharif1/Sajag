import type { Metadata } from "next";
import { QuizzesClient } from "@/components/learn/QuizzesClient";
import { listQuizQuestions } from "@/server/awareness/service";

export const metadata: Metadata = {
  title: "Interactive Scam Awareness Quizzes | SAJAG (সজাগ)",
};

export default function QuizzesPage() {
  const questions = listQuizQuestions();
  return <QuizzesClient questions={questions} />;
}
