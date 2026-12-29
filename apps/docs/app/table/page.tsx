import type { Metadata } from "next";
import { UrlTable, type UrlTableProps } from "@yosefschwartz/ui/next";
import type { DataTableProps } from "@yosefschwartz/ui/table";
import type { Column, ColumnFilter } from "@yosefschwartz/ui/table/query";

import { ProjectsTable } from "@/components/projects-table";
import { columns, projects } from "@/components/projects";
import { Props, type Prop } from "@/components/props";
import { TableBuilder } from "@/components/table-builder";
import { Title } from "@/components/title";

export const metadata: Metadata = {
  title: "Table",
  alternates: { types: { "text/markdown": "/table.md" } },
};

// Keyed by the real props, so a new one can't be left out.
const PROPS: Record<keyof DataTableProps<unknown> | keyof UrlTableProps<unknown>, Prop> = {
  rows: ["Row[]", "required", "Your data."],
  columns: ["Column<Row>[]", "required", "How to show, sort and filter it."],
  getRowId: ["(row: Row) => string", "required", "An id that stays with the row, not its index."],
  label: ["string", "required", "Names the table for screen readers. It isn't shown."],
  defaultSort: ["{ key: string; desc: boolean }", "", "Used until another sort is picked, and again when that one is turned off."],
  empty: ["ReactNode", 'default "Nothing here yet."', "Shown when there are no rows at all."],
  query: ["TableQuery", "DataTable only", "The sort and filters, when you hold them yourself. Goes with onQueryChange."],
  onQueryChange: ["(query: TableQuery) => void", "DataTable only", "Called with the new sort and filters."],
  searchParams: ["Record<string, string | string[] | undefined>", "UrlTable only, required", "The page's own, awaited."],
  total: ["number", "UrlTable only", "The unfiltered count. Setting it means the rows are already sorted and filtered."],
};

const COLUMN: Record<keyof Column<unknown>, Prop> = {
  key: ["string", "required", "The column's id, and where its value is in the row."],
  label: ["string", "required", "The column's name."],
  value: ["(row: Row) => string | number | null | undefined", "default row[key]", "What it sorts and filters by. Blanks always sort last."],
  cell: ["(row: Row) => ReactNode", "default: the value", "What the cell shows."],
  sort: ["boolean | [string, string]", "default false", 'true, or names for the two directions, such as ["Oldest first", "Newest first"].'],
  filter: ["ColumnFilter<Row> | ColumnFilter<Row>[]", "", "One filter, or several, each with its own param."],
  align: ['"start" | "end"', 'default "start"', "Use end for numbers."],
  width: ["string", "", "Any CSS width."],
};

const KINDS: Record<ColumnFilter<unknown>["kind"], Prop> = {
  search: ['{ kind: "search"; placeholder?: string }', "", "Matches text anywhere in the value, as you type. Capitals don't matter, accents do."],
  options: ['{ kind: "options"; options?: { value: string; label: string }[]; blankLabel?: string }', "", 'Picks one value. The list comes from the rows unless you give one, and blanks are called "None". Past ten options, it opens as a search.'],
  range: ['{ kind: "range"; unit?: string; presets?: { value: string; label: string }[] }', "", 'From and To boxes for numbers. A preset is a range such as { value: "60..69", label: "60s" }, and "70.." or "..59" leaves an end open.'],
};

const FILTER: Record<Exclude<keyof ColumnFilter<unknown>, "kind">, Prop> = {
  param: ["string", "default: the column's key", "Its name in the query and the URL."],
  heading: ["string", 'default "Filter"', "Its heading in the menu."],
  value: ["(row: Row) => string | number | null | undefined", "default: the column's value", "What it matches."],
};

const START = `import { DataTable, type Column } from "@yosefschwartz/ui/table";
import "@yosefschwartz/ui/styles.css";

const columns: Column<Project>[] = [
  { key: "name", label: "Project", sort: ["A → Z", "Z → A"], filter: { kind: "search" } },
  { key: "owner", label: "Owner", sort: true, filter: { kind: "options", blankLabel: "No owner" } },
  { key: "progress", label: "Progress", align: "end", sort: true, filter: { kind: "range", unit: "%" } },
];

<DataTable rows={projects} columns={columns} getRowId={(project) => project.id} label="Projects" />`;

const SERVER = `import { UrlTable } from "@yosefschwartz/ui/next";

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
}`;

const DATABASE = `import { UrlTable } from "@yosefschwartz/ui/next";
import { parseRanges, parseTableQuery } from "@yosefschwartz/ui/table/query";

const params = await searchParams;
const { sort, filters } = parseTableQuery(params, columns);

// filters.owner   "Alex Morgan"
// filters.budget  parseRanges(filters.budget) is [{ min: 1000, max: 5000 }]
// sort            { key: "budget", desc: true }
const { rows, total } = await findProjects({ sort, filters });

<UrlTable rows={rows} total={total} columns={columns} searchParams={params} getRowId={(project) => project.id} label="Projects" />`;

const STATE = `const [query, setQuery] = useState<TableQuery>({ sort: null, filters: { owner: "Alex Morgan" } });

<DataTable query={query} onQueryChange={setQuery} {...rest} />`;

const THEME = `:root {
  --ys-accent: #7a3ff2;
  --ys-radius: 0.375rem;
}`;

export default async function TablePage({ searchParams }: PageProps<"/table">) {
  return (
    <>
      <Title id="table" />
      <p className="text">
        Click a column&apos;s name to sort by it or filter on it. An arrow marks the sorted column and a funnel marks
        each filtered one.
      </p>
      <section id="browser">
        <ProjectsTable />
      </section>

      <h2>Build your own</h2>
      <p className="text">
        Change anything here to see how it looks, then copy the code. The rows are made up. Sort the preview, and the code starts sorted that way.
      </p>
      <TableBuilder />

      <h2>Start with rows and columns</h2>
      <p className="text">
        A column says how it sorts and filters. An options list is taken from the rows unless you give one.
      </p>
      <pre tabIndex={0}>{START}</pre>

      <h2 id="url">Keep the view in the URL</h2>
      <p className="text">
        In a Next.js server component, <code>UrlTable</code> reads the sort and filters from the URL and applies them on
        the server. The view can be linked to and survives a reload.
      </p>
      <section id="server">
        <UrlTable
          rows={projects}
          columns={columns}
          searchParams={await searchParams}
          defaultSort={{ key: "updated", desc: true }}
          getRowId={(project) => project.id}
          label="Projects from the server"
        />
      </section>
      <pre tabIndex={0}>{SERVER}</pre>

      <h2>Filter in the database</h2>
      <p className="text">
        Read the query with <code>parseTableQuery</code>, run your own search, and pass the rows it finds with{" "}
        <code>total</code>, the unfiltered count. Give options filters their <code>options</code> here, since the rows no
        longer hold them all. A blank picked in an options filter comes through as <code>BLANK</code>, from the same
        import.
      </p>
      <pre tabIndex={0}>{DATABASE}</pre>

      <h2>Keep the view in your own state</h2>
      <p className="text">
        <code>DataTable</code> remembers its own sort and filters. To start it filtered, save the view, or change it from
        elsewhere, hold the query yourself.
      </p>
      <pre tabIndex={0}>{STATE}</pre>

      <h2>Good to know</h2>
      <ul className="notes">
        <li>
          <b>Dates and booleans need a value.</b> Only text and numbers are read from <code>row[key]</code>. Anything
          else counts as blank and shows as &ldquo;—&rdquo;, so return text such as an ISO date from <code>value</code>.
        </li>
        <li>
          <b>DataTable needs a client component</b> around it, since its props hold functions. <code>UrlTable</code>{" "}
          goes straight into a server component.
        </li>
        <li>
          <b>Keep columns outside your component,</b> or in <code>useMemo</code>, so the rows aren&apos;t sorted again
          on every render.
        </li>
        <li>
          <b>UrlTable uses order and dir in the URL,</b> and each filter&apos;s <code>param</code>. A filter can&apos;t
          be named either of those, and two of these tables on one page share the same sort.
        </li>
        <li>
          <b>It draws every row it&apos;s given.</b> There&apos;s no paging, row selection or column resizing.
        </li>
        <li>
          <b>Some of its text is always in English,</b> such as &ldquo;Clear filters&rdquo;, &ldquo;All&rdquo; and
          &ldquo;From&rdquo;.
        </li>
      </ul>

      <h2>Props</h2>
      <p className="text">
        For both <code>DataTable</code> and <code>UrlTable</code>, unless it says otherwise.
      </p>
      <Props rows={PROPS} />

      <h2>Columns</h2>
      <Props rows={COLUMN} />

      <h2>Filters</h2>
      <p className="text">A filter is one of these three kinds:</p>
      <Props rows={KINDS} />
      <p className="text" style={{ marginTop: "2rem" }}>
        Any of them can also set:
      </p>
      <Props rows={FILTER} />

      <h2 id="theme">Theme</h2>
      <p className="text">
        These color the other components too. Set any of <code>--ys-background</code>, <code>foreground</code>, <code>muted</code>, <code>border</code>,{" "}
        <code>header</code>, <code>hover</code>, <code>accent</code>, <code>accent-foreground</code> and{" "}
        <code>radius</code>. Dark colors apply under <code>.dark</code> or <code>data-theme=&quot;dark&quot;</code>.
      </p>
      <pre tabIndex={0}>{THEME}</pre>
    </>
  );
}
