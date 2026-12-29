"use client";

import { SegmentedControl } from "@yosefschwartz/ui/segmented-control";
import { useState } from "react";

export const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const users = <Icon d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />;
const box = <Icon d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10" />;
const clipboard = <Icon d="M9 4H5v18h14V4h-4M9 2h6v4H9zM9 11h6M9 16h6" />;

const views = [
  { value: "customers", label: "Customers", icon: users },
  { value: "products", label: "Products", icon: box },
  { value: "orders", label: "Orders", icon: clipboard },
];
const hebrew = [
  { value: "customers", label: "לקוחות", icon: users },
  { value: "products", label: "מוצרים", icon: box },
  { value: "orders", label: "הזמנות", icon: clipboard },
];
const periods = ["Day", "Week", "Month", "Year"].map((name) => ({ value: name, label: name }));

export function Segments() {
  const [view, setView] = useState("customers");
  const [period, setPeriod] = useState("Week");
  return (
    <div className="segments">
      <SegmentedControl label="View" options={views} value={view} onChange={setView} />
      <div dir="rtl" lang="he">
        <SegmentedControl label="תצוגה" options={hebrew} value={view} onChange={setView} />
      </div>
      <SegmentedControl label="Period" options={periods} value={period} onChange={setPeriod} />
    </div>
  );
}
