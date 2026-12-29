# Table

Click a column's name to sort by it or filter on it. A column says how it sorts and filters. An options list is taken from the rows unless you give one.

```tsx
"use client";

import { DataTable, type Column } from "@yosefschwartz/ui/table";
import "@yosefschwartz/ui/styles.css";

const columns: Column<Project>[] = [
  { key: "name", label: "Project", sort: ["A → Z", "Z → A"], filter: { kind: "search" } },
  { key: "owner", label: "Owner", sort: true, filter: { kind: "options", blankLabel: "No owner" } },
  { key: "progress", label: "Progress", align: "end", sort: true, filter: { kind: "range", unit: "%" } },
];

export function Projects({ projects }: { projects: Project[] }) {
  return <DataTable rows={projects} columns={columns} getRowId={(project) => project.id} label="Projects" />;
}
```

## Keep the view in the URL

In a Next.js server component, `UrlTable` reads the sort and filters from the URL and applies them on the server. The view can be linked to and survives a reload.

```tsx
import { UrlTable } from "@yosefschwartz/ui/next";

export default async function Page({ searchParams }: PageProps<"/projects">) {
  return (
    <UrlTable
      rows={await getProjects()}
      columns={columns}
      searchParams={await searchParams}
      defaultSort={{ key: "updated", desc: true }}
      getRowId={(project) => project.id}
      label="Projects"
    />
  );
}
```

## Filter in the database

Read the query with `parseTableQuery`, run your own search, and pass the rows it finds with `total`, the unfiltered count. Give options filters their `options` here, since the rows no longer hold them all. A blank picked in an options filter comes through as `BLANK`, from the same import. `findProjects` below is yours to write.

```tsx
import { UrlTable } from "@yosefschwartz/ui/next";
import { parseRanges, parseTableQuery } from "@yosefschwartz/ui/table/query";

const params = await searchParams;
const { sort, filters } = parseTableQuery(params, columns);

// filters.owner   "Alex Morgan"
// filters.budget  parseRanges(filters.budget) is [{ min: 1000, max: 5000 }]
// sort            { key: "budget", desc: true }
const { rows, total } = await findProjects({ sort, filters });

<UrlTable rows={rows} total={total} columns={columns} searchParams={params} getRowId={(project) => project.id} label="Projects" />
```

## Keep the view in your own state

`DataTable` remembers its own sort and filters. To start it filtered, save the view, or change it from elsewhere, hold the query yourself.

```tsx
const [query, setQuery] = useState<TableQuery>({ sort: null, filters: { owner: "Alex Morgan" } });

<DataTable query={query} onQueryChange={setQuery} {...rest} />
```

## Good to know

- Dates and booleans need a `value`. Only text and numbers are read from `row[key]`. Anything else counts as blank and shows as "—", so return text such as an ISO date from `value`.
- `DataTable` needs a client component around it, since its props hold functions. `UrlTable` goes straight into a server component.
- Keep `columns` outside your component, or in `useMemo`, so the rows aren't sorted again on every render.
- `UrlTable` uses `order` and `dir` in the URL, and each filter's `param`. A filter can't be named either of those, and two of these tables on one page share the same sort.
- It draws every row it's given. There's no paging, row selection or column resizing.
- Some of its text is always in English, such as "Clear filters", "All" and "From".

## DataTable and UrlTable props

- `rows`: `Row[]` (required). Your data.
- `columns`: `Column<Row>[]` (required). How to show, sort and filter it.
- `getRowId`: `(row: Row) => string` (required). An id that stays with the row, not its index.
- `label`: `string` (required). Names the table for screen readers. It isn't shown.
- `defaultSort`: `{ key: string; desc: boolean }`. Used until another sort is picked, and again when that one is turned off.
- `empty`: `ReactNode` (default "Nothing here yet."). Shown when there are no rows at all.
- `query`: `TableQuery` (DataTable only). The sort and filters, when you hold them yourself. Goes with onQueryChange.
- `onQueryChange`: `(query: TableQuery) => void` (DataTable only). Called with the new sort and filters.
- `searchParams`: `Record<string, string | string[] | undefined>` (UrlTable only, required). The page's own, awaited.
- `total`: `number` (UrlTable only). The unfiltered count. Setting it means the rows are already sorted and filtered.

## Column

- `key`: `string` (required). The column's id, and where its value is in the row.
- `label`: `string` (required). The column's name.
- `value`: `(row: Row) => string | number | null | undefined` (default row[key]). What it sorts and filters by. Blanks always sort last.
- `cell`: `(row: Row) => ReactNode` (default: the value). What the cell shows.
- `sort`: `boolean | [string, string]` (default false). true, or names for the two directions, such as ["Oldest first", "Newest first"].
- `filter`: `ColumnFilter<Row> | ColumnFilter<Row>[]`. One filter, or several, each with its own param.
- `align`: `"start" | "end"` (default "start"). Use end for numbers.
- `width`: `string`. Any CSS width.

## Column filter

One of these three kinds:

- `search`: `{ kind: "search"; placeholder?: string }`. Matches text anywhere in the value, as you type. Capitals don't matter, accents do.
- `options`: `{ kind: "options"; options?: { value: string; label: string }[]; blankLabel?: string }`. Picks one value. The list comes from the rows unless you give one, and blanks are called "None". Past ten options, it opens as a search.
- `range`: `{ kind: "range"; unit?: string; presets?: { value: string; label: string }[] }`. From and To boxes for numbers. A preset is a range such as { value: "60..69", label: "60s" }, and "70.." or "..59" leaves an end open.

Any of them can also set:

- `param`: `string` (default: the column's key). Its name in the query and the URL.
- `heading`: `string` (default "Filter"). Its heading in the menu.
- `value`: `(row: Row) => string | number | null | undefined` (default: the column's value). What it matches.

## Theme

Set any of these on `:root`, or on an element around a component: `--ys-background`, `--ys-foreground`, `--ys-muted`, `--ys-border`, `--ys-header`, `--ys-hover`, `--ys-accent`, `--ys-accent-foreground`, `--ys-radius`. Dark colors apply under `.dark` or `data-theme="dark"`.

```css
:root {
  --ys-accent: #7a3ff2;
  --ys-radius: 0.375rem;
}
```
