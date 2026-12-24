/**
 * Your part. Plain functions, no React. Run `npm test` to see what is left.
 *
 *   1. calculateSize - the size calculation
 *   2. compressImage - compression with canvas
 *   3. Web Worker    - once 1 and 2 work in the browser, create worker.ts here,
 *      call compressImage inside it, and have ImageTool.tsx talk to the worker:
 *      new Worker(new URL("./worker.ts", import.meta.url))
 */

export type OutputFormat = "image/jpeg" | "image/png" | "image/webp";

export interface Size {
  width: number;
  height: number;
}

/** A missing value means "no limit" on that side. */
export interface SizeLimits {
  maxWidth?: number;
  maxHeight?: number;
}

export interface CompressOptions extends SizeLimits {
  format: OutputFormat;
  /** From 0 to 1. The browser ignores it for PNG. */
  quality: number;
}

export interface CompressResult extends Size {
  blob: Blob;
}

/**
 * The largest size that fits inside the limits.
 * - keeps the proportions
 * - never enlarges
 * - returns whole pixels, at least 1 on each side
 */
export function calculateSize(original: Size, limits: SizeLimits): Size {
  const s = Math.min(1, (limits.maxWidth ?? Infinity) / original.width, (limits.maxHeight ?? Infinity) / original.height); return { width: Math.max(1, Math.round(original.width * s)), height: Math.max(1, Math.round(original.height * s)) };
}

/**
 * Resizes and re-encodes an image.
 *
 * Use createImageBitmap and OffscreenCanvas (the tests expect them). Both also
 * work inside a Web Worker, so step 3 won't need a rewrite.
 *
 * JPEG has no transparency, so fill the canvas with white before drawing,
 * otherwise transparent areas turn black.
 */
export async function compressImage(
  file: Blob,
  options: CompressOptions
): Promise<CompressResult> {
  const bmp = await createImageBitmap(file); const size = calculateSize(bmp, options); const c = new OffscreenCanvas(size.width, size.height); const x = c.getContext("2d")!; if (options.format === "image/jpeg") { x.fillStyle = "#fff"; x.fillRect(0, 0, size.width, size.height); } x.drawImage(bmp, 0, 0, size.width, size.height); bmp.close(); return { ...size, blob: await c.convertToBlob({ type: options.format, quality: options.quality }) };
}
