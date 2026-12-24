import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { calculateSize, compressImage } from "./logic";

describe("calculateSize", () => {
  const photo = { width: 4000, height: 3000 };

  it("keeps the original size when there are no limits", () => {
    expect(calculateSize(photo, {})).toEqual(photo);
  });

  it("scales down to the maximum width", () => {
    expect(calculateSize(photo, { maxWidth: 2000 })).toEqual({
      width: 2000,
      height: 1500,
    });
  });

  it("scales down to the maximum height", () => {
    expect(calculateSize(photo, { maxHeight: 600 })).toEqual({
      width: 800,
      height: 600,
    });
  });

  it("obeys the stricter of two limits", () => {
    expect(calculateSize(photo, { maxWidth: 2000, maxHeight: 900 })).toEqual({
      width: 1200,
      height: 900,
    });
  });

  it("never enlarges", () => {
    const small = { width: 800, height: 600 };
    expect(
      calculateSize(small, { maxWidth: 2000, maxHeight: 2000 })
    ).toEqual(small);
  });

  it("returns whole pixels", () => {
    expect(
      calculateSize({ width: 1000, height: 667 }, { maxWidth: 300 })
    ).toEqual({ width: 300, height: 200 });
  });

  it("never returns a side of 0 pixels", () => {
    expect(
      calculateSize({ width: 5000, height: 2 }, { maxWidth: 100 })
    ).toEqual({ width: 100, height: 1 });
  });
});

describe("compressImage", () => {
  // Node has no canvas, so these fakes record what your code asks of it
  const bitmap = { width: 4000, height: 3000, close: vi.fn() };
  const context = { fillStyle: "", fillRect: vi.fn(), drawImage: vi.fn() };
  const convertToBlob = vi.fn(
    async ({ type }: { type: string }) => new Blob(["x"], { type })
  );

  beforeEach(() => {
    vi.stubGlobal("createImageBitmap", vi.fn(async () => bitmap));
    vi.stubGlobal(
      "OffscreenCanvas",
      class {
        constructor(
          public width: number,
          public height: number
        ) {}
        getContext = () => context;
        convertToBlob = convertToBlob;
      }
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  const file = new Blob(["original"], { type: "image/png" });

  it("draws the image at the new size", async () => {
    await compressImage(file, {
      format: "image/webp",
      quality: 0.7,
      maxWidth: 2000,
    });

    expect(context.drawImage).toHaveBeenCalledWith(bitmap, 0, 0, 2000, 1500);
  });

  it("encodes with the chosen format and quality", async () => {
    await compressImage(file, { format: "image/webp", quality: 0.7 });

    expect(convertToBlob).toHaveBeenCalledWith({
      type: "image/webp",
      quality: 0.7,
    });
  });

  it("returns the new file and its size", async () => {
    const result = await compressImage(file, {
      format: "image/jpeg",
      quality: 0.8,
      maxHeight: 600,
    });

    expect(result).toMatchObject({ width: 800, height: 600 });
    expect(result.blob.type).toBe("image/jpeg");
  });

  it("paints a white background before drawing a JPEG", async () => {
    await compressImage(file, { format: "image/jpeg", quality: 0.8 });

    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 4000, 3000);
    expect(context.fillRect.mock.invocationCallOrder[0]).toBeLessThan(
      context.drawImage.mock.invocationCallOrder[0]
    );
  });
});
