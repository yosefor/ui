"use client";

import { SegmentedControl } from "@yosefschwartz/ui/segmented-control";
import { useState } from "react";

import { attribute, Builder, Check, Lines, optionsOf, Pick, Text, WIDE, WIDTHS } from "./builder";
import { Icon } from "./segments";

// Stand-ins, given out in turn. The package has no icons of its own.
const PATHS = [
  "M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z",
  "M13 2 4 14h7l-1 8 9-12h-7z",
  "M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z",
  "M4 5h16v14H4zM4 10h16",
  "M5 21V4h13l-3 4 3 4H5",
];
const ICON = `// Put your own icons in place of these.
const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

`;

export function SegmentedControlBuilder() {
  const [label, setLabel] = useState("Plan");
  const [lines, setLines] = useState("Free\nPro\nTeam");
  const [icons, setIcons] = useState(false);
  const [width, setWidth] = useState("fits");
  const [disabled, setDisabled] = useState(false);
  // Its place in the list, so it stays picked while its name is edited.
  const [picked, setPicked] = useState(0);

  const options = optionsOf(lines).map((option, i) => ({ ...option, path: PATHS[i % PATHS.length]! }));
  const value = (options[picked] ?? options[0])?.value ?? "";
  const named = label.trim() || "Plan";
  const wide = width === "fills";

  const jsx = [
    "<SegmentedControl",
    attribute("label", named),
    "  options={options}",
    "  value={value}",
    "  onChange={setValue}",
    disabled && "  disabled",
    wide && attribute("className", "wide"),
    "/>",
  ];
  const list = options.map(
    ({ value, label, path }) =>
      `  { value: ${JSON.stringify(value)}, label: ${JSON.stringify(label)}${icons ? `, icon: <Icon d="${path}" />` : ""} },\n`,
  );

  return (
    <Builder
      source={{
        imports: [
          `import { SegmentedControl } from "@yosefschwartz/ui/segmented-control";`,
          `import { useState } from "react";`,
        ],
        above: `${icons ? ICON : ""}const options = [\n${list.join("")}];`,
        state: `const [value, setValue] = useState(${JSON.stringify(value)});`,
        jsx: jsx.filter(Boolean).join("\n"),
        css: wide ? WIDE : undefined,
      }}
      preview={
        <SegmentedControl
          label={named}
          options={options.map(({ value, label, path }) => ({ value, label, icon: icons ? <Icon d={path} /> : undefined }))}
          value={value}
          onChange={(next) => setPicked(options.findIndex((option) => option.value === next))}
          disabled={disabled}
          className={wide ? "wide" : undefined}
        />
      }
    >
      <Text label="Label" value={label} onChange={setLabel} placeholder="Plan" />
      <Lines label="Options" value={lines} onChange={setLines} />
      <Pick label="Width" options={WIDTHS} value={width} onChange={setWidth} />
      <div className="builder-checks">
        <Check label="Icons" checked={icons} onChange={setIcons} />
        <Check label="Disabled" checked={disabled} onChange={setDisabled} />
      </div>
    </Builder>
  );
}
