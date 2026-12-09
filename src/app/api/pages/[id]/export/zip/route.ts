import { NextResponse } from "next/server";
import JSZip from "jszip";
import {
  handleApiError,
  jsonError,
  requireAuthenticatedUser,
} from "@/lib/api-helpers";
import {
  getOwnerPageById,
  listOwnerPhotos,
  readPrivateAssetBytes,
} from "@/lib/data/repository";
import { slugifyName } from "@/lib/utils";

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

    const approvedPhotos = await listOwnerPhotos(user.id, {
      pageId: page.id,
      status: "approved",
    });

    if (approvedPhotos.length === 0) {
      return jsonError("There are no approved photos to export yet.", 404);
    }

    const zip = new JSZip();
    const folder = zip.folder(`${slugifyName(page.birthday_person_name)}-memories`);

    let index = 1;
    for (const photo of approvedPhotos) {
      const asset = await readPrivateAssetBytes(photo.storage_path);
      if (!asset) continue;
      const ext =
        asset.mimeType === "image/png"
          ? "png"
          : asset.mimeType === "image/webp"
            ? "webp"
            : asset.mimeType === "image/svg+xml"
              ? "svg"
              : "jpg";
      const contributor = slugifyName(photo.contributor_name || "guest").slice(0, 24);
      const filename = `${String(index).padStart(2, "0")}-${contributor}.${ext}`;
      folder?.file(filename, asset.buffer);
      index += 1;
    }

    const readme = [
      `WishBloom Photo Memories Archive`,
      `Celebration: ${page.birthday_person_name}`,
      `Birthday Date: ${page.birthday_date}`,
      `Total Approved Photos: ${index - 1}`,
      ``,
      `Generated with love on WishBloom — Every wish becomes a memory.`,
    ].join("\n");
    folder?.file("README.txt", readme);

    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });
    const downloadName = `${slugifyName(page.birthday_person_name)}-wishbloom-photos.zip`;

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${downloadName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
