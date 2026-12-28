import assert from "node:assert/strict";
import { test } from "node:test";

import {
  applyTableQuery,
  BLANK,
  headerColumns,
  parseRange,
  parseRanges,
  parseTableQuery,
  writeTableQuery,
  type Column,
} from "../src/table/query.js";

type Row = { name: string; team: string | null; score: number | null };
const rows: Row[] = [
  { name: "Item 10", team: "Red", score: 95 },
  { name: "Item 2", team: null, score: null },
  { name: "Item 1", team: "Blue", score: 60 },
  { name: "Item 3", team: "Red", score: 60 },
];
const columns: Column<Row>[] = [
  { key: "name", label: "Name", sort: true, filter: { kind: "search" } },
  { key: "team", label: "Team", sort: true, filter: { kind: "options", blankLabel: "No team" } },
  { key: "score", label: "Score", sort: true, filter: { kind: "range" } },
];
const names = (query: { sort?: [string, boolean]; filters?: Record<string, string> }) =>
  applyTableQuery(rows, columns, {
    sort: query.sort ? { key: query.sort[0], desc: query.sort[1] } : null,
    filters: query.filters ?? {},
  }).map((row) => row.name);

test("no query keeps every row as given", () => {
  assert.deepEqual(names({}), ["Item 10", "Item 2", "Item 1", "Item 3"]);
});

test("text sorts with its numbers in order, and the rows given aren't touched", () => {
  assert.deepEqual(names({ sort: ["name", false] }), ["Item 1", "Item 2", "Item 3", "Item 10"]);
  assert.equal(rows[0]!.name, "Item 10");
});

test("blanks go last both ways, and ties keep their order", () => {
  assert.deepEqual(names({ sort: ["score", false] }), ["Item 1", "Item 3", "Item 10", "Item 2"]);
  assert.deepEqual(names({ sort: ["score", true] }), ["Item 10", "Item 1", "Item 3", "Item 2"]);
});

test("filters match together", () => {
  assert.deepEqual(names({ filters: { name: "ITEM 1" } }), ["Item 10", "Item 1"]);
  assert.deepEqual(names({ filters: { name: "item 1", team: "Red" } }), ["Item 10"]);
  assert.deepEqual(names({ filters: { team: BLANK } }), ["Item 2"]);
});

test("a range includes its ends, and never a blank", () => {
  assert.deepEqual(names({ filters: { score: "..60" } }), ["Item 1", "Item 3"]);
  assert.deepEqual(names({ filters: { score: "60..60,90..99" } }), ["Item 10", "Item 1", "Item 3"]);
  assert.equal(names({ filters: { score: "junk" } }).length, rows.length);
});

test("ranges read one end, negatives, and ends the wrong way round", () => {
  assert.deepEqual(parseRange("60..79"), { min: 60, max: 79 });
  assert.deepEqual(parseRange("-5..-1.5"), { min: -5, max: -1.5 });
  assert.deepEqual(parseRange("80..70"), { min: 70, max: 80 });
  assert.deepEqual(parseRange("70.."), { min: 70, max: null });
  for (const junk of ["", "..", "70", "a..b"]) assert.equal(parseRange(junk), null);
  assert.equal(parseRanges("60..69,junk,90..").length, 2);
});

test("an options list comes from all the rows, blanks last", () => {
  const team = headerColumns(columns, rows)[1]!.filters[0]!;
  assert.deepEqual(team.kind === "options" && team.options, [
    { value: "Blue", label: "Blue" },
    { value: "Red", label: "Red" },
    { value: BLANK, label: "No team" },
  ]);
});

test("the URL goes both ways and keeps other params", () => {
  const query = { sort: { key: "score", desc: true }, filters: { score: "60..69", team: "Red & Co" } };
  const search = writeTableQuery("tab=all&name=old", query, ["name", "team", "score"]);
  const params = Object.fromEntries(new URLSearchParams(search));
  assert.equal(params.tab, "all");
  assert.equal(params.name, undefined);
  assert.deepEqual(parseTableQuery(params, columns), query);
});

test("a URL naming no such column falls back to the default sort", () => {
  const fallback = { key: "name", desc: false };
  assert.deepEqual(parseTableQuery({ order: "nope", other: "x" }, columns, fallback), { sort: fallback, filters: {} });
});

test("a filter can't take the sort's own param", () => {
  assert.throws(() => parseTableQuery({}, [{ key: "order", label: "Order", filter: { kind: "search" } }]), /param/);
});
