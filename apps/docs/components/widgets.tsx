"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { components } from "./list";

/** The header's list of components. They're links, so they open in a new tab too. */
export function Widgets() {
  const path = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={root} className="widgets">
      <button ref={button} type="button" aria-expanded={open} aria-controls="widgets" onClick={() => setOpen(!open)}>
        Widgets
        <svg aria-hidden="true" viewBox="0 0 20 20" className="ys-icon">
          <path d="m6 8 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id="widgets" className="ys-menu" hidden={!open}>
        {components.map(({ id, name }) => (
          <Link
            href={`/${id}`}
            key={id}
            className="ys-menu-item"
            aria-current={path === `/${id}` ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {name}
          </Link>
        ))}
      </div>
    </div>
  );
}
