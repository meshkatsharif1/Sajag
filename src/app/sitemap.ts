import type { MetadataRoute } from "next";
import { parseClientEnv } from "@/config/env";
import { listPublishedAwareness } from "@/server/awareness/service";

export default function sitemap(): MetadataRoute.Sitemap {
  const { NEXT_PUBLIC_APP_URL } = parseClientEnv();
  const base = NEXT_PUBLIC_APP_URL.replace(/\/$/, "");

  const staticRoutes = [
    "",
    "/check/message",
    "/check/url",
    "/intelligence",
    "/learn",
    "/learn/what-to-do",
    "/learn/quizzes",
    "/learn/glossary",
    "/learn/faq",
    "/about",
    "/how-it-works",
    "/privacy",
    "/terms",
    "/help",
    "/report",
  ];

  const publishedSlugs = listPublishedAwareness().map(
    (a) => `/learn/${a.slug}`,
  );

  return [...staticRoutes, ...publishedSlugs].map((route) => ({
    url: `${base}${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : 0.7,
  }));
}
