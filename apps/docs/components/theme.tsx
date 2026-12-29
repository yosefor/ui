"use client";

import { Dropdown } from "@yosefschwartz/ui/dropdown";
import { DataTable, type TableQuery } from "@yosefschwartz/ui/table";
import { useState } from "react";

import { accentColor, accents, CORNERS, corners, type Accent, type Corner } from "./looks";
import { columns, projects } from "./projects";

const sample = columns.filter((column) => ["name", "owner", "status", "progress"].includes(column.key));

export function Theme() {
  const [accent, setAccent] = useState("Blue");
  const [corner, setCorner] = useState("Round");
  const [query, setQuery] = useState<TableQuery>({
    sort: { key: "progress", desc: true },
    filters: { status: "active", progress: "50..99" },
  });
  const css = `:root {
  --ys-accent: ${accentColor(accent as Accent)};
  --ys-radius: ${CORNERS[corner as Corner]};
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
