import { describe, expect, it } from "vitest";
import { parseHotspot } from "../src/service.ts";

describe("parseHotspot", () => {
  describe("object form", () => {
    it("accepts in-range coordinates", () => {
      expect(parseHotspot({ x: 0.5, y: 0.3 })).toEqual({ x: 0.5, y: 0.3 });
      expect(parseHotspot({ x: 0, y: 0 })).toEqual({ x: 0, y: 0 });
      expect(parseHotspot({ x: 1, y: 1 })).toEqual({ x: 1, y: 1 });
    });

    it("clamps out-of-range coordinates", () => {
      expect(parseHotspot({ x: -0.1, y: 1.5 })).toEqual({ x: 0, y: 1 });
      expect(parseHotspot({ x: -10, y: 99 })).toEqual({ x: 0, y: 1 });
    });

    it("rejects non-number coordinates", () => {
      expect(parseHotspot({ x: "0.5", y: 0.3 })).toBeUndefined();
      expect(parseHotspot({ x: 0.5 })).toBeUndefined();
      expect(parseHotspot({ y: 0.5 })).toBeUndefined();
    });

    it("rejects non-finite coordinates", () => {
      expect(parseHotspot({ x: NaN, y: 0.5 })).toBeUndefined();
      expect(parseHotspot({ x: Infinity, y: 0.5 })).toBeUndefined();
    });
  });

  describe("percent string form", () => {
    it("parses standard format", () => {
      expect(parseHotspot("70% 34%")).toEqual({ x: 0.7, y: 0.34 });
      expect(parseHotspot("0% 0%")).toEqual({ x: 0, y: 0 });
      expect(parseHotspot("100% 100%")).toEqual({ x: 1, y: 1 });
    });

    it("accepts decimal percents", () => {
      expect(parseHotspot("12.5% 87.5%")).toEqual({ x: 0.125, y: 0.875 });
    });

    it("clamps negative percents", () => {
      expect(parseHotspot("-10% 50%")).toEqual({ x: 0, y: 0.5 });
    });

    it("clamps percents above 100", () => {
      expect(parseHotspot("150% 50%")).toEqual({ x: 1, y: 0.5 });
    });

    it("tolerates surrounding whitespace", () => {
      expect(parseHotspot("  70% 34%  ")).toEqual({ x: 0.7, y: 0.34 });
    });

    it("rejects malformed strings", () => {
      expect(parseHotspot("70%, 34%")).toBeUndefined();
      expect(parseHotspot("70 34")).toBeUndefined();
      expect(parseHotspot("70% 34")).toBeUndefined();
      expect(parseHotspot("abc% def%")).toBeUndefined();
      expect(parseHotspot("")).toBeUndefined();
    });
  });

  describe("nullish input", () => {
    it("returns undefined for null", () => {
      expect(parseHotspot(null)).toBeUndefined();
    });

    it("returns undefined for undefined", () => {
      expect(parseHotspot(undefined)).toBeUndefined();
    });
  });

  describe("unrelated input", () => {
    it("returns undefined for arbitrary objects", () => {
      expect(parseHotspot({ foo: "bar" })).toBeUndefined();
      expect(parseHotspot([])).toBeUndefined();
    });

    it("returns undefined for primitives", () => {
      expect(parseHotspot(42)).toBeUndefined();
      expect(parseHotspot(true)).toBeUndefined();
    });
  });
});
