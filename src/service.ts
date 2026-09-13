import type { LocalImageService } from "astro";
import baseSharpService from "astro/assets/services/sharp";
import type { HotspotCoord } from "./types.js";

export type { Hotspot, HotspotCoord } from "./types.js";

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

export const parseHotspot = (value: unknown): HotspotCoord | undefined => {
  if (value == null) return undefined;
  if (typeof value === "object" && "x" in value && "y" in value) {
    const { x, y } = value as { x: unknown; y: unknown };
    if (
      typeof x === "number" &&
      typeof y === "number" &&
      isFinite(x) &&
      isFinite(y)
    ) {
      return { x: clamp01(x), y: clamp01(y) };
    }
  }
  if (typeof value === "string") {
    const m = value.match(/^\s*(-?[\d.]+)%\s+(-?[\d.]+)%\s*$/);
    if (m) {
      return {
        x: clamp01(parseFloat(m[1]) / 100),
        y: clamp01(parseFloat(m[2]) / 100),
      };
    }
  }
  return undefined;
};

const getURL: LocalImageService["getURL"] = (options, imageConfig, logger) => {
  const url = baseSharpService.getURL(options, imageConfig, logger);
  const hotspot = parseHotspot((options as { hotspot?: unknown }).hotspot);
  if (!hotspot || typeof url !== "string") return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}hotspot=${hotspot.x},${hotspot.y}`;
};

const parseURL: LocalImageService["parseURL"] = (url, imageConfig, logger) => {
  const transform = baseSharpService.parseURL(url, imageConfig, logger);
  if (!transform || transform instanceof Promise) return transform;
  const raw = url.searchParams.get("hotspot");
  if (raw) {
    const [x, y] = raw.split(",").map(parseFloat);
    if (isFinite(x) && isFinite(y)) {
      (transform as Record<string, unknown>).hotspot = { x, y };
    }
  }
  return transform;
};

// The base service forwards every prop it doesn't recognise onto the element,
// so `hotspot` has to be removed before delegating or it renders as an attribute.
const getHTMLAttributes: LocalImageService["getHTMLAttributes"] = (
  options,
  imageConfig,
  logger,
) => {
  const { hotspot: _hotspot, ...rest } = options as {
    hotspot?: unknown;
  } & typeof options;
  return baseSharpService.getHTMLAttributes?.(rest, imageConfig, logger) ?? {};
};

const transform: LocalImageService["transform"] = async (
  inputBuffer,
  transformOptions,
  config,
  logger,
) => {
  const hotspot = parseHotspot(
    (transformOptions as { hotspot?: unknown }).hotspot,
  );
  if (!hotspot || !transformOptions.width || !transformOptions.height) {
    return baseSharpService.transform(
      inputBuffer,
      transformOptions,
      config,
      logger,
    );
  }

  const { default: sharp } = await import("sharp");
  const img = sharp(inputBuffer, { failOn: "none", pages: -1 }).rotate();
  const meta = await img.metadata();
  const srcW = meta.width;
  const srcH = meta.height;
  if (!srcW || !srcH) {
    return baseSharpService.transform(
      inputBuffer,
      transformOptions,
      config,
      logger,
    );
  }

  const targetW = Math.round(Number(transformOptions.width));
  const targetH = Math.round(Number(transformOptions.height));
  const targetAR = targetW / targetH;
  const srcAR = srcW / srcH;

  // Largest rect of the target AR that fits in the source.
  let cropW: number;
  let cropH: number;
  if (srcAR > targetAR) {
    cropH = srcH;
    cropW = Math.round(srcH * targetAR);
  } else {
    cropW = srcW;
    cropH = Math.round(srcW / targetAR);
  }

  // Center the rect on the hotspot, then clamp inside the source.
  let left = Math.round(hotspot.x * srcW - cropW / 2);
  let top = Math.round(hotspot.y * srcH - cropH / 2);
  left = Math.max(0, Math.min(left, srcW - cropW));
  top = Math.max(0, Math.min(top, srcH - cropH));

  const cropped = await img
    .extract({ left, top, width: cropW, height: cropH })
    .toBuffer();

  // Cropped buffer is already at target AR — delegate the final resize
  // + format encode to the base service so we don't reimplement it.
  return baseSharpService.transform(cropped, transformOptions, config, logger);
};

/**
 * LocalImageService that wraps the default Sharp service and adds
 * hotspot cropping when a transform has `hotspot: {x, y}` or
 * `hotspot: "<n>% <n>%"`. All other transforms pass through unchanged.
 */
const hotspotImageService: LocalImageService = {
  ...baseSharpService,
  propertiesToHash: [
    "src",
    "width",
    "height",
    "format",
    "quality",
    "fit",
    "position",
    "background",
    "hotspot",
  ],
  getURL,
  parseURL,
  getHTMLAttributes,
  transform,
};

export default hotspotImageService;
