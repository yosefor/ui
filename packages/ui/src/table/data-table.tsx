"use client";

import { useMemo, useState } from "react";

import { applyTableQuery, headerColumns, type Sort, type TableQuery } from "./query.js";
import { TableHeader } from "./table-header.js";
import { TableView, type TableDisplayProps } from "./table-view.js";

export type DataTableProps<Row> = TableDisplayProps<Row> & {
  rows: readonly Row[];
  defaultSort?: Sort;
  /** With onQueryChange, to keep the sort and filters in your own state. */
  query?: TableQuery;
  onQueryChange?: (query: TableQuery) => void;
};

/** A table that sorts and filters its rows in the browser. */
export function DataTable<Row>({
  rows,
  columns,
  defaultSort,
  query: controlled,
  onQueryChange,
  ...display
}: DataTableProps<Row>) {
  const [own, setOwn] = useState<TableQuery>({ sort: defaultSort ?? null, filters: {} });
  const query = controlled ?? own;
  const change = (next: TableQuery) => {
    // Turning the sort off goes back to the one it started with.
    const settled = { ...next, sort: next.sort ?? defaultSort ?? null };
    if (!controlled) setOwn(settled);
    onQueryChange?.(settled);
  };

  const shown = useMemo(() => applyTableQuery(rows, columns, query), [rows, columns, query]);
  const heads = useMemo(() => headerColumns(columns, rows), [columns, rows]);

  return (
    <TableView
      {...display}
      columns={columns}
      rows={shown}
      total={rows.length}
      header={<TableHeader columns={heads} query={query} onQueryChange={change} />}
      clear={
        Object.values(query.filters).some(Boolean) ? (
          <button type="button" className="ys-link" onClick={() => change({ ...query, filters: {} })}>
            Clear filters
          </button>
        ) : null
      }
    />
  );
}
