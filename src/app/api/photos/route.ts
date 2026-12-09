import {
  handleApiError,
  jsonOk,
  requireAuthenticatedUser,
} from "@/lib/api-helpers";
import { listOwnerPhotos } from "@/lib/data/repository";
import type { ModerationStatus } from "@/types/wishbloom";

export async function GET(request: Request) {
  const { user, response } = await requireAuthenticatedUser();
  if (response || !user) return response;

  try {
    const { searchParams } = new URL(request.url);
    const pageId = searchParams.get("pageId") || undefined;
    const statusParam = searchParams.get("status");
    const status: ModerationStatus | "all" =
      statusParam === "pending" ||
      statusParam === "approved" ||
      statusParam === "rejected"
        ? statusParam
        : "all";

    const photos = await listOwnerPhotos(user.id, { pageId, status });
    return jsonOk({ photos });
  } catch (err) {
    return handleApiError(err);
  }
}
