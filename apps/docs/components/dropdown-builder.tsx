"use client";

import { Dropdown } from "@yosefschwartz/ui/dropdown";
import { useState } from "react";

import { attribute, Builder, Check, Lines, optionsOf, Pick, Text, WIDE, WIDTHS } from "./builder";

const SEARCH = [
  { value: "auto", label: "Auto" },
  { value: "always", label: "Always" },
  { value: "never", label: "Never" },
];

export function DropdownBuilder() {
  const [label, setLabel] = useState("Priority");
  const [lines, setLines] = useState("Low\nMedium\nHigh\nUrgent");
  const [placeholder, setPlaceholder] = useState("");
  const [search, setSearch] = useState("auto");
  const [width, setWidth] = useState("fits");
  const [disabled, setDisabled] = useState(false);
  // Its place in the list, so it stays picked while its name is edited.
  const [picked, setPicked] = useState(-1);

  const options = optionsOf(lines);
  const value = options[picked]?.value ?? "";
  const named = label.trim() || "Priority";
  const wide = width === "fills";

  const jsx = [
    "<Dropdown",
    attribute("label", named),
    "  options={options}",
    "  value={value}",
    "  onChange={setValue}",
    placeholder && attribute("placeholder", placeholder),
    search !== "auto" && (search === "always" ? "  search" : "  search={false}"),
    disabled && "  disabled",
    wide && attribute("className", "wide"),
    "/>",
  ];

  return (
    <Builder
      source={{
        imports: [`import { Dropdown } from "@yosefschwartz/ui/dropdown";`, `import { useState } from "react";`],
        above: `const options = [\n${options.map((option) => `  { value: ${JSON.stringify(option.value)}, label: ${JSON.stringify(option.label)} },\n`).join("")}];`,
        state: `const [value, setValue] = useState(${JSON.stringify(value)});`,
        jsx: jsx.filter(Boolean).join("\n"),
        css: wide ? WIDE : undefined,
      }}
      preview={
        <Dropdown
          label={named}
          options={options}
          value={value}
          onChange={(next) => setPicked(options.findIndex((option) => option.value === next))}
          placeholder={placeholder || undefined}
          search={search === "auto" ? undefined : search === "always"}
          disabled={disabled}
          className={wide ? "wide" : undefined}
        />
      }
    >
      <Text label="Label" value={label} onChange={setLabel} placeholder="Priority" />
      <Lines label="Options" value={lines} onChange={setLines} />
      <Text label="Placeholder" value={placeholder} onChange={setPlaceholder} placeholder="Choose" />
      <Pick label="Search" options={SEARCH} value={search} onChange={setSearch} />
      <Pick label="Width" options={WIDTHS} value={width} onChange={setWidth} />
      <Check label="Disabled" checked={disabled} onChange={setDisabled} />
    </Builder>
  );
}
