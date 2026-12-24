import type { OutputFormat } from "./logic";

export const FORMATS: { value: OutputFormat; label: string; extension: string }[] =
  [
    { value: "image/jpeg", label: "JPEG", extension: "jpg" },
    { value: "image/png", label: "PNG", extension: "png" },
    { value: "image/webp", label: "WebP", extension: "webp" },
  ];

export function isSupportedFormat(type: string): type is OutputFormat {
  return FORMATS.some((format) => format.value === type);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** "photo.png" saved as WebP becomes "photo-compressed.webp" */
export function outputFileName(name: string, type: string): string {
  const base = name.replace(/\.[^.]+$/, "") || "image";
  const extension =
    FORMATS.find((format) => format.value === type)?.extension ?? "png";
  return `${base}-compressed.${extension}`;
}
