import { LearnArticleClient } from "@/components/learn/LearnArticleClient";
import { getPublishedArticleBySlug } from "@/server/awareness/service";

export default async function LearnArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getPublishedArticleBySlug(slug);
  return <LearnArticleClient guide={guide} />;
}
