import { NextRequest } from "next/server";
import { apiSuccess } from "@/lib/validation/api";
import {
  FAQ_ITEMS,
  GLOSSARY_ENTRIES,
  QUIZ_QUESTIONS,
} from "@/server/awareness/catalog";
import { listPublishedAwareness } from "@/server/awareness/service";
import type { AwarenessContentType } from "@/server/awareness/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const query = searchParams.get("q") ?? undefined;
  const contentType = (searchParams.get("type") ?? "all") as
    AwarenessContentType | "all";

  const articles = listPublishedAwareness({ contentType, query });

  return apiSuccess({
    articles,
    quizzes: QUIZ_QUESTIONS,
    glossary: GLOSSARY_ENTRIES,
    faqs: FAQ_ITEMS,
  });
}
