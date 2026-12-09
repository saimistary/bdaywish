import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAuthenticatedUser,
  requireSameOrigin,
} from "@/lib/api-helpers";
import {
  deleteBirthdayPage,
  getOwnerPageById,
  updateBirthdayPage,
} from "@/lib/data/repository";
import { sanitizePlainText, updatePageSchema } from "@/lib/validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, response } = await requireAuthenticatedUser();
  if (response || !user) return response;

  try {
    const { id } = await context.params;
    const page = await getOwnerPageById(id, user.id);
    if (!page) return jsonError("Birthday page not found.", 404);
    return jsonOk({ page });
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
    const parsed = updatePageSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid update payload.", 400);
    }

    const patch = {
      ...parsed.data,
      ...(parsed.data.birthday_person_name !== undefined && {
        birthday_person_name: sanitizePlainText(parsed.data.birthday_person_name),
      }),
      ...(parsed.data.description !== undefined && {
        description: sanitizePlainText(parsed.data.description),
      }),
      ...(parsed.data.page_settings && {
        page_settings: {
          ...parsed.data.page_settings,
          ...(parsed.data.page_settings.headline !== undefined && {
            headline: sanitizePlainText(parsed.data.page_settings.headline),
          }),
          ...(parsed.data.page_settings.personalMessage !== undefined && {
            personalMessage: sanitizePlainText(
              parsed.data.page_settings.personalMessage
            ),
          }),
        },
      }),
    };

    const page = await updateBirthdayPage({
      pageId: id,
      ownerId: user.id,
      patch,
    });

    return jsonOk({ page });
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
    await deleteBirthdayPage(id, user.id);
    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
