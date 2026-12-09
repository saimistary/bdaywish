import { handleApiError, jsonError, jsonOk, requireSameOrigin } from "@/lib/api-helpers";
import { signUpUser } from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { sanitizePlainText, signupSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  const ip = getClientIp(request);
  const limit = checkRateLimit(`signup:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return jsonError("Too many signup attempts. Please wait a moment.", 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid signup details.", 400);
    }

    const result = await signUpUser({
      email: parsed.data.email,
      password: parsed.data.password,
      displayName: sanitizePlainText(parsed.data.displayName),
    });

    if (!result.ok) {
      return jsonError(result.error, 400);
    }

    return jsonOk(
      {
        user: result.user,
        requiresEmailVerification: result.requiresEmailVerification,
        ...(result.verificationCode ? { devVerificationCode: result.verificationCode } : {}),
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}
