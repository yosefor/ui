"use client";

import { Dropdown } from "@yosefschwartz/ui/dropdown";
import { DataTable, type TableQuery } from "@yosefschwartz/ui/table";
import { useState } from "react";

import { columns, projects } from "./projects";

// On a light page, then on a dark one. The first of each is the package's own.
const ACCENTS = {
  Blue: ["#2967aa", "#7db4ee"],
  Violet: ["#6d3fc8", "#b9a0ff"],
  Green: ["#1c7549", "#74d3a0"],
  Raspberry: ["#b3285a", "#f595b6"],
  Orange: ["#a84a0c", "#f5a66b"],
} as const;
const CORNERS = { Round: "0.75rem", Slight: "0.375rem", Square: "0rem" } as const;

const names = (from: object) => Object.keys(from).map((name) => ({ value: name, label: name }));
const accents = names(ACCENTS);
const corners = names(CORNERS);

const sample = columns.filter((column) => ["name", "owner", "status", "progress"].includes(column.key));

export function Theme() {
  const [accent, setAccent] = useState("Blue");
  const [corner, setCorner] = useState("Round");
  const [query, setQuery] = useState<TableQuery>({
    sort: { key: "progress", desc: true },
    filters: { status: "active", progress: "50..99" },
  });
  const [light, dark] = ACCENTS[accent as keyof typeof ACCENTS];
  const css = `:root {
  --ys-accent: light-dark(${light}, ${dark});
  --ys-radius: ${CORNERS[corner as keyof typeof CORNERS]};
}`;

  return (
    <>
      {/* The code shown is the code that runs. */}
      <style>{css}</style>
      <div className="fields">
        <div>
          <label htmlFor="accent">Accent</label>
          <Dropdown id="accent" label="Accent" options={accents} value={accent} onChange={setAccent} />
        </div>
        <div>
          <label htmlFor="corners">Corners</label>
          <Dropdown id="corners" label="Corners" options={corners} value={corner} onChange={setCorner} />
        </div>
      </div>
      <pre tabIndex={0}>{css}</pre>
      <DataTable
        rows={projects}
        columns={sample}
        query={query}
        onQueryChange={setQuery}
        getRowId={(project) => project.id}
        label="Projects, in your theme"
      />
    </>
  );
}
