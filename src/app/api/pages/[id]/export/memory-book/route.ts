import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAuthenticatedUser,
} from "@/lib/api-helpers";
import {
  getOwnerPageById,
  listOwnerPhotos,
  listOwnerWishes,
} from "@/lib/data/repository";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, response } = await requireAuthenticatedUser();
  if (response || !user) return response;

  try {
    const { id } = await context.params;
    const page = await getOwnerPageById(id, user.id);
    if (!page) {
      return jsonError("Birthday page not found or access denied.", 404);
    }

    const wishes = await listOwnerWishes(user.id, {
      pageId: page.id,
      status: "approved",
    });
    const photos = await listOwnerPhotos(user.id, {
      pageId: page.id,
      status: "approved",
    });

    return jsonOk({
      page,
      wishes,
      photos,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
