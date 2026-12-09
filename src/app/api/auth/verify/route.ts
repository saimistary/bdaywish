import { handleApiError, jsonError, jsonOk, requireSameOrigin } from "@/lib/api-helpers";
import { verifyLocalEmail } from "@/lib/auth/session";

export async function POST(request: Request) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  try {
    const body = (await request.json().catch(() => ({}))) as { token?: string };
    const result = await verifyLocalEmail(body.token);
    if (!result.ok) {
      return jsonError(result.error || "Verification failed.", 400);
    }
    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
