import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const WCAG_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag2aaa",
  "wcag21a",
  "wcag21aa",
  "wcag21aaa",
  "wcag22aa",
  "wcag22aaa",
];

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}

test.describe("axe-core WCAG 2.2 AA/AAA", () => {
  for (const viewport of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "reflow", width: 320, height: 720 },
  ]) {
    test(`demo page has no violations at ${viewport.name} ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoAxeViolations(page);
    });
  }

  test("open combobox, dialog, menu, tooltip, popover, and toast have no violations", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.getByRole("combobox", { name: "Country" }).click();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("listbox")).toBeVisible();
    await expectNoAxeViolations(page);

    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Open account dialog" }).click();
    await expect(page.getByRole("dialog", { name: "Account preferences" })).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Account actions" }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Save draft" }).focus();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Filters" }).click();
    await expect(page.getByRole("dialog", { name: "Filter results" })).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Show saved toast" }).click();
    await expect(page.getByRole("button", { name: "Dismiss Draft saved" })).toBeVisible();
    await expectNoAxeViolations(page);

    await page.getByRole("slider", { name: "Volume" }).focus();
    await expectNoAxeViolations(page);
    await page.getByRole("switch", { name: "Email notifications" }).click();
    await expectNoAxeViolations(page);
    await page.getByRole("button", { name: "More formatting" }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press("Escape");
  });

  test("form errors and open overlays have no violations at 320px reflow", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto("/");

    await page.getByRole("button", { name: "Save draft" }).focus();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Filters" }).click();
    const popover = page.getByRole("dialog", { name: "Filter results" });
    await expect(popover).toBeVisible();
    const box = await popover.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    await expectNoAxeViolations(page);
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Submit review request" }).click();
    await expect(page.getByRole("alert", { name: "There is a problem" })).toBeVisible();
    await expectNoAxeViolations(page);
  });
});
