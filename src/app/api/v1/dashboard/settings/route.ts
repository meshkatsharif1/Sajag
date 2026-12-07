import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/validation/api";
import {
  getDashboardSession,
  getOrInitProfile,
  getUserConsentSettings,
  updateProfile,
  updateUserConsentSettings,
} from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

const patchSettingsSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  preferredLanguage: z.enum(["bn", "en"]).optional(),
  timezone: z.string().trim().min(2).max(64).optional(),
  researchContribution: z.boolean().optional(),
});

export async function GET() {
  const session = await getDashboardSession();
  if (!session) {
    return apiError("AUTHENTICATION_ERROR", "Authentication required.", 401);
  }
  return apiSuccess({
    profile: getOrInitProfile(session),
    consent: getUserConsentSettings(session.userId),
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getDashboardSession();
  if (!session) {
    return apiError("AUTHENTICATION_ERROR", "Authentication required.", 401);
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("VALIDATION_ERROR", "Malformed JSON body.", 400);
  }
  const parsed = patchSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid settings payload.", 400);
  }

  const profile = updateProfile(session, {
    displayName: parsed.data.displayName,
    preferredLanguage: parsed.data.preferredLanguage,
    timezone: parsed.data.timezone,
  });
  const consent =
    parsed.data.researchContribution !== undefined
      ? updateUserConsentSettings(
          session.userId,
          parsed.data.researchContribution,
        )
      : getUserConsentSettings(session.userId);

  return apiSuccess({ profile, consent });
}
