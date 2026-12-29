import type { Metadata } from "next";
import { UrlTable } from "@yosefschwartz/ui/next";

import { ProjectsTable } from "@/components/projects-table";
import { columns, projects } from "@/components/projects";
import { Props } from "@/components/props";

export const metadata: Metadata = { title: "Table" };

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
      <h1>Table</h1>
      <p className="text">
        Click a column&apos;s name to sort by it or filter on it. An arrow marks the sorted column and a funnel marks
        each filtered one.
      </p>
      <section id="browser">
        <ProjectsTable />
      </section>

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
        longer hold them all.
      </p>
      <pre tabIndex={0}>{DATABASE}</pre>

      <h2>Keep the view in your own state</h2>
      <p className="text">
        <code>DataTable</code> remembers its own sort and filters. To start it filtered, save the view, or change it from
        elsewhere, hold the query yourself.
      </p>
      <pre tabIndex={0}>{STATE}</pre>

      <h2>Props</h2>
      <Props
        rows={[
          ["rows, columns", "Your data, and how to show it."],
          ["getRowId", "An id that stays with the row, not its index."],
          ["label", "Names the table for screen readers."],
          ["defaultSort", "{ key, desc }. Used until another sort is picked."],
          ["empty", "Shown when there are no rows at all."],
          ["query, onQueryChange", "DataTable only: hold the sort and filters yourself."],
          ["searchParams, total", "UrlTable only: the page's search params, and the unfiltered count."],
        ]}
      />

      <h2>Columns</h2>
      <Props
        rows={[
          ["key, label", "The column's id and its name. The value is row[key] unless you set value."],
          ["value", "What it sorts and filters by: text, a number, or a blank. Blanks always sort last."],
          ["cell", "What the cell shows, when that isn't the value."],
          ["sort", "true, or the names of the two directions, such as [\"Oldest first\", \"Newest first\"]."],
          ["filter", "One filter, or a list of them. Each can set its own param, heading and value."],
          ["align, width", "\"end\" for numbers, and any CSS width."],
        ]}
      />

      <h2>Filters</h2>
      <Props
        rows={[
          ["search", "Matches text anywhere in the value, as you type. Takes a placeholder."],
          ["options", "Picks one value. Takes options and blankLabel. Past ten options, it opens as a search."],
          ["range", "From and To boxes. Takes a unit, and presets such as { value: \"60..69\", label: \"60s\" }."],
        ]}
      />

      <h2 id="theme">Theme</h2>
      <p className="text">
        Set any of <code>--ys-background</code>, <code>foreground</code>, <code>muted</code>, <code>border</code>,{" "}
        <code>header</code>, <code>hover</code>, <code>accent</code>, <code>accent-foreground</code> and{" "}
        <code>radius</code>. Dark colors apply under <code>.dark</code> or <code>data-theme=&quot;dark&quot;</code>.
      </p>
      <pre tabIndex={0}>{THEME}</pre>
    </>
  );
}
