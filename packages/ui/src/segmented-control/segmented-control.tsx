"use client";

import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";

export type SegmentedOption = { value: string; label: string; icon?: ReactNode };

export type SegmentedControlProps = {
  /** What it picks, for screen readers. */
  label: string;
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  /** Submits the value in a form under this name. */
  name?: string;
  className?: string;
};

type Edges = { left: number; right: number };

const SLIDE = { duration: 220, easing: "cubic-bezier(0.3, 0.8, 0.3, 1)" };

/** A few options side by side, with a highlight that slides to the picked one. */
export function SegmentedControl({ label, options, value, onChange, disabled, name, className }: SegmentedControlProps) {
  const group = useId();
  const last = useRef<Edges | null>(null);

  // Runs after the highlight has read it. With nothing picked for a while, the
  // next one appears in place.
  useLayoutEffect(() => {
    last.current = null;
  });

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled}
      className={className ? `ys-segmented ${className}` : "ys-segmented"}
    >
      {options.map((option) => (
        <label key={option.value} className="ys-segmented-option" data-picked={option.value === value}>
          {option.value === value ? <Highlight last={last} /> : null}
          {/* Real radios, for the arrow keys. They belong to no form: the
              value goes in one only under the name it's given. */}
          <input
            type="radio"
            form=""
            name={group}
            value={option.value}
            checked={option.value === value}
            disabled={disabled}
            onChange={() => onChange(option.value)}
          />
          {option.icon}
          <span>{option.label}</span>
        </label>
      ))}
      {name ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null}
    </div>
  );
}

/**
 * Sits inside the picked option, so it always fits it. As it leaves one option it
 * notes where it was, even halfway through a slide, and the next starts there.
 */
function Highlight({ last }: { last: RefObject<Edges | null> }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const highlight = ref.current;
    // Not from a ref: the first time this runs, React hasn't set the track's yet.
    const view = highlight?.closest(".ys-segmented");
    if (!view || !highlight) return;

    // From the start of the track, so scrolling it or the page changes nothing.
    const edges = (): Edges => {
      const { left, right } = highlight.getBoundingClientRect();
      const start = view.getBoundingClientRect().left - view.scrollLeft;
      return { left: left - start, right: right - start };
    };

    const from = last.current;
    const to = edges();
    const slides = from !== null && !matchMedia("(prefers-reduced-motion: reduce)").matches;

    // On a screen too narrow for all of it, bring the picked one into view.
    const hidden = Math.max(0, to.right - view.scrollLeft - view.clientWidth) || Math.min(0, to.left - view.scrollLeft);
    if (hidden) view.scrollBy({ left: hidden, behavior: slides ? "smooth" : "instant" });

    const slide = slides
      ? highlight.animate(
          [{ left: `${from.left - to.left}px`, right: `${to.right - from.right}px` }, { left: "0px", right: "0px" }],
          SLIDE,
        )
      : null;

    return () => {
      last.current = edges();
      slide?.cancel();
    };
  }, [last]);

  return <span ref={ref} className="ys-segmented-highlight" />;
}
