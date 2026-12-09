import { handleApiError, jsonError, jsonOk, requireSameOrigin } from "@/lib/api-helpers";
import { signInUser } from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  const ip = getClientIp(request);
  const limit = checkRateLimit(`login:${ip}`, 20, 15 * 60 * 1000);
  if (!limit.allowed) {
    return jsonError("Too many login attempts. Please wait before trying again.", 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid login details.", 400);
    }

    const result = await signInUser(parsed.data);
    if (!result.ok) {
      return jsonError(result.error, 401);
    }

    return jsonOk({ user: result.user });
  } catch (err) {
    return handleApiError(err);
  }
}
