import { useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

const EDGE = 8;
const GAP = 4;

// Just under its button, moved in from any edge of the window it would cross,
// and above it when there's no room below. It follows the button wherever that
// goes: the page or the table scrolling, or something above it loading.
export function useMenuPosition(
  anchor: RefObject<HTMLElement | null>,
  menu: RefObject<HTMLElement | null>,
  open: boolean,
  align: "start" | "end",
  /** At least as wide as what opens it. */
  fill = false,
): CSSProperties {
  const [position, setPosition] = useState<CSSProperties>({});

  useLayoutEffect(() => {
    if (!open) return;
    let up = false;
    const place = () => {
      if (!anchor.current || !menu.current) return;
      const box = anchor.current.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = menu.current;
      const { clientWidth, clientHeight } = document.documentElement;
      const rtl = getComputedStyle(anchor.current).direction === "rtl";
      const wanted = (align === "end") !== rtl ? box.right - width : box.left;
      const left = Math.max(EDGE, Math.min(wanted, clientWidth - width - EDGE));
      const below = box.bottom + GAP;
      const above = box.top - GAP - height;
      // What a phone's keyboard leaves in view.
      const view = window.visualViewport;
      const bottom = view ? Math.min(clientHeight, view.offsetTop + view.height) : clientHeight;
      // Once above, it stays there, or a list being searched would jump sides
      // as it gets shorter.
      up = above >= EDGE && (up || below + height > bottom - EDGE);
      const top = up ? above : below;
      const minWidth = fill ? box.width : undefined;
      setPosition((now) =>
        now.top === top && now.left === left && now.minWidth === minWidth ? now : { top, left, minWidth },
      );
    };
    // Every frame while it's open: styles, fonts or content that load late can
    // move the button with no scroll or resize to hear about.
    let frame = 0;
    const follow = () => {
      place();
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [anchor, menu, open, align, fill]);

  return position;
}
