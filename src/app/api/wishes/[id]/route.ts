import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAuthenticatedUser,
  requireSameOrigin,
} from "@/lib/api-helpers";
import { deleteOwnerWish, moderateOwnerWish } from "@/lib/data/repository";
import { moderationPatchSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  const { user, response } = await requireAuthenticatedUser();
  if (response || !user) return response;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = moderationPatchSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Invalid moderation status.", 400);
    }

    const wish = await moderateOwnerWish({
      wishId: id,
      ownerId: user.id,
      status: parsed.data.moderation_status,
    });
    return jsonOk({ wish });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  const { user, response } = await requireAuthenticatedUser();
  if (response || !user) return response;

  try {
    const { id } = await context.params;
    await deleteOwnerWish(id, user.id);
    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
