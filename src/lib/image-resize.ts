const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.85;

function extensionOf(file: File): string {
  return file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "jpg";
}

/** Target size with the longest edge capped at MAX_EDGE, aspect ratio preserved. */
export function fitWithin(width: number, height: number, maxEdge = MAX_EDGE) {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/**
 * Shrink a photo to a web-friendly JPEG before it is committed to the repo.
 * Phone photos are several MB each; the site never shows them larger than this.
 * Falls back to the original file if the browser can't decode or re-encode it.
 */
export async function downscaleImage(file: File): Promise<{ blob: Blob; extension: string }> {
  const original = { blob: file, extension: extensionOf(file) };
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = fitWithin(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY)
    );
    // Keep the original when re-encoding didn't help (already small and well compressed).
    if (!blob || blob.size >= file.size) return original;
    return { blob, extension: "jpg" };
  } catch {
    return original;
  }
}
