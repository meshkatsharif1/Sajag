import { IndicatorDetailClient } from "@/components/intelligence/IndicatorDetailClient";
import { getPublicIndicatorById } from "@/server/intelligence/service";

export const dynamic = "force-dynamic";

export default async function IndicatorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = getPublicIndicatorById(id);
  return <IndicatorDetailClient item={item} />;
}
