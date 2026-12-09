import { APP_CONFIG } from "@/lib/config";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireSameOrigin,
} from "@/lib/api-helpers";
import {
  createVisitorWishWithPhotos,
  getPublicPageBySlug,
  listPublicApprovedWishes,
} from "@/lib/data/repository";
import {
  generateSafeStoragePath,
  validateUploadedImage,
} from "@/lib/security/file-validation";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { sanitizePlainText, submitWishSchema } from "@/lib/validation";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const page = await getPublicPageBySlug(slug);
    if (!page) {
      return jsonError("Birthday page not found.", 404);
    }

    const { searchParams } = new URL(request.url);
    const limit = Number(searchParams.get("limit") || "12");
    const offset = Number(searchParams.get("offset") || "0");
    const search = searchParams.get("search") || "";
    const sort = searchParams.get("sort") === "oldest" ? "oldest" : "newest";

    const data = await listPublicApprovedWishes(page.id, {
      limit: Number.isFinite(limit) ? limit : 12,
      offset: Number.isFinite(offset) ? offset : 0,
      search,
      sort,
    });

    return jsonOk(data);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  const ip = getClientIp(request);
  const limit = checkRateLimit(`wish-submit:${ip}`, 15, 10 * 60 * 1000);
  if (!limit.allowed) {
    return jsonError(
      "You've submitted several wishes recently. Please pause a moment before sending another.",
      429,
      { "Retry-After": String(limit.retryAfterSeconds) }
    );
  }

  try {
    const { slug } = await context.params;
    const page = await getPublicPageBySlug(slug);
    if (!page) {
      return jsonError("Birthday page not found.", 404);
    }

    if (!page.page_settings.submissionsEnabled) {
      return jsonError(
        "Wish submissions are currently closed for this celebration.",
        403
      );
    }

    const formData = await request.formData();
    const anonymous = formData.get("anonymous") === "true";
    const contributorRaw = String(formData.get("contributor_name") || "");
    const relationshipRaw = String(formData.get("relationship") || "");
    const messageRaw = String(formData.get("message") || "");
    const permissionConfirmed = formData.get("permission_confirmed") === "true";
    const honeypot = String(formData.get("website") || "");

    const parsed = submitWishSchema.safeParse({
      contributor_name: contributorRaw,
      relationship: relationshipRaw || null,
      message: messageRaw,
      anonymous,
      permission_confirmed: permissionConfirmed,
      honeypot,
    });

    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message || "Please check your wish details.",
        400
      );
    }

    if (anonymous && !page.page_settings.anonymousWishesEnabled) {
      return jsonError(
        "Anonymous wishes are disabled by the page organizer.",
        400
      );
    }

    if (!anonymous && contributorRaw.trim().length < 2) {
      return jsonError("Please enter your name (at least 2 characters).", 400);
    }

    const rawFiles = formData
      .getAll("photos")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (rawFiles.length > 0 && !page.page_settings.photoUploadsEnabled) {
      return jsonError(
        "Photo uploads are disabled for this birthday page.",
        400
      );
    }

    if (rawFiles.length > APP_CONFIG.maxPhotosPerWish) {
      return jsonError(
        `You can attach up to ${APP_CONFIG.maxPhotosPerWish} photos per wish.`,
        400
      );
    }

    const uploadedFiles: {
      storagePath: string;
      buffer: Buffer;
      mimeType: string;
    }[] = [];

    for (const file of rawFiles) {
      const validated = await validateUploadedImage(file, APP_CONFIG.maxUploadMb);
      if (!validated.ok) {
        return jsonError(validated.error, 400);
      }
      uploadedFiles.push({
        storagePath: generateSafeStoragePath(
          `wishes/${page.id}`,
          validated.data.extension
        ),
        buffer: validated.data.buffer,
        mimeType: validated.data.mimeType,
      });
    }

    const result = await createVisitorWishWithPhotos({
      page,
      contributorName: sanitizePlainText(parsed.data.contributor_name),
      relationship: parsed.data.relationship
        ? sanitizePlainText(parsed.data.relationship)
        : null,
      message: sanitizePlainText(parsed.data.message),
      anonymous: parsed.data.anonymous,
      uploadedFiles,
    });

    return jsonOk(
      {
        wish: result.wish,
        photosCount: result.photos.length,
        requiresApproval: result.requiresApproval,
        message: result.requiresApproval
          ? "Your wish has been sent successfully and will appear after approval."
          : "Your birthday wish has been added. Thank you for making this day special!",
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}
