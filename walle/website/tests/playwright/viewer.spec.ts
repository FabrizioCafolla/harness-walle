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
  await expect(dialog.getByRole("button")).toHaveText(["Close"]);
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});
