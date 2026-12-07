import { describe, expect, it } from "vitest";
import { renderOgElement, renderOgImage } from "../../src/@walle/og/render";
import { resolveOgFonts } from "../../src/@walle/og/fonts";
import defaultTemplate, { truncateTitle } from "../../src/@walle/og/templates/default";
import type { OgTheme } from "../../src/@walle/og/theme";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function pngDimensions(png: Buffer): { width: number; height: number } {
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

// No app.json/theme.json: fonts.ts falls back to the bundled font, and the theme is a literal
// (resolveOgTheme is covered by theme.ts tests).
const theme: OgTheme = {
  siteTitle: "Test Site",
  logo: { url: "/" },
  primary: "#243b6b",
  background: "#fefefe",
  foreground: "#161616",
  fonts: resolveOgFonts(undefined, undefined, process.cwd()),
};

describe("renderOgImage", () => {
  it("produces a 1200x630 PNG entirely offline", async () => {
    const originalFetch = globalThis.fetch;
    // Rendering must work offline. satori's yoga-layout WASM loader calls `fetch()` on a
    // `data:` URI, so only an http(s) URL fails.
    globalThis.fetch = ((input: RequestInfo | URL, ...rest: unknown[]) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.startsWith("http:") || url.startsWith("https:")) {
        throw new Error(`renderOgImage must never reach the network (fetched ${url})`);
      }
      return originalFetch(input as RequestInfo, ...(rest as []));
    }) as typeof fetch;

    try {
      const png = await renderOgImage(
        { title: "Hello world", data: {} },
        { template: defaultTemplate, theme }
      );
      expect(png.subarray(0, 8)).toEqual(PNG_SIGNATURE);
      expect(pngDimensions(png)).toEqual({ width: 1200, height: 630 });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

describe("default template", () => {
  // satori sizes boxes as content-box: without it the padding pushes the site title off canvas.
  it("keeps the root padding inside the canvas", () => {
    const root = defaultTemplate({ title: "Hello world", data: {} }, theme);
    expect(root.props.style).toMatchObject({ height: "100%", boxSizing: "border-box" });
  });
});

describe("renderOgElement", () => {
  const element = {
    type: "div",
    props: {
      style: { width: "100%", height: "100%", display: "flex", backgroundColor: "#243b6b" },
      children: "Custom endpoint",
    },
  };

  it("rasterizes a site-built tree with the given fonts", async () => {
    const png = await renderOgElement(element, theme.fonts);
    expect(png.subarray(0, 8)).toEqual(PNG_SIGNATURE);
    expect(pngDimensions(png)).toEqual({ width: 1200, height: 630 });
  });

  it("honours a custom canvas size", async () => {
    const png = await renderOgElement(element, theme.fonts, { width: 600, height: 315 });
    expect(pngDimensions(png)).toEqual({ width: 600, height: 315 });
  });

  it("renders several images concurrently without blocking the event loop", async () => {
    let ticks = 0;
    const timer = setInterval(() => ticks++, 1);
    try {
      const pngs = await Promise.all(
        Array.from({ length: 4 }, () => renderOgElement(element, theme.fonts))
      );
      expect(pngs).toHaveLength(4);
      // The sync rasterizer would hold the loop for the whole batch and leave this at 0.
      expect(ticks).toBeGreaterThan(0);
    } finally {
      clearInterval(timer);
    }
  });
});

describe("truncateTitle", () => {
  it("leaves a short title untouched", () => {
    expect(truncateTitle("Short title")).toBe("Short title");
  });

  it("truncates a long title with a trailing ellipsis, capped at the max length", () => {
    const longTitle = "A very long product title that keeps going ".repeat(5);
    const truncated = truncateTitle(longTitle);
    expect(truncated.length).toBeLessThanOrEqual(90);
    expect(truncated.endsWith("…")).toBe(true);
    expect(longTitle.startsWith(truncated.slice(0, -1))).toBe(true);
  });

  it("respects a custom max length", () => {
    expect(truncateTitle("Hello world", 5)).toBe("Hell…");
  });
});
