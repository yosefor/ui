# Yosef's UI

React components I use across projects, in one package.

[Documentation and live examples](https://ui.yosefschwartz.com)

```sh
npm install @yosefschwartz/ui@https://github.com/yosefor/ui/releases/download/v0.2.0/yosefschwartz-ui-0.2.0.tgz
```

For AI assistants: [llms.txt](https://ui.yosefschwartz.com/llms.txt) has all of the docs in one Markdown file. To add them as a skill:

```sh
npx skills add yosefor/ui
```

| Component | Import | What it does |
| --- | --- | --- |
| Table | `@yosefschwartz/ui/table` | Click a column's name to sort by it or filter on it. Runs in the browser. |
| Table in the URL | `@yosefschwartz/ui/next` | The same table for a Next.js server component, with the view in the URL. |
| Dropdown | `@yosefschwartz/ui/dropdown` | A thin control that picks one option. Past ten options, it opens as a search. |
| Segmented control | `@yosefschwartz/ui/segmented-control` | A few options side by side, with a highlight that slides to the picked one. |

`@yosefschwartz/ui/table/query` has the sorting, filtering and URL parsing alone, with no React.

React 19 is required. The styles are plain CSS (`@yosefschwartz/ui/styles.css`), themed with `--ys-*` variables; Tailwind isn't needed.

## Usage

```tsx
import { DataTable, type Column } from "@yosefschwartz/ui/table";
import "@yosefschwartz/ui/styles.css";

const columns: Column<Project>[] = [
  { key: "name", label: "Project", sort: ["A → Z", "Z → A"], filter: { kind: "search" } },
  { key: "owner", label: "Owner", sort: true, filter: { kind: "options", blankLabel: "No owner" } },
  { key: "progress", label: "Progress", align: "end", sort: true, filter: { kind: "range", unit: "%" } },
];

<DataTable rows={projects} columns={columns} getRowId={(project) => project.id} label="Projects" />;
```

```tsx
import { Dropdown } from "@yosefschwartz/ui/dropdown";

const [country, setCountry] = useState("PT");

<Dropdown label="Country" options={[{ value: "PT", label: "Portugal" }]} value={country} onChange={setCountry} />;
```

## Development

```sh
pnpm install
pnpm dev        # the docs, at http://localhost:3000
pnpm test       # unit tests, then the docs in a real browser
pnpm typecheck
pnpm release    # tests, then publishes the package to npm
```

- `packages/ui`: the package.
- `apps/docs`: the docs and demos, which use the built package.

Pushing to `main` runs the unit tests, then deploys the docs to [ui.yosefschwartz.com](https://ui.yosefschwartz.com). Cloudflare does it, with `ci:build` and `ci:deploy` from `package.json`. `pnpm run deploy` does it by hand.

The first browser test run needs `pnpm --filter docs exec playwright install chromium`.

While `pnpm dev` runs, changes to the package's code rebuild by themselves. After changing its CSS, run `pnpm --filter @yosefschwartz/ui build:css`.

The docs are in two places: the pages in `apps/docs/app`, and their Markdown in `packages/ui/skills/yosef-ui/references`. Change both. A test compares their props. The Markdown is what a page's Copy MD button copies, and `build:ui` puts it together as `llms.txt`. A new component needs a row in the skill's `SKILL.md` too. Its page needs a builder, made with `apps/docs/components/builder.tsx`; a test checks that it has one.

To release, raise `version` in `packages/ui/package.json`, commit, and run `pnpm release`. Until the package is on npm, the install commands (both READMEs, the docs' home page and the skill's `install.md`) point at a GitHub release, so change the version there too.

## License

[MIT](LICENSE)
