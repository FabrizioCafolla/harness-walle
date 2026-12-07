import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it, vi } from "vitest";

// Isolated in its own file: mocking @walle/config's labels here would otherwise leak into every
// other test via vi.mock's file-scoped hoisting.
vi.mock("@walle/config", async (importOriginal) => {
  const { default: config } = await importOriginal<{ default: { app: object } }>();
  const labels = {
    products: { outOfStock: "Esaurito", preorder: "Prenotabile" },
    blog: {
      title: "Diario",
      category: "Categoria",
      searchPlaceholder: "Cerca articoli",
      status: "{n} articoli",
    },
  };
  return { default: { ...config, app: { ...config.app, labels } } };
});

const { default: ProductCard } =
  await import("../../../src/@walle/components/features/Card/ProductCard.astro");
const { default: BlogPostsLayout } =
  await import("../../../src/@walle/layouts/BlogPostsLayout.astro");

const product = {
  name: "Sample product",
  image: { src: "https://example.com/photo.jpg", alt: "Sample" },
  price: { amount: 49.9, currency: "EUR" },
  href: "/products/sample",
};

describe("configured labels", () => {
  it.each([
    ["out_of_stock", "Esaurito"],
    ["preorder", "Prenotabile"],
  ])("names the %s availability of a ProductCard", async (availability, text) => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(ProductCard, {
      props: { product: { ...product, availability } },
    });
    expect(html).toContain(text);
  });

  it("names the title and the filters of BlogPostsLayout", async () => {
    const container = await AstroContainer.create({ astroConfig: { site: "https://example.com" } });
    const posts = [{ id: "a", data: { title: "A", description: "B", tags: ["x"] } }];
    const html = await container.renderToString(BlogPostsLayout, {
      request: new Request("https://example.com/blog"),
      props: { posts },
    });
    for (const text of ["Diario", "Categoria", "Cerca articoli", "{n} articoli"])
      expect(html).toContain(text);
  });
});
