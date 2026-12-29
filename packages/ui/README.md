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

## License

[MIT](LICENSE)
