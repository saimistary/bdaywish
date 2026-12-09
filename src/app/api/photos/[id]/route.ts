import { NextResponse } from "next/server";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAuthenticatedUser,
  requireSameOrigin,
} from "@/lib/api-helpers";
import { getCurrentUser } from "@/lib/auth/session";
import {
  deleteOwnerPhoto,
  getPhotoRecordForAccessCheck,
  moderateOwnerPhoto,
  readPrivateAssetBytes,
} from "@/lib/data/repository";
import { moderationPatchSchema } from "@/lib/validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const record = await getPhotoRecordForAccessCheck(id);
    if (!record) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const { photo, page } = record;
    const user = await getCurrentUser();
    const isOwner = Boolean(user && user.id === page.owner_id);

    // Non-owners may only view approved photos on visible pages with publicGallery enabled
    if (!isOwner) {
      const isPageVisible =
        page.visibility === "public" || page.visibility === "unlisted";
      if (
        !isPageVisible ||
        photo.moderation_status !== "approved" ||
        !page.page_settings.publicGallery
      ) {
        return new NextResponse("Forbidden", { status: 403 });
      }
    }

    const asset = await readPrivateAssetBytes(photo.storage_path);
    if (!asset) {
      return new NextResponse("Not Found", { status: 404 });
    }

    return new NextResponse(new Uint8Array(asset.buffer), {
      status: 200,
      headers: {
        "Content-Type": asset.mimeType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control":
          photo.moderation_status === "approved" && !isOwner
            ? "public, max-age=300"
            : "private, no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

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

    const photo = await moderateOwnerPhoto({
      photoId: id,
      ownerId: user.id,
      status: parsed.data.moderation_status,
    });
    return jsonOk({ photo });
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
    await deleteOwnerPhoto(id, user.id);
    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
