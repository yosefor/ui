import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/dropdown", { waitUntil: "networkidle" });
});

test("a short list opens without a search, and picks", async ({ page }) => {
  const status = page.getByRole("combobox", { name: "Status" });
  await status.click();
  await expect(page.getByRole("option")).toHaveCount(5);
  await expect(page.getByRole("option", { name: "Active" })).toHaveAttribute("aria-selected", "true");
  expect(await status.evaluate((el) => el.tagName)).toBe("BUTTON");
  await page.getByRole("option", { name: "Done" }).click();
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(status).toHaveText("Done");
  await status.click();
  await status.click();
  await expect(page.getByRole("listbox")).toBeHidden();
});

test("a long list opens ready to type in, at the picked option", async ({ page }) => {
  const country = page.getByRole("combobox", { name: "Country" });
  await expect(country).toHaveValue("Portugal");
  await country.click();
  await expect(country).toBeFocused();
  await expect(country).toHaveValue("");
  await expect(page.getByRole("option", { name: "Portugal" })).toBeInViewport({ ratio: 1 });
  await page.keyboard.type("sao");
  await expect(page.getByRole("option")).toHaveText(["São Tomé and Príncipe"]);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(country).toHaveValue("São Tomé and Príncipe");
});

test("typing on it while closed opens it and searches", async ({ page }) => {
  const country = page.getByRole("combobox", { name: "Country" });
  await country.focus();
  await page.keyboard.type("jap");
  await expect(country).toHaveValue("jap");
  await expect(page.getByRole("option")).toHaveText(["Japan"]);
  await page.keyboard.press("Tab");
  await expect(country).toHaveValue("Japan");
  await expect(country).not.toBeFocused();
});

test("Escape and a click outside both leave the value alone", async ({ page }) => {
  const country = page.getByRole("combobox", { name: "Country" });
  await country.click();
  await page.keyboard.type("zzz");
  await expect(page.getByText("Nothing matches.")).toBeVisible();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(country).toHaveValue("Portugal");
  await country.click();
  await page.keyboard.type("spa");
  await page.locator("h1").click();
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(country).toHaveValue("Portugal");
});

test("the keyboard alone works a short list", async ({ page }) => {
  const status = page.getByRole("combobox", { name: "Status" });
  await status.focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await expect(status).toHaveText("On hold");
  await page.keyboard.type("pl");
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("Planned");
});

test("the list lines up with the control and keeps its width while searched", async ({ page }) => {
  const country = page.getByRole("combobox", { name: "Country" });
  await country.click();
  const list = page.getByRole("listbox");
  const box = (await country.boundingBox())!;
  const before = (await list.boundingBox())!;
  expect(Math.abs(before.x - box.x)).toBeLessThanOrEqual(1.5);
  await page.keyboard.type("peru");
  await expect(page.getByRole("option")).toHaveCount(1);
  expect((await list.boundingBox())!.width).toBeCloseTo(before.width, 0);
  expect((await country.boundingBox())!.width).toBeCloseTo(box.width, 0);
});

test("the open list follows the control when the page moves under it", async ({ page }) => {
  const country = page.getByRole("combobox", { name: "Country" });
  await country.click();
  const list = page.getByRole("listbox");
  await expect(list).toBeVisible();
  await page.locator("h1").evaluate((el) => (el.style.marginTop = "90px"));
  await expect
    .poll(async () => {
      const box = (await country.boundingBox())!;
      return Math.round((await list.boundingBox())!.y - box.y - box.height);
    })
    .toBeLessThanOrEqual(6);
  expect((await list.boundingBox())!.y).toBeGreaterThan((await country.boundingBox())!.y);
});
