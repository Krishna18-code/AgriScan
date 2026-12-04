import sharp, { type Metadata } from "sharp";

export const MAX_SERVER_FILE_BYTES = 5 * 1024 * 1024; // 5 MB after browser compression
const ALLOWED_FORMATS = new Set(["jpeg", "jpg", "png", "webp"]);

export interface SanitizedImage {
  base64Jpeg: string;
  mimeType: "image/jpeg";
  width: number;
  height: number;
  bytes: number;
}

/**
 * Validates actual image bytes using sharp, auto-rotates according to EXIF orientation,
 * resizes to max 1280px, and re-encodes to JPEG without metadata (stripping GPS/EXIF).
 */
export async function sanitizePlantImage(
  inputBuffer: Buffer
): Promise<SanitizedImage> {
  if (inputBuffer.length === 0 || inputBuffer.length > MAX_SERVER_FILE_BYTES) {
    throw new Error("INVALID_IMAGE_SIZE");
  }

  let metadata: Metadata;
  try {
    metadata = await sharp(inputBuffer, { failOn: "error" }).metadata();
  } catch {
    throw new Error("INVALID_IMAGE_BYTES");
  }

  if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format.toLowerCase())) {
    throw new Error("UNSUPPORTED_IMAGE_FORMAT");
  }

  // .rotate() applies EXIF orientation first; omitting .withMetadata() strips all EXIF/GPS/XMP tags.
  const { data, info } = await sharp(inputBuffer)
    .rotate()
    .resize({
      width: 1280,
      height: 1280,
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  return {
    base64Jpeg: data.toString("base64"),
    mimeType: "image/jpeg",
    width: info.width,
    height: info.height,
    bytes: data.length,
  };
}
