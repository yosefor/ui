import { expect, test } from "@playwright/test";

import { components } from "../components/list";

for (const { id, name } of components) {
  test(`${name} copies as Markdown, with the same props as the page`, async ({ page, context, request }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(`/${id}`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Copy MD" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text.startsWith(`# ${name}\n`)).toBe(true);

    const props = await page.locator("[data-props] tr").evaluateAll((rows) =>
      rows.map((row) => {
        const [name, type] = Array.from(row.querySelectorAll("code"), (code) => code.textContent);
        const note = row.querySelector("small")?.textContent;
        return `- \`${name}\`: \`${type}\`${note ? ` (${note})` : ""}. ${row.querySelector("span")!.textContent}`;
      }),
    );
    expect(props.length).toBeGreaterThan(0);
    const all = await (await request.get("/llms.txt")).text();
    for (const docs of [text, all]) {
      const lines = docs.split("\n");
      expect(props.filter((line) => !lines.includes(line))).toEqual([]);
    }
  });
}
