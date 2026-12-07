import { NextRequest } from "next/server";
import { apiSuccess } from "@/lib/validation/api";
import {
  listPublicScamAlerts,
  searchPublicIntelligence,
} from "@/server/intelligence/service";
import type { IndicatorType } from "@/server/intelligence/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const query = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const typeParam = searchParams.get("type") ?? "all";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const result = searchPublicIntelligence({
    query,
    category,
    indicatorType: typeParam as IndicatorType | "all",
    page,
  });

  return apiSuccess({
    ...result,
    alerts: listPublicScamAlerts(),
  });
}
