import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getPublicPageByIdForMedia,
  readPrivateAssetBytes,
} from "@/lib/data/repository";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");

  if (kind !== "profile" && kind !== "cover") {
    return new NextResponse("Bad Request", { status: 400 });
  }

  const page = await getPublicPageByIdForMedia(id);
  if (!page) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const user = await getCurrentUser();
  const isOwner = Boolean(user && user.id === page.owner_id);
  const isPublished =
    page.visibility === "public" || page.visibility === "unlisted";

  if (!isOwner && !isPublished) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const storagePath = kind === "profile" ? page.profile_image : page.cover_image;
  if (!storagePath) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const asset = await readPrivateAssetBytes(storagePath);
  if (!asset) {
    return new NextResponse("Not Found", { status: 404 });
  }

  return new NextResponse(new Uint8Array(asset.buffer), {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": isOwner ? "private, max-age=60" : "public, max-age=300",
    },
  });
}
