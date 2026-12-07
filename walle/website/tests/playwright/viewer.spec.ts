import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { siteBase } from "./storyRoutes";

const story = (name: string) => `${siteBase}/astrobook/stories/features/image-viewer/${name}`;

test("opens a group, moves with the arrows and returns focus on Escape", async ({ page }) => {
  await page.goto(story("group"));
  const opener = page.locator("[data-viewer]").nth(1);
  await opener.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Image viewer" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".image-viewer__title")).toHaveText("Image 2");
  await expect(dialog.locator(".image-viewer__position")).toHaveText("2 of 3");

  const axe = await new AxeBuilder({ page })
    .include("dialog")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(axe.violations).toEqual([]);

  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator(".image-viewer__position")).toHaveText("3 of 3");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator(".image-viewer__position")).toHaveText("1 of 3");

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("a single image has no previous and next controls", async ({ page }) => {
  await page.goto(story("single-image"));
  await page.locator("[data-viewer]").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button")).toHaveCount(3);
  await expect(dialog.getByRole("button", { name: "Next" })).toHaveCount(0);
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});

test("zooms with keys, buttons, wheel and double click, then the arrows pan", async ({ page }) => {
  await page.goto(story("group"));
  await page.locator("[data-viewer]").first().click();
  const dialog = page.getByRole("dialog");
  const img = dialog.locator(".image-viewer__img");
  const position = dialog.locator(".image-viewer__position");
  const transform = () => img.evaluate((el: HTMLElement) => el.style.transform);
  const fitted = "translate(0px, 0px) scale(1)";
  await expect
    .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(0);

  // Four steps: the portrait demo image is then wider than the stage.
  for (let i = 0; i < 4; i++) await page.keyboard.press("+");
  expect(await transform()).toContain("scale(5.0625)");
  await page.keyboard.press("ArrowRight");
  expect(await transform()).toContain("translate(-80px");
  await expect(position).toHaveText("1 of 3");

  await page.keyboard.press("0");
  expect(await transform()).toBe(fitted);
  await dialog.getByRole("button", { name: "Zoom in" }).click();
  expect(await transform()).toContain("scale(1.5)");
  await dialog.getByRole("button", { name: "Zoom out" }).click();
  expect(await transform()).toBe(fitted);

  const box = (await dialog.locator(".image-viewer__stage").boundingBox())!;
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.dblclick(centre.x, centre.y);
  expect(await transform()).toContain("scale(2.5)");
  await page.mouse.down();
  await page.mouse.move(centre.x, centre.y + 40);
  await page.mouse.up();
  expect(await transform()).toContain("translate(0px, 40px)");
  await page.keyboard.press("0");
  await page.mouse.wheel(0, -200);
  await expect.poll(transform).toContain("scale(1.49");

  await dialog.getByRole("button", { name: "Next" }).click();
  await expect(position).toHaveText("2 of 3");
  expect(await transform()).toBe(fitted);
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});

test("keeps the image on screen until the next one is decoded", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.goto(story("group"));
  await page.route("**/slow.jpg", async (route) => {
    await held;
    await route.fulfill({ path: "public/img/blog-demo-2.jpg" });
  });
  await page
    .locator("[data-viewer]")
    .nth(1)
    .evaluate((el: HTMLElement) => (el.dataset.viewerSrc = "/slow.jpg"));
  await page.locator("[data-viewer]").first().click();
  const dialog = page.getByRole("dialog");
  const position = dialog.locator(".image-viewer__position");

  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator(".image-viewer__img")).toHaveAttribute("src", /blog-demo-1/);
  await expect(position).toHaveText("1 of 3");
  release();
  await expect(position).toHaveText("2 of 3");
  await expect(dialog.locator(".image-viewer__img")).toHaveAttribute("src", "/slow.jpg");
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 740 } });

  test("swipes between images, pinches and double taps to zoom", async ({ page }) => {
    await page.goto(story("group"));
    await page.locator("[data-viewer]").first().tap();
    const dialog = page.getByRole("dialog");
    const img = dialog.locator(".image-viewer__img");
    const position = dialog.locator(".image-viewer__position");
    const scale = () =>
      img.evaluate((el: HTMLElement) => Number(/scale\(([\d.]+)\)/.exec(el.style.transform)?.[1]));
    await expect(position).toHaveText("1 of 3");

    const box = (await dialog.locator(".image-viewer__stage").boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    // Playwright has no multi touch gesture: the events go through the DevTools protocol.
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", xs: number[]) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: xs.map((px, id) => ({ x: px, y, id })),
      });
    const drag = async (from: number[], to: number[]) => {
      await touch("touchStart", from);
      await touch("touchMove", to);
      await touch("touchEnd", []);
    };

    await drag([x + 100], [x - 100]);
    await expect(position).toHaveText("2 of 3");
    await drag([x - 100], [x + 100]);
    await expect(position).toHaveText("1 of 3");

    await drag([x - 30, x + 30], [x - 90, x + 90]);
    await expect.poll(scale).toBeGreaterThan(2);
    // Zoomed in, a finger moves the image instead of changing it.
    await drag([x + 50], [x - 50]);
    await expect(position).toHaveText("1 of 3");

    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
    await expect.poll(scale).toBe(1);
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
    await expect.poll(scale).toBe(2.5);
  });
});
