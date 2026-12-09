import { z } from "zod";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAuthenticatedUser,
  requireSameOrigin,
} from "@/lib/api-helpers";
import { updateDisplayName } from "@/lib/auth/session";
import { sanitizePlainText } from "@/lib/validation";

export async function GET() {
  const { user, response } = await requireAuthenticatedUser();
  if (response) return response;
  return jsonOk({ user });
}

const patchProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(80),
});

export async function PATCH(request: Request) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  const { user, response } = await requireAuthenticatedUser();
  if (response || !user) return response;

  try {
    const body = await request.json();
    const parsed = patchProfileSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Display name must be between 2 and 80 characters.", 400);
    }

    const cleanName = sanitizePlainText(parsed.data.displayName);
    const res = await updateDisplayName(user.id, cleanName);
    if (!res.ok) {
      return jsonError(res.error || "Failed to update profile.", 400);
    }
    return jsonOk({ ok: true, displayName: cleanName });
  } catch (err) {
    return handleApiError(err);
  }
}
