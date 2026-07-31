import { describe, expect, it } from "vitest";
import hotspotImageService from "../src/service.ts";

const imageConfig = {} as never;

const options = (hotspot?: unknown) =>
  ({
    src: { src: "/cat.jpg", width: 1600, height: 900, format: "jpg" },
    width: 400,
    height: 400,
    alt: "a cat",
    ...(hotspot === undefined ? {} : { hotspot }),
  }) as never;

describe("getHTMLAttributes", () => {
  it("strips the hotspot prop", () => {
    for (const hotspot of ["70% 34%", { x: 0.7, y: 0.34 }]) {
      const attributes = hotspotImageService.getHTMLAttributes?.(
        options(hotspot),
        imageConfig,
      );
      expect(attributes).not.toHaveProperty("hotspot");
    }
  });

  it("keeps the attributes the base service emits", () => {
    const attributes = hotspotImageService.getHTMLAttributes?.(
      options("70% 34%"),
      imageConfig,
    );
    expect(attributes).toMatchObject({
      alt: "a cat",
      width: 400,
      height: 400,
      loading: "lazy",
      decoding: "async",
    });
  });

  it("is a no-op for transforms without a hotspot", () => {
    const attributes = hotspotImageService.getHTMLAttributes?.(
      options(),
      imageConfig,
    );
    expect(attributes).toMatchObject({ alt: "a cat", width: 400, height: 400 });
  });
});
