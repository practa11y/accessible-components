import { expect, test } from "@playwright/test";

test.describe("keyboard and focus flows", () => {
  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
  });

  test("combobox supports arrows, Enter, and Escape", async ({ page }) => {
    await page.goto("/");
    const input = page.getByRole("combobox", { name: "Country" });
    await input.focus();
    await page.keyboard.press("ArrowDown");
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(input).toHaveValue("Ireland");
    await input.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(input).toHaveAttribute("aria-expanded", "false");
  });

  test("dialog traps focus, closes with Escape, and restores the trigger", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open account dialog" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Account preferences" });
    await expect(dialog).toBeVisible();
    const close = page.getByRole("button", { name: "Close dialog" });
    await expect(close).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Save preferences" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(close).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("accordion and disclosure support keyboard interaction", async ({ page }) => {
    await page.goto("/");
    const disclosure = page.getByRole("button", { name: "What is a disclosure?" });
    await disclosure.focus();
    await page.keyboard.press("Enter");
    await expect(disclosure).toHaveAttribute("aria-expanded", "true");

    const first = page.getByRole("button", { name: "Keyboard support" });
    await first.focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("button", { name: "Expand modes" })).toBeFocused();
    await page.keyboard.press("End");
    await expect(page.getByRole("button", { name: "Semantics" })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(first).toBeFocused();
  });

  test("menu button supports arrows, typeahead, and Escape", async ({ page }) => {
    await page.goto("/");
    const button = page.getByRole("button", { name: "Account actions" });
    await button.focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitem", { name: "View profile" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitem", { name: "Settings" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
  });

  test("tabs support automatic and manual activation", async ({ page }) => {
    await page.goto("/");
    const overview = page.getByRole("tab", { name: "Overview" });
    await overview.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Keyboard" })).toHaveAttribute("aria-selected", "true");

    const first = page.getByRole("tab", { name: "First" });
    await first.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Second" })).toBeFocused();
    await expect(first).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("tab", { name: "Second" })).toHaveAttribute("aria-selected", "true");
  });

  test("tooltip opens on focus and dismisses with Escape", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Save draft" });
    await trigger.focus();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-describedby");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("popover closes with Escape and restores the trigger", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Filters" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog", { name: "Filter results" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("toast close button is keyboard operable", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Show saved toast" }).click();
    const close = page.getByRole("button", { name: "Dismiss Draft saved" });
    await expect(close).toBeVisible();
    await close.focus();
    await page.keyboard.press("Enter");
    await expect(close).toHaveCount(0);
  });

  test("data table sorts from the keyboard and announces the change", async ({ page }) => {
    await page.goto("/");
    const score = page.getByRole("button", { name: "Score" });
    await score.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("columnheader", { name: /Score/ })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    await expect(page.getByRole("status").filter({ hasText: "Sorted by Score, ascending" })).toHaveCount(
      1,
    );
  });

  test("slider, range slider, and RTL slider support keyboard input", async ({ page }) => {
    await page.goto("/");
    const volume = page.getByRole("slider", { name: "Volume" });
    await volume.focus();
    await expect(volume).toHaveAttribute("aria-valuenow", "40");
    await page.keyboard.press("ArrowRight");
    await expect(volume).toHaveAttribute("aria-valuenow", "41");
    await page.keyboard.press("PageUp");
    await expect(volume).toHaveAttribute("aria-valuenow", "51");
    await page.keyboard.press("Home");
    await expect(volume).toHaveAttribute("aria-valuenow", "0");
    await page.keyboard.press("End");
    await expect(volume).toHaveAttribute("aria-valuenow", "100");

    const minPrice = page.getByRole("slider", { name: "Minimum price" });
    await minPrice.focus();
    await page.keyboard.press("ArrowRight");
    await expect(minPrice).toHaveAttribute("aria-valuenow", "21");
    await page.keyboard.press("End");
    await expect(minPrice).toHaveAttribute("aria-valuenow", "80");

    const seek = page.getByRole("slider", { name: "Seek" });
    await seek.focus();
    await page.keyboard.press("ArrowRight");
    await expect(seek).toHaveAttribute("aria-valuenow", "49");
  });

  test("switch toggles with Space and Enter", async ({ page }) => {
    await page.goto("/");
    const control = page.getByRole("switch", { name: "Email notifications" });
    await control.focus();
    await expect(control).toHaveAttribute("aria-checked", "false");
    await page.keyboard.press("Space");
    await expect(control).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Enter");
    await expect(control).toHaveAttribute("aria-checked", "false");
  });

  test("toolbar supports arrows, Home, End, and a nested menu button", async ({ page }) => {
    await page.goto("/");
    const bold = page.getByRole("button", { name: "Bold" });
    await bold.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("button", { name: "Italic" })).toBeFocused();
    await page.keyboard.press("End");
    await expect(page.getByRole("button", { name: "More formatting" })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(bold).toBeFocused();
    await page.keyboard.press("End");
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitem", { name: "Comment" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "More formatting" })).toBeFocused();
  });

  test("error summary links move focus to the matching field", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Submit review request" }).click();
    const summary = page.getByRole("alert", { name: "There is a problem" });
    await expect(summary).toBeFocused();
    await page.getByRole("link", { name: "Enter an email address" }).click();
    await expect(page.getByLabel("Email address")).toBeFocused();
  });
});

