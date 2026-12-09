import { handleApiError, jsonOk, requireSameOrigin } from "@/lib/api-helpers";
import { signOutUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  try {
    await signOutUser();
    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
