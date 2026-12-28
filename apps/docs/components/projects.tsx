import type { Column } from "@yosefschwartz/ui/table/query";

export type Project = {
  id: string;
  name: string;
  owner: string | null;
  status: "planned" | "active" | "done";
  progress: number | null;
  budget: number;
  updated: string;
};

const STATUSES = {
  planned: { label: "Planned", dot: "#9aabbf" },
  active: { label: "Active", dot: "#2f7ed1" },
  done: { label: "Done", dot: "#3a9a6f" },
};
const ORDER = Object.keys(STATUSES);

const NAMES = [
  "Website refresh", "Mobile app", "Billing migration", "Help center", "Onboarding emails", "Search",
  "Design tokens", "Partner portal", "Data export", "Audit log", "Status page", "Referral program",
];
const OWNERS = [
  "Alex Morgan", "Jordan Lee", "Casey Taylor", null, "Sam Rivera", "Riley Chen", "Morgan Blake", "Avery Stone",
  "Quinn Foster", "Jamie Ortiz", "Rowan Ellis", "Taylor Brooks",
];

export const projects: Project[] = NAMES.map((name, i) => {
  const status = (["active", "done", "planned", "active"] as const)[i % 4]!;
  return {
    id: `project-${i + 1}`,
    name,
    owner: OWNERS[i % OWNERS.length]!,
    status,
    progress: status === "done" ? 100 : status === "planned" ? null : 35 + ((i * 17) % 60),
    budget: 1200 + ((i * 3700) % 9000),
    updated: `2026-${String(3 + ((i * 5) % 9)).padStart(2, "0")}-${String(1 + ((i * 7) % 28)).padStart(2, "0")}`,
  };
});

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export const columns: Column<Project>[] = [
  { key: "name", label: "Project", sort: ["A → Z", "Z → A"], filter: { kind: "search", placeholder: "Search projects" } },
  { key: "owner", label: "Owner", sort: ["A → Z", "Z → A"], filter: { kind: "options", blankLabel: "No owner" } },
  {
    key: "status",
    label: "Status",
    // Sorts by how far along it is, not by the word.
    value: (project) => ORDER.indexOf(project.status),
    cell: (project) => (
      <span className="status" style={{ "--dot": STATUSES[project.status].dot } as React.CSSProperties}>
        {STATUSES[project.status].label}
      </span>
    ),
    sort: ["Planned first", "Done first"],
    filter: {
      kind: "options",
      value: (project) => project.status,
      options: Object.entries(STATUSES).map(([value, { label }]) => ({ value, label })),
    },
  },
  {
    key: "progress",
    label: "Progress",
    align: "end",
    cell: (project) => (project.progress === null ? null : `${project.progress}%`),
    sort: ["Lowest first", "Highest first"],
    filter: {
      kind: "range",
      unit: "%",
      presets: [
        { value: "100..100", label: "Finished" },
        { value: "50..99", label: "Over half" },
        { value: "..49", label: "Under half" },
      ],
    },
  },
  {
    key: "budget",
    label: "Budget",
    align: "end",
    cell: (project) => dollars.format(project.budget),
    sort: ["Lowest first", "Highest first"],
    filter: { kind: "range" },
  },
  {
    key: "updated",
    label: "Updated",
    align: "end",
    cell: (project) => <span className="nowrap">{day.format(new Date(project.updated))}</span>,
    sort: ["Oldest first", "Newest first"],
  },
];
