import type { ReactNode } from "react";

import { columnValue, type Column } from "./query.js";

export type TableDisplayProps<Row> = {
  columns: Column<Row>[];
  /** An id that stays with the row as it's sorted and filtered, not its index. */
  getRowId: (row: Row) => string;
  /** Names the table for a screen reader. */
  label: string;
  /** Shown when there are no rows at all. */
  empty?: ReactNode;
};

// The table itself: no state and no hooks, so it draws in a server component
// as well as in the browser. The header is handed in, since that's the part
// that differs between the two.
export function TableView<Row>({
  rows,
  total,
  columns,
  getRowId,
  label,
  empty = "Nothing here yet.",
  header,
  clear,
}: TableDisplayProps<Row> & {
  /** The rows to show, already filtered and sorted. */
  rows: Row[];
  /** How many there are without the filters. */
  total: number;
  header: ReactNode;
  /** A link or button that clears the filters, or null when none is on. */
  clear: ReactNode;
}) {
  return (
    <div className="ys-table-root">
      <p className="ys-table-note" role="status">
        {clear ? (
          <>
            {rows.length} of {total} shown · {clear}
          </>
        ) : null}
      </p>
      <div className="ys-table-frame">
        <table className="ys-table" aria-label={label}>
          {header}
          <tbody>
            {rows.map((row) => (
              <tr key={getRowId(row)}>
                {columns.map((column) => {
                  const content = column.cell ? column.cell(row) : columnValue(column, row);
                  return (
                    <td key={column.key} data-align={column.align}>
                      {content === null || content === undefined || content === "" ? "—" : content}
                    </td>
                  );
                })}
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="ys-table-empty">
                  {clear ? "Nothing matches these filters." : empty}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
