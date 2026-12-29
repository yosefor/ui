"use client";

import { Dropdown } from "@yosefschwartz/ui/dropdown";
import { useState } from "react";

import { countries } from "./countries";
import { statuses } from "./dropdowns";

const sizes = ["Small", "Medium", "Large"].map((name) => ({ value: name, label: name }));

export function HomeDropdowns() {
  const [status, setStatus] = useState("Active");
  const [country, setCountry] = useState("Portugal");
  const [size, setSize] = useState("");
  return (
    <div className="uses">
      <label htmlFor="country">Country</label>
      <Dropdown id="country" label="Country" options={countries} value={country} onChange={setCountry} />
      <p>{countries.length} options, so it opens as a search. Type &ldquo;sao&rdquo; to find São Tomé.</p>

      <label htmlFor="status">Status</label>
      <Dropdown id="status" label="Status" options={statuses} value={status} onChange={setStatus} />
      <p>Five options, so it opens as a plain list. Letters still jump to a name.</p>

      <label htmlFor="size">Size</label>
      <Dropdown id="size" label="Size" options={sizes} value={size} onChange={setSize} />
      <p>Nothing picked yet. It&apos;s already as wide as its longest option.</p>
    </div>
  );
}
