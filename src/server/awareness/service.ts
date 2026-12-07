import { assertAdminPermission } from "@/server/admin/permissions";
import { AppError } from "@/server/errors/app-error";
import type { ServerSessionContext } from "@/server/security/auth-boundary";
import {
  AWARENESS_ARTICLES,
  FAQ_ITEMS,
  GLOSSARY_ENTRIES,
  QUIZ_QUESTIONS,
} from "./catalog";
import type {
  AwarenessArticle,
  AwarenessContentType,
  FaqItem,
  GlossaryEntry,
  QuizQuestion,
} from "./types";

const articleStore: AwarenessArticle[] = [...AWARENESS_ARTICLES];

export function listPublishedAwareness(params?: {
  contentType?: AwarenessContentType | "all";
  query?: string;
}): AwarenessArticle[] {
  const q = params?.query?.trim().toLowerCase() ?? "";
  return articleStore.filter((art) => {
    if (art.status !== "published") return false;
    if (
      params?.contentType &&
      params.contentType !== "all" &&
      art.contentType !== params.contentType
    ) {
      return false;
    }
    if (q) {
      const hay =
        `${art.titleBn} ${art.titleEn} ${art.summaryBn} ${art.summaryEn} ${art.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getPublishedArticleBySlug(
  slug: string,
): AwarenessArticle | null {
  return (
    articleStore.find((a) => a.slug === slug && a.status === "published") ??
    null
  );
}

/**
 * Reuses Prompt 36 RBAC ('content:manage') for editorial publishing.
 */
export function publishAwarenessArticle(params: {
  session: ServerSessionContext | null;
  articleId: string;
}): AwarenessArticle {
  assertAdminPermission(params.session, "content:manage");
  const art = articleStore.find((a) => a.id === params.articleId);
  if (!art) {
    throw new AppError("NOT_FOUND", "Awareness article not found.", 404);
  }
  if (art.references.length === 0) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Cannot publish awareness content without references.",
      400,
    );
  }
  art.status = "published";
  art.lastReviewedAt = new Date().toISOString().slice(0, 10);
  return art;
}

export function searchGlossary(query?: string): GlossaryEntry[] {
  const q = query?.trim().toLowerCase() ?? "";
  if (!q) return GLOSSARY_ENTRIES;
  return GLOSSARY_ENTRIES.filter((g) =>
    `${g.term} ${g.titleBn} ${g.titleEn} ${g.definitionBn} ${g.definitionEn}`
      .toLowerCase()
      .includes(q),
  );
}

export function listFaqs(): FaqItem[] {
  return FAQ_ITEMS;
}

export function listQuizQuestions(): QuizQuestion[] {
  return QUIZ_QUESTIONS;
}
