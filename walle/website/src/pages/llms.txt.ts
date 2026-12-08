import type { APIRoute } from "astro";
import config from "@walle/config";
import { getProducts } from "@walle/commerce/products";
import { getCollection } from "astro:content";

/**
 * /llms.txt (https://llmstxt.org): a build-time markdown index of the site for AI
 * crawlers. Lists the site identity and the page tree with descriptions from content.
 *
 * Seed file: owned by the consumer after scaffold.
 */
export const GET: APIRoute = async ({ site }) => {
  const base = (config.app.astro.basePath || "").replace(/\/$/, "");
  const url = (path: string) => new URL(`${base}${path}`, site).href;

  const posts = (await getCollection("posts"))
    .filter((post) => !post.data.draft)
    .sort(
      (a, b) =>
        new Date(b.data.publishDate ?? 0).getTime() - new Date(a.data.publishDate ?? 0).getTime()
    );

  // The showcase page is excluded from a seeded site: list it only where it exists.
  const hasShowcase = Object.keys(import.meta.glob("./showcase.astro")).length > 0;

  // Same gate as the injected /products pages: the products collection exists only with commerce on.
  const commerceOn =
    config.app.commerce?.mode === "catalog" || config.app.commerce?.mode === "shop";
  const products = commerceOn ? await getProducts() : [];

  const lines = [
    `# ${config.app.website.title}`,
    "",
    `> ${config.app.website.description}`,
    "",
    "## Pages",
    "",
    `- [Home](${url("/")})`,
    ...(hasShowcase ? [`- [Showcase](${url("/showcase")})`] : []),
    `- [Blog](${url("/blog")})`,
    ...(commerceOn ? [`- [Products](${url("/products")})`] : []),
    "",
    "## Blog posts",
    "",
    ...posts.map((post) => {
      const desc = post.data.description ? `: ${post.data.description}` : "";
      return `- [${post.data.title}](${url(`/blog/${post.id}`)})${desc}`;
    }),
    "",
    ...(commerceOn
      ? [
          "## Products",
          "",
          ...products.map((p) => {
            const desc = p.seo.description ? `: ${p.seo.description}` : "";
            return `- [${p.title}](${url(`/products/${p.handle}`)})${desc}`;
          }),
          "",
        ]
      : []),
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
