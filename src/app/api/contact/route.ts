import { handleApiError, jsonError, jsonOk, requireSameOrigin } from "@/lib/api-helpers";
import { saveContactMessage } from "@/lib/data/repository";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { contactSchema, sanitizePlainText } from "@/lib/validation";

export async function POST(request: Request) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  const ip = getClientIp(request);
  const limit = checkRateLimit(`contact:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return jsonError("Too many messages sent. Please try again later.", 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid message.", 400);
    }

    await saveContactMessage({
      name: sanitizePlainText(parsed.data.name),
      email: parsed.data.email.trim(),
      topic: parsed.data.topic,
      pageUrl: parsed.data.pageUrl ? sanitizePlainText(parsed.data.pageUrl) : undefined,
      message: sanitizePlainText(parsed.data.message),
    });

    return jsonOk(
      {
        ok: true,
        message: "Thank you for reaching out. Our team has received your message.",
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}
