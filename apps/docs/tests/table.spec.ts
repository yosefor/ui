import { expect, test, type Page } from "@playwright/test";

const at = (page: Page, id: "browser" | "server") => {
  const section = page.locator(`#${id}`);
  return {
    section,
    head: (name: string) => section.getByRole("columnheader", { name }).getByRole("button", { name, expanded: false }),
    menu: section.getByRole("dialog"),
    cells: (n: number) => section.locator(`tbody tr td:nth-child(${n})`),
    note: section.getByRole("status"),
  };
};

test.beforeEach(async ({ page }) => {
  await page.goto("/table", { waitUntil: "networkidle" });
});

test("a column's name opens a menu that sorts by it", async ({ page }) => {
  const table = at(page, "browser");
  await table.head("Project").click();
  await table.menu.getByRole("button", { name: "Z → A" }).click();
  await expect(table.menu).toBeHidden();
  await expect(table.cells(1).first()).toHaveText("Website refresh");
  await expect(table.section.getByRole("columnheader", { name: "Project" })).toHaveAttribute("aria-sort", "descending");
});

test("picking the sort that's on turns it off", async ({ page }) => {
  const table = at(page, "browser");
  for (let i = 0; i < 2; i++) {
    await table.head("Project").click();
    await table.menu.getByRole("button", { name: "A → Z" }).click();
  }
  await expect(table.cells(1).first()).toHaveText("Website refresh");
});

test("filters from several columns add up, and clear together", async ({ page }) => {
  const table = at(page, "browser");
  await table.head("Status").click();
  await table.menu.getByRole("button", { name: "Active" }).click();
  await expect(table.note).toContainText("6 of 12 shown");
  await table.head("Progress").click();
  await table.menu.getByRole("button", { name: "Under half" }).click();
  await expect(table.menu).toBeVisible();
  await expect(table.note).not.toContainText("6 of 12");
  await page.keyboard.press("Escape");
  await table.section.getByRole("button", { name: "Clear filters" }).click();
  await expect(table.cells(1)).toHaveCount(12);
});

test("a word typed just before closing the menu still filters", async ({ page }) => {
  const table = at(page, "browser");
  await table.head("Project").click();
  await table.menu.getByRole("searchbox").fill("mobile");
  await page.locator("h1").click();
  await expect(table.menu).toBeHidden();
  await expect(table.cells(1)).toHaveText(["Mobile app"]);
});

test("Escape closes the menu, keeps the search, and goes back to the name", async ({ page }) => {
  const table = at(page, "browser");
  await table.head("Project").click();
  await table.menu.getByRole("searchbox").fill("app");
  await expect(table.cells(1)).toHaveText(["Mobile app"]);
  await page.keyboard.press("Escape");
  await expect(table.menu).toBeHidden();
  await expect(table.cells(1)).toHaveText(["Mobile app"]);
  await expect(table.section.getByRole("button", { name: "Project (filtered)" })).toBeFocused();
});

test("a menu takes focus as it opens", async ({ page }) => {
  const table = at(page, "browser");
  await table.head("Project").press("Enter");
  await expect(table.menu.getByRole("button", { name: "A → Z" })).toBeFocused();
});

test("clicking the name again closes its menu", async ({ page }) => {
  const table = at(page, "browser");
  await table.head("Owner").click();
  await expect(table.menu).toBeVisible();
  await table.section.getByRole("button", { name: "Owner", expanded: true }).click();
  await expect(table.menu).toBeHidden();
});

test("a menu stays inside the window, even from a column scrolled to the edge", async ({ page }) => {
  const table = at(page, "browser");
  for (const name of ["Project", "Budget", "Updated"]) {
    await table.head(name).click();
    await expect(table.menu).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
  }
});

test("the server's table keeps its view in the URL", async ({ page }) => {
  const table = at(page, "server");
  await table.head("Status").click();
  await table.menu.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page).toHaveURL(/status=done/);
  await expect(table.cells(3)).toHaveText(["Done", "Done", "Done"]);
  await table.head("Budget").click();
  await table.menu.getByRole("button", { name: "Highest first" }).click();
  await expect(page).toHaveURL(/order=budget&dir=desc/);

  const before = await table.cells(1).allTextContents();
  await page.reload();
  await expect(table.cells(1)).toHaveText(before);

  await table.section.getByRole("link", { name: "Clear filters" }).click();
  await expect(table.cells(1)).toHaveCount(12);
  await expect(page).toHaveURL(/order=budget&dir=desc$/);
});

test("two quick changes both reach the URL", async ({ page }) => {
  await page.route(/_rsc=/, async (route) => {
    await new Promise((done) => setTimeout(done, 600));
    await route.continue();
  });
  const table = at(page, "server");
  await table.head("Status").click();
  await table.menu.getByRole("button", { name: "Active" }).click();
  await table.head("Project").click();
  await table.menu.getByRole("button", { name: "A → Z" }).click();
  await expect(page).toHaveURL(/status=active.*order=name/);
});

test("a long options list opens ready to type in, and Enter takes the first match", async ({ page }) => {
  const table = at(page, "browser");
  await table.head("Owner").click();
  const find = table.menu.getByRole("searchbox");
  await expect(find).toBeFocused();
  const width = (await table.menu.boundingBox())!.width;
  await page.keyboard.type("mor");
  await expect(table.menu.getByRole("group").getByRole("button")).toHaveText(["Morgan Blake", "Alex Morgan"]);
  expect((await table.menu.boundingBox())!.width).toBeCloseTo(width, 0);
  await page.keyboard.press("Enter");
  await expect(table.menu).toBeHidden();
  await expect(table.cells(2)).toHaveText(["Morgan Blake"]);
});

test("arrow keys walk an options list from its search", async ({ page }) => {
  const table = at(page, "browser");
  await table.head("Owner").click();
  await expect(table.menu.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(table.menu.getByRole("button", { name: "All" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(table.cells(2)).toHaveText(["Alex Morgan"]);
});

test("Enter in a filter's box closes the menu and leaves it closed", async ({ page }) => {
  const table = at(page, "browser");
  await table.head("Project").click();
  await table.menu.getByRole("searchbox").fill("mobile");
  await page.keyboard.press("Enter");
  await expect(table.cells(1)).toHaveText(["Mobile app"]);
  await expect(table.menu).toBeHidden();
});

test("an open menu follows its column when the page moves under it", async ({ page }) => {
  const table = at(page, "browser");
  await table.head("Status").click();
  await expect(table.menu).toBeVisible();
  const name = table.section.getByRole("button", { name: "Status", expanded: true });
  const gap = async () => Math.round((await table.menu.boundingBox())!.y - (await name.boundingBox())!.y);
  const before = await gap();
  await page.locator("h1").evaluate((el) => (el.style.marginTop = "90px"));
  await page.waitForTimeout(100);
  expect(await gap()).toBe(before);
});
