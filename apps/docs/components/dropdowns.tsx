"use client";

import { Dropdown } from "@yosefschwartz/ui/dropdown";
import { useState } from "react";

import { countries } from "./countries";

export const statuses = ["Any status", "Planned", "Active", "On hold", "Done"].map((name) => ({ value: name, label: name }));

export function Dropdowns() {
  const [status, setStatus] = useState("Active");
  const [country, setCountry] = useState("Portugal");
  return (
    <div className="fields">
      <div>
        <label htmlFor="status">Status</label>
        <Dropdown id="status" label="Status" options={statuses} value={status} onChange={setStatus} />
      </div>
      <div>
        <label htmlFor="country">Country</label>
        <Dropdown id="country" label="Country" options={countries} value={country} onChange={setCountry} />
      </div>
    </div>
  );
}
