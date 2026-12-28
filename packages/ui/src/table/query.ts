// What a table is sorted by and filtered on, and applying it to rows. No React
// and no browser here, so a server component or a query builder can use it too.

import type { ReactNode } from "react";

/** What a column sorts and filters by. Null, undefined and "" are blank. */
export type CellValue = string | number | null | undefined;

export type Option = { value: string; label: string };

export type ColumnFilter<Row> = (
  | { kind: "search"; placeholder?: string }
  | {
      kind: "options";
      /** Taken from the rows when left out. */
      options?: Option[];
      /** What rows with a blank are called in the list. "None" by default. */
      blankLabel?: string;
    }
  | {
      kind: "range";
      /** Shown inside the From and To boxes, such as "%". */
      unit?: string;
      /** Shortcuts, ticked one or several at once: { value: "60..69", label: "60s" }. */
      presets?: Option[];
    }
) & {
  /** Its key in the query and the URL. The column's key by default. */
  param?: string;
  /** Its heading in the menu. "Filter" by default. */
  heading?: string;
  /** What it matches, when that isn't the column's value. */
  value?: (row: Row) => CellValue;
};

export type Column<Row> = {
  key: string;
  label: string;
  /** What it sorts and filters by. `row[key]` by default. */
  value?: (row: Row) => CellValue;
  /** What the cell shows. The value by default. */
  cell?: (row: Row) => ReactNode;
  /** true, or what ascending and descending mean here: ["Oldest first", "Newest first"]. */
  sort?: boolean | [string, string];
  /** One filter, or several stacked in the menu, each with its own param. */
  filter?: ColumnFilter<Row> | ColumnFilter<Row>[];
  align?: "start" | "end";
  /** Any CSS width, such as "12rem". */
  width?: string;
};

export type Sort = { key: string; desc: boolean };

export type TableQuery = {
  sort: Sort | null;
  /** Each active filter's value under its param. */
  filters: Record<string, string>;
};

export type SearchParams = Record<string, string | string[] | undefined>;

/** Stands for a blank in an options filter. */
export const BLANK = "~blank";

const SORT_PARAM = "order";
const DIR_PARAM = "dir";

const isBlank = (value: CellValue): value is null | undefined | "" =>
  value === null || value === undefined || value === "";

const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

export function columnFilters<Row>(column: Column<Row>): (ColumnFilter<Row> & { param: string })[] {
  return [column.filter ?? []].flat().map((filter) => ({ ...filter, param: filter.param ?? column.key }));
}

export function columnValue<Row>(column: Column<Row>, row: Row): CellValue {
  if (column.value) return column.value(row);
  const value = (row as Record<string, unknown>)[column.key];
  return typeof value === "string" || typeof value === "number" ? value : null;
}

// ---- Ranges

export type Range = { min: number | null; max: number | null };

const NUMBER = String.raw`-?\d+(?:\.\d+)?`;
const RANGE = new RegExp(String.raw`^\s*(${NUMBER})?\s*\.\.\s*(${NUMBER})?\s*$`);

/** "60..79", "70.." or "..59". Null for anything else. Ends the wrong way round swap. */
export function parseRange(text: string): Range | null {
  const match = RANGE.exec(text);
  if (!match || (match[1] === undefined && match[2] === undefined)) return null;
  const min = match[1] === undefined ? null : Number(match[1]);
  const max = match[2] === undefined ? null : Number(match[2]);
  return min !== null && max !== null && min > max ? { min: max, max: min } : { min, max };
}

/** Several ranges together, "60..69,90..99". What can't be read is left out. */
export function parseRanges(text: string): Range[] {
  return text.split(",").flatMap((part) => parseRange(part) ?? []);
}

/** Whether a number is in any of the ranges, ends included. */
export function inRanges(value: number, ranges: Range[]): boolean {
  return ranges.some(({ min, max }) => (min === null || value >= min) && (max === null || value <= max));
}

// ---- Applying a query

function matches<Row>(filter: ColumnFilter<Row>, wanted: string, value: CellValue): boolean {
  switch (filter.kind) {
    case "search":
      return !isBlank(value) && String(value).toLowerCase().includes(wanted.trim().toLowerCase());
    case "options":
      return (isBlank(value) ? BLANK : String(value)) === wanted;
    case "range": {
      const ranges = parseRanges(wanted);
      // Something unreadable, such as an edited link, filters nothing out.
      if (ranges.length === 0) return true;
      return !isBlank(value) && inRanges(Number(value), ranges);
    }
  }
}

function compareValues(a: Exclude<CellValue, null | undefined>, b: Exclude<CellValue, null | undefined>): number {
  return typeof a === "number" && typeof b === "number" ? a - b : collator.compare(String(a), String(b));
}

/**
 * The rows that pass every filter, sorted. The rows given are left as they
 * were. Blanks go last whichever way it sorts, and ties keep the order given.
 */
export function applyTableQuery<Row>(rows: readonly Row[], columns: Column<Row>[], query: TableQuery): Row[] {
  const active = columns.flatMap((column) =>
    columnFilters(column).flatMap((filter) => {
      const wanted = query.filters[filter.param];
      return wanted ? [{ filter, wanted, valueOf: filter.value ?? ((row: Row) => columnValue(column, row)) }] : [];
    }),
  );
  const shown = rows.filter((row) => active.every(({ filter, wanted, valueOf }) => matches(filter, wanted, valueOf(row))));

  const by = columns.find((column) => column.sort && column.key === query.sort?.key);
  if (!by) return shown;
  const sign = query.sort?.desc ? -1 : 1;
  return shown
    .map((row) => ({ row, value: columnValue(by, row) }))
    .sort((a, b) => {
      if (isBlank(a.value) || isBlank(b.value)) return Number(isBlank(a.value)) - Number(isBlank(b.value));
      return compareValues(a.value, b.value) * sign;
    })
    .map(({ row }) => row);
}

/** The values a column's rows hold, in order, for an options filter's list. */
function optionsFrom(values: CellValue[], blankLabel: string): Option[] {
  const present = [...new Set(values.filter((value) => !isBlank(value)))] as (string | number)[];
  const options = present.sort(compareValues).map((value) => ({ value: String(value), label: String(value) }));
  return values.some(isBlank) ? [...options, { value: BLANK, label: blankLabel }] : options;
}

// ---- The URL

/**
 * The query from a page's search params: `?order=<column>&dir=desc`, and each
 * filter under its param. Only params these columns know are read.
 */
export function parseTableQuery<Row>(
  params: SearchParams,
  columns: Column<Row>[],
  defaultSort: Sort | null = null,
): TableQuery {
  const read = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : "";
  };
  const filters: Record<string, string> = {};
  for (const param of filterParams(columns)) {
    const value = read(param);
    if (value) filters[param] = value;
  }
  const key = read(SORT_PARAM);
  const sort = columns.some((column) => column.sort && column.key === key)
    ? { key, desc: read(DIR_PARAM) === "desc" }
    : defaultSort;
  return { sort, filters };
}

function filterParams<Row>(columns: Column<Row>[]): string[] {
  const params = columns.flatMap((column) => columnFilters(column).map((filter) => filter.param));
  const taken = params.find((param) => param === SORT_PARAM || param === DIR_PARAM);
  if (taken) throw new Error(`A filter can't use "${taken}" in the URL: the sort does. Give it another \`param\`.`);
  return params;
}

/** The page's URL query with a table's sort and filters put in, and everything else kept. */
export function writeTableQuery(
  current: URLSearchParams | string,
  query: TableQuery,
  /** Every filter param the table has, so the ones now off are taken out. */
  params: string[],
): string {
  const next = new URLSearchParams(current);
  for (const param of params) {
    const value = query.filters[param];
    if (value) next.set(param, value);
    else next.delete(param);
  }
  next.delete(SORT_PARAM);
  next.delete(DIR_PARAM);
  if (query.sort) {
    next.set(SORT_PARAM, query.sort.key);
    if (query.sort.desc) next.set(DIR_PARAM, "desc");
  }
  return next.toString();
}

// ---- What the header needs, as plain data a server component can hand over

export type HeaderFilter = { param: string; heading: string } & (
  | { kind: "search"; placeholder: string }
  | { kind: "options"; options: Option[] }
  | { kind: "range"; unit?: string; presets: Option[] }
);

export type HeaderColumn = {
  key: string;
  label: string;
  sortLabels: [string, string] | null;
  filters: HeaderFilter[];
  align: "start" | "end";
  width?: string;
};

/** `rows` are all of them, before filtering, so an options list never shrinks as it's used. */
export function headerColumns<Row>(columns: Column<Row>[], rows: readonly Row[]): HeaderColumn[] {
  return columns.map((column) => ({
    key: column.key,
    label: column.label,
    align: column.align ?? "start",
    width: column.width,
    sortLabels: column.sort === true ? ["Ascending", "Descending"] : column.sort || null,
    filters: columnFilters(column).map((filter): HeaderFilter => {
      const base = { param: filter.param, heading: filter.heading ?? "Filter" };
      switch (filter.kind) {
        case "search":
          return { ...base, kind: "search", placeholder: filter.placeholder ?? "Search" };
        case "range":
          return { ...base, kind: "range", unit: filter.unit, presets: filter.presets ?? [] };
        case "options":
          return {
            ...base,
            kind: "options",
            options:
              filter.options ??
              optionsFrom(
                rows.map(filter.value ?? ((row) => columnValue(column, row))),
                filter.blankLabel ?? "None",
              ),
          };
      }
    }),
  }));
}
