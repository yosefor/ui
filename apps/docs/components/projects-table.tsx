"use client";

import { DataTable } from "@yosefschwartz/ui/table";

import { columns, projects } from "./projects";

export function ProjectsTable() {
  return <DataTable rows={projects} columns={columns} getRowId={(project) => project.id} label="Projects" />;
}
