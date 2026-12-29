import { expect, test, type Page } from "@playwright/test";

import { components } from "../components/list";

const at = (page: Page) => {
  const builder = page.locator("#builder");
  return { builder, stage: builder.locator(".builder-stage"), code: builder.getByLabel("Example.tsx"), css: builder.getByLabel("Your CSS") };
};
const open = async (page: Page, id: string) => {
  await page.goto(`/${id}`, { waitUntil: "networkidle" });
  return at(page);
};

for (const { id, from } of components) {
  test(`${id} has a builder that follows the theme, copies, and fits the window`, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const { builder, stage, code, css } = await open(page, id);
    await expect(code).toContainText(`from "${from}";`);
    await expect(css).toHaveCount(0);

    await builder.getByRole("combobox", { name: "Accent" }).click();
    await page.getByRole("option", { name: "Green" }).click();
    await builder.getByRole("radio", { name: "Square" }).click();
    await expect(css).toHaveText(":root {\n  --ys-accent: light-dark(#1c7549, #74d3a0);\n  --ys-radius: 0rem;\n}");
    expect(await stage.evaluate((el) => getComputedStyle(el).getPropertyValue("--ys-radius"))).toBe("0rem");

    await builder.getByRole("checkbox", { name: "Right to left" }).check();
    await expect(stage).toHaveCSS("direction", "rtl");
    await expect(code).toContainText('<div dir="rtl">');

    await builder.getByRole("button", { name: "Copy the component's code" }).click();
    await expect(builder.getByRole("status").filter({ hasText: "Copied" })).toHaveCount(1);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
    // Not innerWidth, which grows with the page on a phone.
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    // Nothing in the controls is cut off, either.
    const cut = await builder.locator(".ys-segmented, textarea").evaluateAll((all) =>
      all.filter((el) => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight).length,
    );
    expect(cut).toBe(0);
  });
}

test("a dropdown is built from what's typed", async ({ page }) => {
  const { builder, stage, code, css } = await open(page, "dropdown");
  await builder.getByLabel("Label", { exact: true }).fill('The "big" one');
  await builder.getByLabel("Options", { exact: true }).fill("One\n\n Two \nTwo\nThree");
  await builder.getByLabel("Placeholder", { exact: true }).fill("Pick");
  const built = stage.getByRole("combobox", { name: 'The "big" one' });
  await expect(built).toHaveText("Pick");
  await built.click();
  await expect(page.getByRole("option")).toHaveText(["One", "Two", "Three"]);
  await page.getByRole("option", { name: "Two" }).click();
  await expect(code).toContainText('useState("Two")');
  await expect(code).toContainText('label={"The \\"big\\" one"}');

  // Still picked as its name changes.
  await builder.getByLabel("Options", { exact: true }).fill("One\nSecond\nThree");
  await expect(built).toHaveText("Second");

  await builder.getByRole("radio", { name: "Always" }).click();
  expect(await built.evaluate((el) => el.tagName)).toBe("INPUT");
  await builder.getByRole("radio", { name: "Fills" }).click();
  await expect(css).toContainText(".wide");
  const room = await stage.evaluate((el) => el.clientWidth - 2 * parseFloat(getComputedStyle(el).paddingLeft));
  expect((await built.boundingBox())!.width).toBeCloseTo(room, 0);
  await builder.getByRole("checkbox", { name: "Disabled" }).check();
  await expect(built).toBeDisabled();
});

test("a segmented control is built from what's typed", async ({ page }) => {
  const { builder, stage, code } = await open(page, "segmented-control");
  await builder.getByLabel("Options", { exact: true }).fill("יום\nשבוע");
  await expect(stage.getByRole("radio")).toHaveCount(2);
  await stage.getByRole("radio", { name: "שבוע" }).click();
  await expect(code).toContainText('useState("שבוע")');
  await builder.getByRole("checkbox", { name: "Icons" }).check();
  await expect(stage.locator("svg")).toHaveCount(2);
  await expect(code).toContainText("const Icon =");
  await builder.getByLabel("Options", { exact: true }).fill("");
  await expect(stage.getByRole("radio")).toHaveCount(0);
});

test("a table is built a column at a time", async ({ page }) => {
  const { builder, stage, code } = await open(page, "table");
  const heads = stage.getByRole("columnheader");
  await builder.getByRole("button", { name: "Add a column" }).click();
  const name = builder.getByLabel("Name of column 5");
  await expect(name).toBeFocused();
  await page.keyboard.type("Due date");
  await expect(heads).toHaveText(["Project", "Status", "Budget", "Updated", "Due date"]);
  await builder.getByRole("combobox", { name: "What Due date holds" }).click();
  await page.getByRole("option", { name: "Date" }).click();
  await expect(builder.getByRole("checkbox", { name: "Filter on Due date" })).toBeDisabled();
  await expect(code).toContainText('key: "dueDate"');
  await expect(code).toContainText("dueDate: string; // Such as 2026-03-08");

  // How the preview is sorted is how the code starts, and a new name keeps it.
  await stage.getByRole("button", { name: "Budget" }).click();
  await stage.getByRole("button", { name: "Highest first" }).click();
  await expect(code).toContainText('defaultSort={{ key: "budget", desc: true }}');
  await builder.getByLabel("Name of column 3").fill("Project");
  await expect(code).toContainText('defaultSort={{ key: "project2", desc: true }}');

  await stage.getByRole("button", { name: "Status" }).click();
  await stage.getByRole("button", { name: "Done", exact: true }).click();
  await expect(stage.getByRole("status")).toContainText("2 of 6 shown");
  await builder.getByRole("button", { name: "Remove Status" }).click();
  await expect(builder.getByRole("button", { name: "Add a column" })).toBeFocused();
  await expect(stage.locator("tbody tr")).toHaveCount(6);
  await expect(stage.getByRole("status")).toBeEmpty();
});
