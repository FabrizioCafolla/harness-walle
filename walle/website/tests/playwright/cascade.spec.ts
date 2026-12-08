import { expect, test } from "@playwright/test";
import { siteBase, storyRoutes } from "./storyRoutes";
import { WALLE_LAYER_DECLARATION } from "../../src/@walle/styles/layers";

// The layer order must be declared before any other stylesheet in <head>, so walle's layers
// lose to `@layer site` and unlayered rules regardless of load order.
const home = siteBase || "/";

const routes = storyRoutes();
function storyPath(id: string): string {
  const route = routes.find((r) => r.id === id);
  if (!route) throw new Error(`story route not found: ${id}`);
  return route.path;
}

test.describe("cascade layers", () => {
  test("declaration first", async ({ page }) => {
    await page.goto(home);
    const first = await page.evaluate(() => {
      const el = document.head.firstElementChild;
      return el ? { tagName: el.tagName, text: el.textContent } : null;
    });
    expect(first?.tagName).toBe("STYLE");
    expect(first?.text).toBe(WALLE_LAYER_DECLARATION);
  });

  test("a @layer site rule overrides walle's own layered rule on a real component", async ({
    page,
  }) => {
    await page.goto(storyPath("contract/override/default"));
    const bg = await page
      .locator(".override-site-target")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bg).toBe("rgb(102, 0, 102)");
  });

  test("an unlayered rule overrides walle's own layered rule on a real component", async ({
    page,
  }) => {
    await page.goto(storyPath("contract/override/default"));
    const bg = await page
      .locator(".override-unlayered-target")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bg).toBe("rgb(0, 102, 102)");
  });

  test("a muted section keeps its own --surface-alt background, not the descendant override for code", async ({
    page,
  }) => {
    await page.goto(storyPath("features/section/muted"));
    const bg = await page
      .locator(".section-wrapper[data-muted]")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    // --surface-alt's default (#f4f5f7). It resolves to --surface's (#fefefe) if
    // [data-muted] redefines --surface-alt on the wrapper itself instead of a descendant.
    expect(bg).toBe("rgb(244, 245, 247)");
  });
});

test("stories render in the configured body font, served by the site itself", async ({ page }) => {
  const requested: string[] = [];
  page.on("request", (request) => requested.push(request.url()));
  await page.goto(storyPath("elements/button/primary"));
  const [family, faces] = await page.locator("body").evaluate(async (el) => {
    const first = getComputedStyle(el).fontFamily.split(",")[0]!;
    return [first, (await document.fonts.load(`400 1em ${first}`)).length] as const;
  });
  expect(family).toContain("Inter");
  expect(faces).toBeGreaterThan(0);
  expect(requested.filter((url) => /fonts\.(gstatic|googleapis)\.com/.test(url))).toEqual([]);
});

for (const deviceScaleFactor of [1, 2]) {
  test.describe(`skip link at ${deviceScaleFactor}x`, () => {
    test.use({ deviceScaleFactor });

    test("paints nothing until focused", async ({ page }) => {
      await page.goto(home);
      await page.waitForLoadState("networkidle");
      const link = page.locator(".skip-link");
      const corner = () =>
        page.screenshot({
          clip: { x: 0, y: 0, width: 200, height: 8 },
          animations: "disabled",
        });
      const shown = await corner();
      await link.evaluate((el: HTMLElement) => (el.style.display = "none"));
      expect(shown.equals(await corner())).toBe(true);
      await link.evaluate((el: HTMLElement) => (el.style.display = ""));

      await page.keyboard.press("Tab");
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport({ ratio: 1 });
      await expect.poll(async () => (await link.boundingBox())!.y).toBe(0);
    });
  });
}
