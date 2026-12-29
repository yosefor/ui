"use client";

import { useEffect, useState, type RefObject } from "react";

/** Copies the text. `from` is where it's shown, which gets selected if copying isn't allowed. */
export function Copy({ text, what, from }: { text: string; what: string; from: RefObject<HTMLElement | null> }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Not allowed to: select it, so the keyboard can.
      if (from.current) getSelection()?.selectAllChildren(from.current);
    }
  };

  return (
    <>
      <button type="button" className="copy" onClick={copy} aria-label={`Copy ${what}`}>
        {copied ? "Copied" : "Copy"}
      </button>
      <span className="ys-sr-only" role="status">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}
