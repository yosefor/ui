// The skill's references are the docs in Markdown, one file for each page. This
// puts them together as llms.txt, for the package and the docs site, and gives
// the site a copy of each page's own.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const SITE = "https://ui.yosefschwartz.com";
const references = new URL("../skills/yosef-ui/references/", import.meta.url);
const site = new URL("../../../apps/docs/public/", import.meta.url);

const FIRST = ["install", "table"];
const place = (id) => (FIRST.indexOf(id) + 1 || FIRST.length + 1);
const pages = readdirSync(references)
  .map((file) => file.replace(/\.md$/, ""))
  .sort((a, b) => place(a) - place(b) || a.localeCompare(b))
  .map((id) => ({ id, text: readFileSync(new URL(`${id}.md`, references), "utf8").trim() }));

const { description } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

const all = `# Yosef's UI

> \`@yosefschwartz/ui\`. ${description}

This file is all of the docs. The same docs with live examples: ${SITE}. The code: https://github.com/yosefor/ui

${pages.map(({ text }) => text.replace(/^#/gm, "##")).join("\n\n")}
`;

mkdirSync(site, { recursive: true });
writeFileSync(new URL("../llms.txt", import.meta.url), all);
writeFileSync(new URL("llms.txt", site), all);
for (const { id, text } of pages) {
  if (id === "install") continue;
  // On its own, a page has to say what it's from.
  const from = `> Part of \`@yosefschwartz/ui\`, a package of React components. How to install it, and the rest of it: ${SITE}/llms.txt`;
  writeFileSync(new URL(`${id}.md`, site), `${text.replace("\n", `\n\n${from}\n`)}\n`);
}
