import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAuthenticatedUser,
  requireSameOrigin,
} from "@/lib/api-helpers";
import {
  deletePrivateAsset,
  getOwnerPageById,
  updateBirthdayPage,
  uploadPrivateAsset,
} from "@/lib/data/repository";
import {
  generateSafeStoragePath,
  validateUploadedImage,
} from "@/lib/security/file-validation";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  const { user, response } = await requireAuthenticatedUser();
  if (response || !user) return response;

  try {
    const { id } = await context.params;
    const page = await getOwnerPageById(id, user.id);
    if (!page) {
      return jsonError("Birthday page not found or access denied.", 404);
    }

    const formData = await request.formData();
    const kind = formData.get("kind");
    const file = formData.get("file");

    if (kind !== "profile" && kind !== "cover") {
      return jsonError("Invalid media kind. Expected 'profile' or 'cover'.", 400);
    }

    if (!(file instanceof File)) {
      return jsonError("Please select an image file to upload.", 400);
    }

    const validated = await validateUploadedImage(file);
    if (!validated.ok) {
      return jsonError(validated.error, 400);
    }

    const storagePath = generateSafeStoragePath(
      `pages/${page.id}/${kind}`,
      validated.data.extension
    );

    await uploadPrivateAsset(
      storagePath,
      validated.data.buffer,
      validated.data.mimeType
    );

    const previousPath =
      kind === "profile" ? page.profile_image : page.cover_image;
    if (previousPath) {
      await deletePrivateAsset(previousPath);
    }

    const updated = await updateBirthdayPage({
      pageId: page.id,
      ownerId: user.id,
      patch:
        kind === "profile"
          ? { profile_image: storagePath }
          : { cover_image: storagePath },
    });

    return jsonOk({
      page: updated,
      mediaUrl: `/api/pages/${page.id}/media-file?kind=${kind}&v=${Date.now()}`,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
