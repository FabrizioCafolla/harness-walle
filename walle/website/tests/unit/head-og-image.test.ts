import { readFileSync } from "node:fs";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import Head from "../../src/@walle/components/features/Head.astro";
import config from "../../src/@walle/config";
import { isGeneratedOgImage, ogImageUrl } from "../../src/@walle/og/url";

async function render(props: Record<string, unknown>): Promise<Record<string, string>> {
  const container = await AstroContainer.create({ astroConfig: { site: "https://example.com" } });
  const html = await container.renderToString(Head, {
    props: { title: "Page", ...props },
    request: new Request("https://example.com/page/"),
  });
  const tags = html.matchAll(
    /<meta (?:property|name)="((?:og|twitter):image[^"]*)" content="([^"]*)"/g
  );
  return Object.fromEntries([...tags].map((m) => [m[1], m[2]]));
}

describe("social image tags", () => {
  it("emits the declared size and alternative text of the page's image", async () => {
    const tags = await render({
      ogImage: "/social.png",
      ogImageWidth: 800,
      ogImageHeight: 418,
      ogImageAlt: "A workshop",
    });
    expect(tags).toEqual({
      "og:image": "https://example.com/social.png",
      "og:image:width": "800",
      "og:image:height": "418",
      "og:image:alt": "A workshop",
      "twitter:image": "https://example.com/social.png",
      "twitter:image:alt": "A workshop",
    });
  });

  it("adds nothing for an image the page does not describe", async () => {
    const tags = await render({ ogImage: "https://cdn.example.com/a.png" });
    expect(Object.keys(tags)).toEqual(["og:image", "twitter:image"]);
  });

  it("gives the generated default its size and ignores values without an image", async () => {
    expect(config.app.seo?.ogImage?.enabled).toBe(true);
    const tags = await render({ ogImageWidth: 10, ogImageAlt: "Not this one" });
    expect(tags["og:image:width"]).toBe("1200");
    expect(tags["og:image:height"]).toBe("630");
    expect(tags).not.toHaveProperty("og:image:alt");
    expect(tags).not.toHaveProperty("twitter:image:alt");
  });

  it("recognizes only the paths the /og route renders", () => {
    expect(isGeneratedOgImage(ogImageUrl())).toBe(true);
    for (const collection of config.app.seo?.ogImage?.collections ?? [])
      expect(isGeneratedOgImage(ogImageUrl(collection, "entry"))).toBe(true);
    expect(isGeneratedOgImage(ogImageUrl("unlisted", "entry"))).toBe(false);
    expect(isGeneratedOgImage("/social.png")).toBe(false);
  });
});

describe("social image props", () => {
  it("are forwarded by every layout that takes a social image", () => {
    for (const [layout, prefix] of [
      ["AbstractLayout", "ogImage"],
      ["DetailLayout", "headerOgImage"],
      ["BlogPostLayout", "headerOgImage"],
    ]) {
      const source = readFileSync(
        new URL(`../../src/@walle/layouts/${layout}.astro`, import.meta.url),
        "utf8"
      );
      for (const name of ["Width", "Height", "Alt"])
        expect(source, layout).toContain(`${prefix}${name}={`);
    }
  });
});
