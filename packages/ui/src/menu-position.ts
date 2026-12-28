import { useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

const EDGE = 8;
const GAP = 4;

// Just under its button, moved in from any edge of the window it would cross,
// and above it when there's no room below. It follows the button as the
// page or the table scrolls.
export function useMenuPosition(
  anchor: RefObject<HTMLElement | null>,
  menu: RefObject<HTMLElement | null>,
  open: boolean,
  align: "start" | "end",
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
      setPosition((now) => (now.top === top && now.left === left ? now : { top, left }));
    };
    // Places it once it shows and has a size, and again as it grows or shrinks
    // while its list is searched.
    const resized = new ResizeObserver(place);
    if (menu.current) resized.observe(menu.current);
    // Capture: a scroll inside the table doesn't bubble to the window.
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    window.visualViewport?.addEventListener("resize", place);
    return () => {
      resized.disconnect();
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("resize", place);
    };
  }, [anchor, menu, open, align]);

  return position;
}
