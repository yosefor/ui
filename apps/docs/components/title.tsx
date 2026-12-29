"use client";

import { useEffect, useState } from "react";

import { components, type ComponentId } from "./list";

/** A docs page's name, and a button that copies the page as Markdown. */
export function Title({ id }: { id: ComponentId }) {
  const [said, setSaid] = useState("");

  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(""), 1600);
    return () => clearTimeout(timer);
  }, [said]);

  const copy = async () => {
    try {
      // Handed over before it has loaded: Safari only allows a copy right at the click.
      const text = fetch(`/${id}.md`).then(async (page) => {
        if (!page.ok) throw new Error(`${page.status}`);
        return new Blob([await page.text()], { type: "text/plain" });
      });
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": text })]);
      setSaid("Copied");
    } catch {
      setSaid("Couldn't copy");
    }
  };

  return (
    <div className="title">
      <h1>{components.find((component) => component.id === id)!.name}</h1>
      <button type="button" onClick={copy} title="Copy this page as Markdown">
        {said || "Copy MD"}
      </button>
      <span className="ys-sr-only" role="status">
        {said}
      </span>
    </div>
  );
}
