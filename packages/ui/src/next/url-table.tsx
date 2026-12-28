import Link from "next/link.js";

import {
  applyTableQuery,
  headerColumns,
  parseTableQuery,
  type SearchParams,
  type Sort,
} from "../table/query.js";
import { TableView, type TableDisplayProps } from "../table/table-view.js";
import { UrlTableHeader } from "./url-table-header.js";

export type UrlTableProps<Row> = TableDisplayProps<Row> & {
  rows: readonly Row[];
  /** The page's own: `await props.searchParams`. */
  searchParams: SearchParams;
  defaultSort?: Sort;
  /**
   * Set when the database already sorted and filtered `rows` (read the query
   * with parseTableQuery): how many rows there are without the filters. Give
   * options filters their `options`, since the rows no longer hold them all.
   */
  total?: number;
};

/**
 * A table for a server component. The sort and filters live in the URL, so a
 * view can be linked to, and the rows are sorted and filtered on the server.
 */
export function UrlTable<Row>({ rows, columns, searchParams, defaultSort, total, ...display }: UrlTableProps<Row>) {
  const query = parseTableQuery(searchParams, columns, defaultSort);
  const heads = headerColumns(columns, rows);

  return (
    <TableView
      {...display}
      columns={columns}
      rows={total === undefined ? applyTableQuery(rows, columns, query) : [...rows]}
      total={total ?? rows.length}
      header={<UrlTableHeader columns={heads} query={query} />}
      clear={
        Object.keys(query.filters).length > 0 ? (
          <Link className="ys-link" href={clearHref(searchParams, Object.keys(query.filters))} scroll={false}>
            Clear filters
          </Link>
        ) : null
      }
    />
  );
}

function clearHref(searchParams: SearchParams, params: string[]): string {
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (params.includes(key)) continue;
    for (const each of [value ?? []].flat()) next.append(key, each);
  }
  return `?${next}`;
}
