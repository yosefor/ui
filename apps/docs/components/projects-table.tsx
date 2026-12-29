"use client";

import { DataTable, type Sort } from "@yosefschwartz/ui/table";

import { columns, projects } from "./projects";

export function ProjectsTable({ defaultSort }: { defaultSort?: Sort }) {
  return (
    <DataTable
      rows={projects}
      columns={columns}
      defaultSort={defaultSort}
      getRowId={(project) => project.id}
      label="Projects"
    />
  );
}
