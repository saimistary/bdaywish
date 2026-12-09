import { handleApiError, jsonError, jsonOk, requireSameOrigin } from "@/lib/api-helpers";
import { resetPassword } from "@/lib/auth/session";
import { resetPasswordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid password.", 400);
    }

    const res = await resetPassword({
      token: parsed.data.token,
      newPassword: parsed.data.password,
    });
    if (!res.ok) {
      return jsonError(res.error || "Could not reset password.", 400);
    }

    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
