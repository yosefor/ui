import { expect, test, type Locator } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/segmented-control", { waitUntil: "networkidle" });
});

const place = (control: Locator) =>
  control.locator(".ys-segmented-highlight").evaluate((el) => {
    const { left, right } = el.getBoundingClientRect();
    return { left, right };
  });
const settled = (control: Locator) =>
  control.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((animation) => animation.finished)));
// Holds the slide partway, so how fast the test runs doesn't matter.
const hold = (control: Locator, at: number) =>
  control.locator(".ys-segmented-highlight").evaluate((el, at) => {
    const [slide] = el.getAnimations();
    slide!.pause();
    slide!.currentTime = at;
  }, at);

test("the highlight slides to the option picked", async ({ page }) => {
  // Slow enough to catch.
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      return animate.call(this, frames, { ...(options as KeyframeAnimationOptions), duration: 60_000 });
    };
  });
  const view = page.getByRole("radiogroup", { name: "View" });
  const before = await place(view);
  await view.getByRole("radio", { name: "Orders" }).click();
  await expect(view.getByRole("radio", { name: "Orders" })).toBeChecked();
  await hold(view, 0);
  const start = await place(view);
  expect(start.left).toBeCloseTo(before.left, 0);
  expect(start.right).toBeCloseTo(before.right, 0);

  // Picked again halfway, it goes on from there.
  await hold(view, 6_000);
  const middle = await place(view);
  expect(middle.left).toBeGreaterThan(before.left + 5);
  await view.getByRole("radio", { name: "Customers" }).click();
  await hold(view, 0);
  expect((await place(view)).left).toBeCloseTo(middle.left, 0);
});

test("it ends exactly on the option, right to left too", async ({ page }) => {
  const hebrew = page.getByRole("radiogroup", { name: "תצוגה" });
  await hebrew.getByRole("radio", { name: "מוצרים" }).click();
  await settled(hebrew);
  const option = (await hebrew.locator("[data-picked='true']").boundingBox())!;
  const at = await place(hebrew);
  expect(at.left).toBeCloseTo(option.x, 0);
  expect(at.right).toBeCloseTo(option.x + option.width, 0);
});

test("the arrow keys pick, from one tab stop", async ({ page }) => {
  const period = page.getByRole("radiogroup", { name: "Period" });
  await period.getByRole("radio", { name: "Week" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(period.getByRole("radio", { name: "Month" })).toBeChecked();
  await expect(period.getByRole("radio", { name: "Month" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(period.locator(":focus")).toHaveCount(0);
});

test("with less motion asked for, it moves without sliding", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const view = page.getByRole("radiogroup", { name: "View" });
  await view.getByRole("radio", { name: "Orders" }).click();
  await expect(view.getByRole("radio", { name: "Orders" })).toBeChecked();
  expect(await view.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("too narrow for all of it, it keeps the picked one in view", async ({ page }) => {
  const period = page.getByRole("radiogroup", { name: "Period" });
  await period.evaluate((el) => (el.style.width = "110px"));
  await period.getByRole("radio", { name: "Week" }).focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(period.getByRole("radio", { name: "Year" })).toBeChecked();
  await expect(period.locator("[data-picked='true']")).toBeInViewport({ ratio: 0.95 });
});
