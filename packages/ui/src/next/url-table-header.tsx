"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation.js";
import { startTransition, useOptimistic } from "react";

import { writeTableQuery, type HeaderColumn, type TableQuery } from "../table/query.js";
import { TableHeader } from "../table/table-header.js";

export function UrlTableHeader({ columns, query }: { columns: HeaderColumn[]; query: TableQuery }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // The header shows a change at once, while the server draws the rows. A
  // second change made meanwhile builds on it rather than undoing it.
  const [current, setCurrent] = useOptimistic(query);

  return (
    <TableHeader
      columns={columns}
      query={current}
      onQueryChange={(next) => {
        const params = columns.flatMap((column) => column.filters.map((filter) => filter.param));
        const search = writeTableQuery(searchParams.toString(), next, params);
        startTransition(() => {
          setCurrent(next);
          router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
        });
      }}
    />
  );
}
