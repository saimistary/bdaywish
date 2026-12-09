import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAuthenticatedUser,
  requireSameOrigin,
} from "@/lib/api-helpers";
import { createBirthdayPage, listOwnerPages } from "@/lib/data/repository";
import { createPageSchema, sanitizePlainText } from "@/lib/validation";

export async function GET() {
  const { user, response } = await requireAuthenticatedUser();
  if (response || !user) return response;

  try {
    const pages = await listOwnerPages(user.id);
    return jsonOk({ pages });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  const { user, response } = await requireAuthenticatedUser();
  if (response || !user) return response;

  try {
    const body = await request.json();
    const parsed = createPageSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid page details.", 400);
    }

    const page = await createBirthdayPage({
      ownerId: user.id,
      birthday_person_name: sanitizePlainText(parsed.data.birthday_person_name),
      birthday_date: parsed.data.birthday_date,
      age: parsed.data.age,
      description: sanitizePlainText(parsed.data.description),
      slug: parsed.data.slug,
      theme: parsed.data.theme,
      visibility: parsed.data.visibility,
      page_settings: parsed.data.page_settings
        ? {
            ...parsed.data.page_settings,
            headline: parsed.data.page_settings.headline
              ? sanitizePlainText(parsed.data.page_settings.headline)
              : undefined,
            personalMessage: parsed.data.page_settings.personalMessage
              ? sanitizePlainText(parsed.data.page_settings.personalMessage)
              : undefined,
          }
        : undefined,
    });

    return jsonOk({ page }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
