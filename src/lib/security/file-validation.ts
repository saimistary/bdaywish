import crypto from "crypto";
import { APP_CONFIG } from "@/lib/config";

export type AllowedImageMime = "image/jpeg" | "image/png" | "image/webp";

export interface ValidatedImageFile {
  mimeType: AllowedImageMime;
  extension: "jpg" | "png" | "webp";
  buffer: Buffer;
  size: number;
}

const ALLOWED_MIME_TYPES = new Set<string>([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

/**
 * Inspects file magic bytes instead of trusting file extensions or client headers.
 */
export function detectImageFormatFromBytes(
  buffer: Buffer
): { mimeType: AllowedImageMime; extension: "jpg" | "png" | "webp" } | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: "image/png", extension: "png" };
  }

  // WebP: "RIFF" .... "WEBP"
  const riff = buffer.subarray(0, 4).toString("ascii");
  const webp = buffer.subarray(8, 12).toString("ascii");
  if (riff === "RIFF" && webp === "WEBP") {
    return { mimeType: "image/webp", extension: "webp" };
  }

  return null;
}

export async function validateUploadedImage(
  file: File,
  maxMb: number = APP_CONFIG.maxUploadMb
): Promise<{ ok: true; data: ValidatedImageFile } | { ok: false; error: string }> {
  if (!file || typeof file.arrayBuffer !== "function") {
    return { ok: false, error: "Invalid image upload payload." };
  }

  const maxBytes = maxMb * 1024 * 1024;
  if (file.size <= 0) {
    return { ok: false, error: "Uploaded file is empty." };
  }
  if (file.size > maxBytes) {
    return {
      ok: false,
      error: `Image "${file.name}" exceeds the ${maxMb}MB size limit.`,
    };
  }

  if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      error: `Unsupported file type for "${file.name}". Only JPEG, PNG, and WebP images are allowed.`,
    };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detected = detectImageFormatFromBytes(buffer);

  if (!detected) {
    return {
      ok: false,
      error: `File "${file.name}" failed image signature verification. Please upload a valid JPEG, PNG, or WebP image.`,
    };
  }

  return {
    ok: true,
    data: {
      mimeType: detected.mimeType,
      extension: detected.extension,
      buffer,
      size: buffer.length,
    },
  };
}

export function generateSafeStoragePath(
  folder: string,
  extension: "jpg" | "png" | "webp"
): string {
  const safeFolder = folder.replace(/[^a-zA-Z0-9/_-]/g, "");
  const randomId = crypto.randomUUID();
  return `${safeFolder}/${randomId}.${extension}`;
}
