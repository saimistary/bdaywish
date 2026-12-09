import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPublicPageBySlug,
  listPublicApprovedPhotos,
  listPublicApprovedWishes,
} from "@/lib/data/repository";
import { getBirthdayPageUrl } from "@/lib/utils";
import { PublicBirthdayView } from "@/components/birthday/PublicBirthdayView";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublicPageBySlug(slug);

  if (!page) {
    return {
      title: "Birthday Page Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title =
    page.page_settings.headline || `Celebrate ${page.birthday_person_name}'s Birthday`;
  const description =
    page.page_settings.personalMessage ||
    `Send your birthday wishes and share favourite memories for ${page.birthday_person_name} on WishBloom.`;
  const canonical = getBirthdayPageUrl(page.slug);

  const ogImage = page.cover_image
    ? page.cover_image.startsWith("/demo/")
      ? page.cover_image
      : `/api/pages/${page.id}/media-file?kind=cover`
    : undefined;

  return {
    title,
    description,
    alternates: { canonical },
    robots:
      page.visibility === "public"
        ? { index: true, follow: true }
        : { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

export default async function PublicBirthdayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPublicPageBySlug(slug);

  if (!page) {
    notFound();
  }

  const [{ wishes, total }, photos] = await Promise.all([
    listPublicApprovedWishes(page.id, { limit: 12, offset: 0, sort: "newest" }),
    page.page_settings.publicGallery
      ? listPublicApprovedPhotos(page.id)
      : Promise.resolve([]),
  ]);

  return (
    <PublicBirthdayView
      page={page}
      initialWishes={wishes}
      initialWishesTotal={total}
      initialPhotos={photos}
    />
  );
}
