"use client";

import { Dropdown } from "@yosefschwartz/ui/dropdown";
import { DataTable, type TableQuery } from "@yosefschwartz/ui/table";
import type { Column } from "@yosefschwartz/ui/table/query";
import { useMemo, useRef, useState } from "react";

import { attribute, Builder, Check, Text } from "./builder";
import { projects } from "./projects";

type Kind = "text" | "choice" | "number" | "date";
type Built = { id: string; name: string; kind: Kind; sort: boolean; filter: boolean };
type Row = Record<string, string | number>;

const KINDS = [
  { value: "text", label: "Text" },
  { value: "choice", label: "A choice" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
];
const SORTS: Record<Kind, [string, string]> = {
  text: ["A → Z", "Z → A"],
  choice: ["A → Z", "Z → A"],
  number: ["Lowest first", "Highest first"],
  date: ["Oldest first", "Newest first"],
};
const FILTERS = { text: "search", choice: "options", number: "range", date: null } as const;

const TEXTS = [projects.map(({ name }) => name), projects.map(({ owner }) => owner ?? "Alex Morgan")];
const CHOICES = [["Active", "Done", "Planned"], ["High", "Low", "Medium"], ["Yes", "No"]];
const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

/** Something to show in a row. `nth` tells apart two columns that hold the same kind. */
function sample(kind: Kind, nth: number, row: number): string | number {
  const from = <T,>(list: readonly T[]) => list[(row + Math.floor(nth / 2)) % list.length]!;
  switch (kind) {
    case "text":
      return from(TEXTS[nth % TEXTS.length]!);
    case "choice":
      return from(CHOICES[nth % CHOICES.length]!);
    case "number":
      return 1200 + ((row * 3700 + nth * 1430) % 9000);
    case "date":
      return projects[(row + nth * 5) % projects.length]!.updated;
  }
}

/** A key for each column's name: "Due date" is dueDate. */
function keysOf(columns: Built[]): Map<string, string> {
  const taken = new Set(["id"]);
  return new Map(
    columns.map(({ id, name }, i) => {
      const words = name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/[a-z0-9]+/g) ?? [];
      const joined = words.map((word, i) => (i ? word[0]!.toUpperCase() + word.slice(1) : word)).join("");
      const base = /^[a-z]/.test(joined) ? joined : `column${i + 1}`;
      let key = base;
      for (let n = 2; taken.has(key); n++) key = `${base}${n}`;
      taken.add(key);
      return [id, key];
    }),
  );
}

const titleOf = (column: Built, i: number) => column.name.trim() || `Column ${i + 1}`;
const filterOf = (column: Built) => (column.filter ? FILTERS[column.kind] : null);

function written(column: Built, key: string, i: number): string {
  const filter = filterOf(column);
  return [
    `key: ${JSON.stringify(key)}`,
    `label: ${JSON.stringify(titleOf(column, i))}`,
    column.kind === "number" && `align: "end", cell: (row) => row.${key}.toLocaleString("en-US")`,
    column.kind === "date" && `cell: (row) => day.format(new Date(row.${key}))`,
    column.sort && `sort: [${SORTS[column.kind].map((name) => JSON.stringify(name)).join(", ")}]`,
    filter && `filter: { kind: "${filter}" }`,
  ]
    .filter(Boolean)
    .join(", ");
}

const START: Built[] = [
  { id: "1", name: "Project", kind: "text", sort: true, filter: true },
  { id: "2", name: "Status", kind: "choice", sort: false, filter: true },
  { id: "3", name: "Budget", kind: "number", sort: true, filter: true },
  { id: "4", name: "Updated", kind: "date", sort: true, filter: false },
];

export function TableBuilder() {
  const [label, setLabel] = useState("Projects");
  const [built, setBuilt] = useState(START);
  const [query, setQuery] = useState<TableQuery>({ sort: null, filters: {} });
  const next = useRef(START.length + 1);
  const add = useRef<HTMLButtonElement>(null);

  const named = label.trim() || "Projects";
  const keys = keysOf(built);

  // The preview goes by id, so renaming a column keeps its sort and filter.
  const columns = useMemo(
    () =>
      built.map((column, i): Column<Row> => {
        const kind = filterOf(column);
        return {
          key: column.id,
          label: titleOf(column, i),
          align: column.kind === "number" ? "end" : undefined,
          cell:
            column.kind === "number"
              ? (row) => row[column.id]!.toLocaleString("en-US")
              : column.kind === "date"
                ? (row) => day.format(new Date(row[column.id]!))
                : undefined,
          sort: column.sort && SORTS[column.kind],
          filter: kind ? { kind } : undefined,
        };
      }),
    [built],
  );
  const rows = useMemo(
    () =>
      projects.slice(0, 6).map(({ id }, row): Row => {
        const seen = { text: 0, choice: 0, number: 0, date: 0 };
        return { ...Object.fromEntries(built.map((column) => [column.id, sample(column.kind, seen[column.kind]++, row)])), id };
      }),
    [built],
  );

  // What a column was sorted by or filtered on may mean nothing once it changes.
  const forget = (id: string) =>
    setQuery(({ sort, filters }) => ({ sort: sort?.key === id ? null : sort, filters: { ...filters, [id]: "" } }));
  const change = (id: string, to: Partial<Built>) => {
    setBuilt(built.map((column) => (column.id === id ? { ...column, ...to } : column)));
    if (!("name" in to)) forget(id);
  };

  const sorted = query.sort && keys.get(query.sort.key);
  const dates = built.some((column) => column.kind === "date");
  const above = [
    `type Row = {\n  id: string;\n${built
      .map(({ id, kind }) => `  ${keys.get(id)}: ${kind === "number" ? "number" : "string"};${kind === "date" ? " // Such as 2026-03-08" : ""}\n`)
      .join("")}};`,
    dates && `const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });`,
    `const columns: Column<Row>[] = [\n${built.map((column, i) => `  { ${written(column, keys.get(column.id)!, i)} },\n`).join("")}];`,
  ];
  const jsx = [
    "<DataTable",
    "  rows={rows}",
    "  columns={columns}",
    sorted && `  defaultSort={{ key: ${JSON.stringify(sorted)}, desc: ${query.sort!.desc} }}`,
    "  getRowId={(row) => row.id}",
    attribute("label", named),
    "/>",
  ];

  return (
    <Builder
      stacked
      source={{
        imports: [`import { DataTable, type Column } from "@yosefschwartz/ui/table";`],
        above: above.filter(Boolean).join("\n\n"),
        args: "{ rows }: { rows: Row[] }",
        jsx: jsx.filter(Boolean).join("\n"),
      }}
      preview={
        <DataTable
          rows={rows}
          columns={columns}
          query={query}
          onQueryChange={setQuery}
          getRowId={(row) => String(row.id)}
          label={named}
        />
      }
    >
      <Text label="Label" value={label} onChange={setLabel} placeholder="Projects" />
      <ul className="builder-columns" aria-label="Columns">
        {built.map((column, i) => {
          const title = titleOf(column, i);
          return (
            <li key={column.id}>
              <input
                className="builder-text"
                type="text"
                dir="auto"
                autoComplete="off"
                aria-label={`Name of column ${i + 1}`}
                placeholder={`Column ${i + 1}`}
                value={column.name}
                autoFocus={!START.some(({ id }) => id === column.id)}
                onChange={(event) => change(column.id, { name: event.target.value })}
              />
              <Dropdown
                label={`What ${title} holds`}
                options={KINDS}
                value={column.kind}
                onChange={(kind) => change(column.id, { kind: kind as Kind })}
              />
              <Check label="Sort" name={`Sort by ${title}`} checked={column.sort} onChange={(sort) => change(column.id, { sort })} />
              <Check
                label="Filter"
                name={`Filter on ${title}`}
                checked={filterOf(column) !== null}
                disabled={FILTERS[column.kind] === null}
                onChange={(filter) => change(column.id, { filter })}
              />
              <button
                type="button"
                className="builder-plain"
                aria-label={`Remove ${title}`}
                disabled={built.length === 1}
                onClick={() => {
                  setBuilt(built.filter(({ id }) => id !== column.id));
                  forget(column.id);
                  // This button goes with its column.
                  add.current?.focus();
                }}
              >
                Remove
              </button>
            </li>
          );
        })}
      </ul>
      <button
        ref={add}
        type="button"
        className="builder-plain"
        onClick={() => setBuilt([...built, { id: String(next.current++), name: "", kind: "text", sort: true, filter: true }])}
      >
        Add a column
      </button>
      <p className="builder-hint">
        Text filters by a search, a choice by picking one, and a number by a range. Dates only sort.
      </p>
    </Builder>
  );
}
