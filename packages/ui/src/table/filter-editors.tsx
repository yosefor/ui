"use client";

import { useEffect, useRef, useState } from "react";

import { CheckIcon } from "../icons.js";
import type { Option } from "./query.js";

type EditorProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onDone: () => void;
};

const PAUSE = 300;

/** Passes on what's typed after a pause, or at once when flushed or closed. */
function useTyped(onChange: (value: string) => void) {
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  const waiting = useRef<{ value: string; timer: ReturnType<typeof setTimeout> } | null>(null);
  const [typed] = useState(() => {
    const cancel = () => {
      if (waiting.current) clearTimeout(waiting.current.timer);
      waiting.current = null;
    };
    const flush = () => {
      const value = waiting.current?.value;
      cancel();
      if (value !== undefined) latest.current(value);
    };
    const type = (value: string) => {
      cancel();
      waiting.current = { value, timer: setTimeout(flush, PAUSE) };
    };
    return { cancel, flush, type };
  });
  // Closing the menu mid-word keeps the word.
  useEffect(() => typed.flush, [typed]);
  return typed;
}

export function SearchFilter({ label, value, onChange, onDone, placeholder }: EditorProps & { placeholder: string }) {
  const [text, setText] = useState(value);
  const typed = useTyped(onChange);
  return (
    <div className="ys-menu-field">
      <input
        type="search"
        className="ys-input"
        aria-label={`Search ${label}`}
        placeholder={placeholder}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          typed.type(event.target.value.trim());
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") onDone();
        }}
      />
    </div>
  );
}

// Past this many options, a box on top finds one.
const FIND_FROM = 10;

export function OptionsFilter({ label, value, onChange, onDone, options }: EditorProps & { options: Option[] }) {
  const [find, setFind] = useState("");
  const needle = find.trim().toLowerCase();
  const found = options.filter((option) => option.label.toLowerCase().includes(needle));
  // "All" stays while finding.
  const shown = [{ value: "", label: "All" }, ...found];
  const pick = (next: string) => {
    onChange(next);
    onDone();
  };
  return (
    <>
      {options.length > FIND_FROM ? (
        <div className="ys-menu-field">
          <input
            type="search"
            className="ys-input"
            aria-label={`Find in ${label}`}
            placeholder="Search"
            value={find}
            onChange={(event) => setFind(event.target.value)}
            onKeyDown={(event) => {
              const only = found.length === 1 ? found[0] : undefined;
              if (event.key === "Enter" && needle && only) pick(only.value);
            }}
          />
        </div>
      ) : null}
      <div className="ys-menu-list" role="group" aria-label={label}>
        {shown.map((option) => (
          <button
            key={option.value}
            type="button"
            className="ys-menu-item"
            aria-pressed={value === option.value}
            onClick={() => pick(option.value)}
          >
            {option.label}
            {value === option.value ? <CheckIcon /> : null}
          </button>
        ))}
        {found.length === 0 ? <p className="ys-menu-hint">Nothing matches.</p> : null}
      </div>
    </>
  );
}

// From and To boxes, and shortcuts ticked one or several at once. The boxes are
// one more range on top of the shortcuts: "60..69,90..99,30..40".
export function RangeFilter({
  label,
  value,
  onChange,
  onDone,
  unit,
  presets,
}: EditorProps & { unit?: string; presets: Option[] }) {
  const parts = value.split(",").filter(Boolean);
  const own = parts.find((part) => !presets.some((preset) => preset.value === part)) ?? "";
  const [picked, setPicked] = useState(() => parts.filter((part) => part !== own));
  const [ends, setEnds] = useState(() => {
    const [from = "", to = ""] = own.split("..");
    return { from, to };
  });
  const typed = useTyped(onChange);

  const join = (ticks: string[], { from, to }: typeof ends) =>
    [...presets.map((preset) => preset.value).filter((v) => ticks.includes(v)), from || to ? `${from}..${to}` : ""]
      .filter(Boolean)
      .join(",");

  const box = (end: "from" | "to", title: string) => (
    <label className="ys-range-box">
      <span>{title}</span>
      <span className="ys-range-input">
        <input
          type="number"
          step="any"
          inputMode="decimal"
          className="ys-input"
          aria-label={`${label} ${end}`}
          data-unit={unit ? true : undefined}
          value={ends[end]}
          onChange={(event) => {
            const next = { ...ends, [end]: event.target.value };
            setEnds(next);
            typed.type(join(picked, next));
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") onDone();
          }}
        />
        {unit ? <span aria-hidden="true">{unit}</span> : null}
      </span>
    </label>
  );

  return (
    <div className="ys-menu-field">
      <div className="ys-range">
        {box("from", "From")}
        {box("to", "To")}
      </div>
      {presets.length > 0 ? (
        <div className="ys-chips" role="group" aria-label={`${label}, pick one or more`}>
          {presets.map((preset) => {
            const on = picked.includes(preset.value);
            return (
              <button
                key={preset.value}
                type="button"
                className="ys-chip"
                aria-pressed={on}
                onClick={() => {
                  const next = on ? picked.filter((v) => v !== preset.value) : [...picked, preset.value];
                  setPicked(next);
                  typed.cancel();
                  onChange(join(next, ends));
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
