"use client";

import { useId, useRef, useState } from "react";

import { useMenuPosition } from "../menu-position.js";
import { OptionsFilter, RangeFilter, SearchFilter } from "./filter-editors.js";
import { CheckIcon, ChevronIcon, FunnelIcon, SortIcon } from "../icons.js";
import type { HeaderColumn, Sort, TableQuery } from "./query.js";

export type TableHeaderProps = {
  columns: HeaderColumn[];
  query: TableQuery;
  onQueryChange: (query: TableQuery) => void;
};

/**
 * The header row. Clicking a column's name opens a menu to sort by it and
 * filter on it. A column with neither is a plain heading. Use it alone, inside
 * your own <table>, when DataTable's body doesn't fit.
 */
export function TableHeader({ columns, query, onQueryChange }: TableHeaderProps) {
  const setFilters = (changes: Record<string, string>) => {
    const filters = { ...query.filters, ...changes };
    for (const [param, value] of Object.entries(filters)) if (!value) delete filters[param];
    onQueryChange({ ...query, filters });
  };

  return (
    <thead>
      <tr>
        {columns.map((column) =>
          column.sortLabels || column.filters.length > 0 ? (
            <ColumnHeader
              key={column.key}
              column={column}
              sorted={query.sort?.key === column.key ? (query.sort.desc ? "desc" : "asc") : null}
              filters={query.filters}
              onSort={(sort) => onQueryChange({ ...query, sort })}
              onFilter={setFilters}
            />
          ) : (
            <th key={column.key} scope="col" data-align={column.align} style={{ width: column.width }}>
              {column.label}
            </th>
          ),
        )}
      </tr>
    </thead>
  );
}

function ColumnHeader({
  column,
  sorted,
  filters,
  onSort,
  onFilter,
}: {
  column: HeaderColumn;
  sorted: "asc" | "desc" | null;
  filters: Record<string, string>;
  onSort: (sort: Sort | null) => void;
  onFilter: (changes: Record<string, string>) => void;
}) {
  const menuId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const position = useMenuPosition(button, menu, open, column.align);
  const close = () => menu.current?.hidePopover();
  const filtered = column.filters.some((filter) => filters[filter.param]);

  const does = [column.sortLabels ? "Sort" : null, column.filters.length ? "Filter" : null].filter(Boolean).join(" and ");

  return (
    <th
      scope="col"
      data-align={column.align}
      style={{ width: column.width }}
      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
    >
      <button
        ref={button}
        type="button"
        className="ys-head"
        data-active={Boolean(sorted) || filtered}
        aria-haspopup="dialog"
        aria-expanded={open}
        popoverTarget={menuId}
      >
        {column.label}
        {sorted ? <SortIcon desc={sorted === "desc"} /> : null}
        {filtered ? (
          <>
            <FunnelIcon />
            <span className="ys-sr-only">(filtered)</span>
          </>
        ) : null}
        <ChevronIcon />
      </button>

      {/* A native popover: drawn above everything, so a table that scrolls
          sideways can't cut it off, and closed by a click outside. */}
      <div
        ref={menu}
        id={menuId}
        popover="auto"
        role="dialog"
        aria-label={`${does.charAt(0)}${does.slice(1).toLowerCase()} by ${column.label}`}
        className="ys-menu"
        style={position}
        // Before it shows, so it never shows empty. It takes focus only after:
        // nothing in it can while it's hidden.
        onBeforeToggle={(event) => {
          event.currentTarget.style.width = "";
          setOpen(event.newState === "open");
        }}
        onToggle={(event) => {
          if (event.newState !== "open") return;
          const popup = event.currentTarget;
          // Keeps the width it opens at while a search shortens its list.
          popup.style.width = `${Math.ceil(popup.getBoundingClientRect().width)}px`;
          // By whole rows, so a list never opens with its top one cut.
          for (const list of popup.querySelectorAll<HTMLElement>(".ys-menu-list")) {
            const picked = list.querySelector<HTMLElement>("[aria-pressed=true]");
            if (!picked) continue;
            const { offsetTop: top, offsetHeight: height } = picked;
            list.scrollTop = Math.round((top - (list.clientHeight - height) / 2) / height) * height;
          }
          // A list long enough to search opens ready to type in.
          const first = popup.querySelector<HTMLElement>("[data-find] input") ?? popup.querySelector<HTMLElement>("input, button");
          first?.focus({ preventScroll: true });
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          // Left to the browser, Escape would first empty a search box.
          event.preventDefault();
          close();
        }}
      >
        {open ? (
          <>
            {column.sortLabels ? (
              <section>
                <h3 className="ys-sr-only">Sort</h3>
                {column.sortLabels.map((label, i) => {
                  const dir = i === 0 ? "asc" : "desc";
                  return (
                    <button
                      key={dir}
                      type="button"
                      className="ys-menu-item"
                      aria-pressed={sorted === dir}
                      onClick={() => {
                        onSort(sorted === dir ? null : { key: column.key, desc: dir === "desc" });
                        close();
                      }}
                    >
                      {label}
                      {sorted === dir ? <CheckIcon /> : null}
                    </button>
                  );
                })}
              </section>
            ) : null}

            {column.filters.map((filter) => {
              const editor = {
                label: `${filter.heading === "Filter" ? column.label : filter.heading}`,
                value: filters[filter.param] ?? "",
                onChange: (value: string) => onFilter({ [filter.param]: value }),
                onDone: close,
              };
              return (
                <section key={filter.param}>
                  {/* A line above says enough, unless it has a name of its own. */}
                  <h3 className={filter.heading === "Filter" ? "ys-sr-only" : "ys-menu-heading"}>{filter.heading}</h3>
                  {filter.kind === "search" ? (
                    <SearchFilter {...editor} placeholder={filter.placeholder} />
                  ) : filter.kind === "options" ? (
                    <OptionsFilter {...editor} options={filter.options} />
                  ) : (
                    <RangeFilter {...editor} unit={filter.unit} presets={filter.presets} />
                  )}
                </section>
              );
            })}

            {filtered ? (
              <section>
                <button
                  type="button"
                  className="ys-menu-item ys-menu-clear"
                  onClick={() => {
                    onFilter(Object.fromEntries(column.filters.map((filter) => [filter.param, ""])));
                    close();
                  }}
                >
                  Clear filter
                </button>
              </section>
            ) : null}
          </>
        ) : null}
      </div>
    </th>
  );
}
