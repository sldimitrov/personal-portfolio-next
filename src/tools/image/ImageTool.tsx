"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type DragEvent } from "react";
import {
  FORMATS,
  formatBytes,
  isSupportedFormat,
  outputFileName,
} from "./format";
import { compressImage, type OutputFormat, type Size } from "./logic";

interface Picture extends Size {
  url: string;
  bytes: number;
}

interface Source extends Picture {
  file: File;
}

interface Result extends Picture {
  type: string;
  fileName: string;
}

const FIELD_CLASS =
  "w-full rounded-lg border border-line-strong bg-white px-4 py-2 text-fg";

/** Empty or invalid input means "no limit" */
function toLimit(value: string): number | undefined {
  const number = Math.floor(Number(value));
  return number > 0 ? number : undefined;
}

function Preview({ title, picture }: { title: string; picture: Picture }) {
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <Image
        src={picture.url}
        alt={`${title} image preview`}
        width={picture.width}
        height={picture.height}
        unoptimized
        className="h-64 w-full rounded-lg border border-line bg-navy-50 object-contain"
      />
      <figcaption className="text-sm text-muted">
        <span className="font-medium text-fg">{title}:</span> {picture.width} ×{" "}
        {picture.height} px, {formatBytes(picture.bytes)}
      </figcaption>
    </figure>
  );
}

export default function ImageTool() {
  const [source, setSource] = useState<Source | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [maxWidth, setMaxWidth] = useState("");
  const [maxHeight, setMaxHeight] = useState("");
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [quality, setQuality] = useState(80);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  // Bumped when the input changes, so that late results are thrown away
  const version = useRef(0);

  // Object URLs hold the file in memory until revoked
  useEffect(() => {
    if (!source) return;
    return () => URL.revokeObjectURL(source.url);
  }, [source]);

  useEffect(() => {
    if (!result) return;
    return () => URL.revokeObjectURL(result.url);
  }, [result]);

  const discardResult = () => {
    version.current += 1;
    setResult(null);
    setError("");
    setIsBusy(false);
  };

  const openFile = async (file: File | undefined) => {
    if (!file) return;
    discardResult();
    const current = version.current;

    if (!isSupportedFormat(file.type)) {
      setSource(null);
      setError("Please choose a JPEG, PNG or WebP image.");
      return;
    }

    const url = URL.createObjectURL(file);
    try {
      const image = new window.Image();
      image.src = url;
      await image.decode();
      if (current !== version.current) {
        URL.revokeObjectURL(url);
        return;
      }
      setFormat(file.type);
      setSource({
        file,
        url,
        bytes: file.size,
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
    } catch {
      URL.revokeObjectURL(url);
      if (current !== version.current) return;
      setSource(null);
      setError("This file could not be read as an image.");
    }
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    openFile(event.dataTransfer.files[0]);
  };

  const compress = async () => {
    if (!source) return;
    discardResult();
    const current = version.current;
    setIsBusy(true);

    try {
      const output = await compressImage(source.file, {
        format,
        quality: quality / 100,
        maxWidth: toLimit(maxWidth),
        maxHeight: toLimit(maxHeight),
      });
      if (current !== version.current) return;
      setResult({
        url: URL.createObjectURL(output.blob),
        bytes: output.blob.size,
        width: output.width,
        height: output.height,
        type: output.blob.type,
        fileName: outputFileName(source.file.name, output.blob.type),
      });
    } catch (cause) {
      console.warn("Image processing failed:", cause);
      if (current !== version.current) return;
      setError(
        cause instanceof Error ? cause.message : "The image could not be processed."
      );
    } finally {
      if (current === version.current) setIsBusy(false);
    }
  };

  const change = source && result
    ? Math.round((result.bytes / source.bytes - 1) * 100)
    : 0;

  return (
    <div className="flex flex-col gap-6">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-within:border-accent ${
          isDragging
            ? "border-accent bg-navy-100"
            : "border-line-strong bg-surface hover:bg-navy-50"
        }`}
      >
        <span className="font-medium text-fg">
          {source ? source.file.name : "Drop an image here or click to choose"}
        </span>
        <span className="text-sm text-muted">JPEG, PNG or WebP</span>
        <input
          type="file"
          accept={FORMATS.map((item) => item.value).join(",")}
          className="sr-only"
          onChange={(event) => {
            openFile(event.target.files?.[0]);
            // Lets the same file be chosen again
            event.target.value = "";
          }}
        />
      </label>

      {source && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            compress();
          }}
          onChange={discardResult}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-2 text-sm font-medium text-fg">
              Max width (px)
              <input
                type="number"
                min={1}
                inputMode="numeric"
                placeholder={String(source.width)}
                value={maxWidth}
                onChange={(event) => setMaxWidth(event.target.value)}
                className={FIELD_CLASS}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-fg">
              Max height (px)
              <input
                type="number"
                min={1}
                inputMode="numeric"
                placeholder={String(source.height)}
                value={maxHeight}
                onChange={(event) => setMaxHeight(event.target.value)}
                className={FIELD_CLASS}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-fg">
              Save as
              <select
                value={format}
                onChange={(event) =>
                  setFormat(event.target.value as OutputFormat)
                }
                className={FIELD_CLASS}
              >
                {FORMATS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-2 text-sm font-medium text-fg">
            Quality: {format === "image/png" ? "not used for PNG" : `${quality}%`}
            <input
              type="range"
              min={1}
              max={100}
              value={quality}
              disabled={format === "image/png"}
              onChange={(event) => setQuality(Number(event.target.value))}
              className="w-full accent-navy-600 disabled:opacity-40"
            />
          </label>

          <button
            type="submit"
            disabled={isBusy}
            className="btn btn-primary w-fit disabled:opacity-50"
          >
            {isBusy ? "Processing…" : "Compress image"}
          </button>
        </form>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {source && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Preview title="Before" picture={source} />
          {result && <Preview title="After" picture={result} />}
        </div>
      )}

      <div role="status">
        {result && (
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={result.url}
              download={result.fileName}
              className="btn btn-primary"
            >
              Download
            </a>
            <span className="text-sm text-body">
              {change === 0
                ? "Same file size"
                : `${Math.abs(change)}% ${change < 0 ? "smaller" : "larger"}`}
              {/* Some browsers can't save every format and fall back to PNG */}
              {result.type !== format &&
                ". Your browser can't save this format, so it was saved as PNG."}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
