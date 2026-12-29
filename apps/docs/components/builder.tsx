"use client";

import { Dropdown } from "@yosefschwartz/ui/dropdown";
import { SegmentedControl } from "@yosefschwartz/ui/segmented-control";
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { Copy } from "./copy";
import { accentColor, accents, CORNERS, corners, type Accent, type Corner } from "./looks";

/** The parts of the file it shows. Builder adds what's the same for every component. */
export type Source = {
  imports: string[];
  /** What goes above the component. */
  above: string;
  /** The component's own props. */
  args?: string;
  /** Its first lines, before it returns. */
  state?: string;
  jsx: string;
  /** Rules for a class it uses. */
  css?: string;
};

/** The real component, what can be changed about it, and the code for what's shown. */
export function Builder({
  source,
  preview,
  stacked = false,
  children,
}: {
  source: Source;
  preview: ReactNode;
  /** Puts the controls under the preview, for a wide component. */
  stacked?: boolean;
  /** The component's own controls. */
  children: ReactNode;
}) {
  const [accent, setAccent] = useState("Blue");
  const [corner, setCorner] = useState("Round");
  const [rtl, setRtl] = useState(false);

  // Only what differs from the package's own.
  const theme: Record<string, string> = {
    ...(accent === "Blue" ? {} : { "--ys-accent": accentColor(accent as Accent) }),
    ...(corner === "Round" ? {} : { "--ys-radius": CORNERS[corner as Corner] }),
  };
  const variables = Object.entries(theme).map(([name, value]) => `  ${name}: ${value};`);
  const css = [variables.length ? `:root {\n${variables.join("\n")}\n}` : "", source.css ?? ""].filter(Boolean).join("\n\n");

  return (
    <div className="builder" id="builder" data-stacked={stacked}>
      <div className="builder-stage" style={theme as CSSProperties} dir={rtl ? "rtl" : undefined}>
        {preview}
      </div>
      <div className="builder-controls">
        {children}
        <Field label="Accent">
          {(id) => <Dropdown id={id} label="Accent" options={accents} value={accent} onChange={setAccent} />}
        </Field>
        <Pick label="Corners" options={corners} value={corner} onChange={setCorner} />
        <Check label="Right to left" checked={rtl} onChange={setRtl} />
      </div>
      <Code name="Example.tsx" what="the component's code" text={file(source, rtl)} />
      {css ? <Code name="Your CSS" what="the CSS" text={css} /> : null}
    </div>
  );
}

function file({ imports, above, args = "", state, jsx }: Source, rtl: boolean) {
  const shown = rtl ? `<div dir="rtl">\n${indent(jsx, 2)}\n</div>` : jsx;
  return `"use client";

${imports.join("\n")}
import "@yosefschwartz/ui/styles.css";

${above}

export function Example(${args}) {
${state ? `${indent(state, 2)}\n\n` : ""}  return (
${indent(shown, 4)}
  );
}`;
}

const indent = (text: string, by: number) => text.replace(/^(?=.)/gm, " ".repeat(by));

/** A prop written in JSX. On its own line, since there are always a few. */
export const attribute = (name: string, value: string) =>
  // In quotes, JSX reads &amp; as &, and has no way to write a quote.
  /["&]/.test(value) ? `  ${name}={${JSON.stringify(value)}}` : `  ${name}="${value}"`;

/** One option for each line. The component needs every value once. */
export const optionsOf = (lines: string) =>
  [...new Set(lines.split("\n").map((line) => line.trim()).filter(Boolean))].map((name) => ({ value: name, label: name }));

function Code({ name, what, text }: { name: string; what: string; text: string }) {
  const shown = useRef<HTMLPreElement>(null);
  return (
    <div className="builder-code">
      <div>
        <span>{name}</span>
        <Copy text={text} what={what} from={shown} />
      </div>
      <pre ref={shown} tabIndex={0} aria-label={name}>
        {text}
      </pre>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="builder-field">
      <label htmlFor={id}>{label}</label>
      {children(id)}
    </div>
  );
}

export function Text({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <Field label={label}>
      {(id) => (
        <input
          id={id}
          className="builder-text"
          type="text"
          dir="auto"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

export function Lines({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <Field label={label}>
      {(id) => (
        <textarea
          id={id}
          dir="auto"
          rows={5}
          spellCheck={false}
          placeholder="One on each line"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

export function Pick({
  label,
  ...control
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="builder-field">
      <span aria-hidden="true">{label}</span>
      <SegmentedControl label={label} {...control} />
    </div>
  );
}

export function Check({
  label,
  name,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  /** For screen readers, when the label alone doesn't say of what. */
  name?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="builder-check">
      <input
        type="checkbox"
        aria-label={name}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

export const WIDTHS = [
  { value: "fits", label: "Fits" },
  { value: "fills", label: "Fills" },
];
export const WIDE = ".wide {\n  width: 100%;\n}";
