import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
});

test("the line under the headline names every component and goes to it", async ({ page }) => {
  const lead = page.locator(".lead");
  await expect(lead).toHaveText(/^A table, a dropdown, and a segmented control for React\. More\ssoon\.$/);
  await lead.getByRole("link", { name: "dropdown" }).click();
  await expect(page.getByRole("heading", { name: "Dropdown", exact: true })).toBeInViewport();
});

test("the install command follows the package manager, and copies", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("combobox", { name: "Package manager" }).click();
  await page.getByRole("option", { name: "pnpm" }).click();
  await page.getByRole("button", { name: "Copy the install command" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Copied" })).toHaveCount(1);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^pnpm add @yosefschwartz\/ui@https:\/\/github\.com\/yosefor\/ui\/releases\/.+\.tgz$/);
});

test("the theme picked changes the whole page", async ({ page }) => {
  const sorted = page.locator("#table [data-active='true']").first();
  await expect(sorted).toHaveCSS("color", "rgb(41, 103, 170)");
  await page.getByRole("combobox", { name: "Accent" }).click();
  await page.getByRole("option", { name: "Green" }).click();
  await expect(sorted).toHaveCSS("color", "rgb(28, 117, 73)");
  await page.getByRole("button", { name: "Light / dark" }).click();
  await expect(sorted).toHaveCSS("color", "rgb(116, 211, 160)");
});

test("nothing is wider than the window", async ({ page }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("the Widgets menu goes to a component, and closes", async ({ page }) => {
  const button = page.getByRole("button", { name: "Widgets" });
  const link = page.locator("#widgets").getByRole("link", { name: "Dropdown" });
  await button.click();
  await expect(link).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  // Below the menu, which covers the headline on a phone.
  await page.locator(".aside").first().click();
  await expect(link).toBeHidden();
  await button.click();
  await link.click();
  await expect(page).toHaveURL("/dropdown");
  await expect(link).toBeHidden();
  await button.click();
  await expect(link).toHaveAttribute("aria-current", "page");
});
