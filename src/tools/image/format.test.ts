import { describe, expect, it } from "vitest";
import { formatBytes, isSupportedFormat, outputFileName } from "./format";

describe("format helpers", () => {
  it("accepts only JPEG, PNG and WebP", () => {
    expect(isSupportedFormat("image/webp")).toBe(true);
    expect(isSupportedFormat("image/heic")).toBe(false);
  });

  it("shows file sizes in a readable unit", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(2 * 1024 * 1024)).toBe("2.00 MB");
  });

  it("names the download after the original and the new format", () => {
    expect(outputFileName("my.photo.png", "image/webp")).toBe(
      "my.photo-compressed.webp"
    );
    expect(outputFileName("scan", "image/jpeg")).toBe("scan-compressed.jpg");
  });
});
