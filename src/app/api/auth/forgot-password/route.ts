import { handleApiError, jsonError, jsonOk, requireSameOrigin } from "@/lib/api-helpers";
import { requestPasswordReset } from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { forgotPasswordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  const ip = getClientIp(request);
  const limit = checkRateLimit(`forgot:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return jsonError("Too many reset requests. Please try again later.", 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Valid email required.", 400);
    }

    const res = await requestPasswordReset(parsed.data.email);
    return jsonOk({
      ok: true,
      message:
        "If an account exists with that email, password reset instructions are ready.",
      ...(res.devResetToken ? { devResetToken: res.devResetToken } : {}),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
