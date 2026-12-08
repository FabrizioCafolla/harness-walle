import { describe, expect, it } from "vitest";
import {
  FIT,
  MAX_SCALE,
  clampView,
  contain,
  keyAction,
  largestWidth,
  swipeStep,
  wrap,
  zoomAt,
} from "../../src/@walle/components/features/image-viewer";

const stage = { w: 400, h: 300 };
// A landscape image fitted to that stage leaves a band above and below.
const content = { w: 400, h: 200 };

describe("contain", () => {
  it("fits the image inside the stage keeping its ratio", () => {
    expect(contain({ w: 2000, h: 1000 }, stage)).toEqual(content);
    expect(contain({ w: 1000, h: 2000 }, stage)).toEqual({ w: 150, h: 300 });
  });

  it("never enlarges a small image", () => {
    expect(contain({ w: 100, h: 200 }, stage)).toEqual({ w: 100, h: 200 });
  });

  it("takes the stage while the image size is unknown", () => {
    expect(contain({ w: 0, h: 0 }, stage)).toEqual(stage);
  });
});

describe("largestWidth", () => {
  it("reads the widest w descriptor, whatever commas the URLs hold", () => {
    expect(largestWidth("/a.webp?s=1,2 400w, /b.webp 1600w, /c.webp 800w")).toBe(1600);
    expect(largestWidth("/a.webp 2x")).toBe(0);
    expect(largestWidth("")).toBe(0);
  });
});

describe("pan limits", () => {
  it("keeps a fitted image centred", () => {
    expect(clampView({ scale: 1, x: 50, y: -50 }, content, stage)).toEqual(FIT);
  });

  it("stops at the edges of the zoomed image", () => {
    const view = clampView({ scale: 2, x: 999, y: -999 }, content, stage);
    expect(view).toEqual({ scale: 2, x: 200, y: -50 });
  });

  it("does not move along an axis where the image still fits", () => {
    expect(clampView({ scale: 1.2, x: 0, y: 40 }, content, stage).y).toBe(0);
  });
});

describe("zoom", () => {
  it("stays between fitted and the maximum", () => {
    expect(zoomAt(FIT, 0.2, content, stage).scale).toBe(1);
    expect(zoomAt(FIT, 99, content, stage).scale).toBe(MAX_SCALE);
  });

  it("keeps the point under the pointer still", () => {
    // 100px right of the centre shows image point 100 at scale 1, and still does at scale 2.
    expect(zoomAt(FIT, 2, content, stage, 100, 0)).toEqual({ scale: 2, x: -100, y: 0 });
  });

  it("recentres when going back to fitted", () => {
    expect(zoomAt({ scale: 4, x: 300, y: 100 }, 1, content, stage)).toEqual(FIT);
  });
});

describe("navigation", () => {
  it("wraps at both ends", () => {
    expect(wrap(3, 3)).toBe(0);
    expect(wrap(-1, 3)).toBe(2);
  });

  it("reads a sideways swipe, not a short or vertical one", () => {
    expect(swipeStep(-120, 10)).toBe(1);
    expect(swipeStep(120, -10)).toBe(-1);
    expect(swipeStep(-20, 0)).toBe(0);
    expect(swipeStep(-80, 100)).toBe(0);
  });

  it("changes image with the arrows only while fitted", () => {
    expect(keyAction("ArrowRight", false)).toEqual({ type: "step", by: 1 });
    expect(keyAction("ArrowRight", true)).toEqual({ type: "pan", dx: -80, dy: 0 });
    expect(keyAction("ArrowUp", true)).toEqual({ type: "pan", dx: 0, dy: 80 });
    expect(keyAction("ArrowUp", false)).toBeNull();
  });

  it("zooms with +, - and 0", () => {
    expect(keyAction("+", false)).toEqual({ type: "zoom", factor: 1.5 });
    expect(keyAction("-", true)).toEqual({ type: "zoom", factor: 1 / 1.5 });
    expect(keyAction("0", true)).toEqual({ type: "fit" });
    expect(keyAction("a", true)).toBeNull();
  });
});
