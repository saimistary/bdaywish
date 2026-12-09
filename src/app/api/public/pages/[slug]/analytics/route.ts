import { z } from "zod";
import { handleApiError, jsonOk, requireSameOrigin } from "@/lib/api-helpers";
import { getPublicPageBySlug, recordPageAnalytic } from "@/lib/data/repository";

const analyticsSchema = z.object({
  eventType: z.enum(["page_view", "share_click"]),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const originBlock = requireSameOrigin(request);
  if (originBlock) return originBlock;

  try {
    const { slug } = await context.params;
    const page = await getPublicPageBySlug(slug);
    if (!page) return jsonOk({ ok: false });

    const body = await request.json().catch(() => ({}));
    const parsed = analyticsSchema.safeParse(body);
    if (!parsed.success) return jsonOk({ ok: false });

    await recordPageAnalytic(page.id, parsed.data.eventType);
    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
