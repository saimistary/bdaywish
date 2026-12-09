import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAuthenticatedUser,
  requireSameOrigin,
} from "@/lib/api-helpers";
import { deleteUserAccount } from "@/lib/auth/session";

export async function DELETE(request: Request) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  const { user, response } = await requireAuthenticatedUser();
  if (response || !user) return response;

  try {
    const res = await deleteUserAccount(user.id);
    if (!res.ok) {
      return jsonError(res.error || "Unable to delete account.", 400);
    }
    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
