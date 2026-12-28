"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { CheckIcon, ChevronIcon, SearchIcon } from "../icons.js";
import { useMenuPosition } from "../menu-position.js";
import { findOptions, fold, type DropdownOption } from "./find.js";

export type DropdownProps = {
  /** What it picks, for screen readers. */
  label: string;
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  /** Shown while the value matches no option. */
  placeholder?: string;
  /** Opens as a search. By default, when there are more than ten options. */
  search?: boolean;
  /** The edge the list lines up with. */
  align?: "start" | "end";
  disabled?: boolean;
  /** Submits the value in a form under this name. */
  name?: string;
  /** For a <label htmlFor>. */
  id?: string;
  className?: string;
};

// Past this many options, it opens as a search.
const SEARCH_FROM = 10;
// Letters typed closer together than this spell one word.
const PAUSE = 600;

/**
 * A thin dropdown. With a long list, the control itself becomes the search box
 * as it opens, so searching takes no room of its own.
 */
export function Dropdown({
  label,
  options,
  value,
  onChange,
  placeholder = "Choose",
  search = options.length > SEARCH_FROM,
  align = "start",
  disabled,
  name,
  id,
  className,
}: DropdownProps) {
  const listId = useId();
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLInputElement & HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const spelled = useRef({ text: "", at: 0 });

  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  // The pointer never scrolls the list, or rows would move under it.
  const [active, setActive] = useState<{ index: number; scroll: "center" | "nearest" | null }>({ index: 0, scroll: null });

  const searching = open && text.trim() !== "";
  const shown = useMemo(() => findOptions(options, text), [options, text]);
  const picked = options.find((option) => option.value === value);
  const current = shown[active.index]?.option;
  const optionId = (index: number) => `${listId}-${index}`;

  // What finishes the word being typed, when the row Enter would pick starts with it.
  const rest =
    searching && current && fold(current.label).startsWith(fold(text)) ? current.label.slice(text.length) : "";

  // The longest few by letters: near enough to the widest, without drawing them all.
  const widest = useMemo(
    () => [placeholder, ...options.map((option) => option.label)].sort((a, b) => b.length - a.length).slice(0, 4),
    [options, placeholder],
  );

  const show = (typed = "", index?: number) => {
    const at = index ?? options.findIndex((option) => option.value === value);
    setText(typed);
    setActive({ index: typed ? 0 : Math.max(0, at), scroll: "center" });
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setText("");
  };
  const pick = (option: DropdownOption) => {
    if (option.value !== value) onChange(option.value);
    close();
  };

  useLayoutEffect(() => {
    const popup = menu.current;
    if (!open || !popup || !root.current) return;
    // Keeps the width it opens at while a search shortens the list.
    popup.style.width = "";
    popup.style.minWidth = `${root.current.offsetWidth}px`;
    popup.showPopover();
    popup.style.width = `${Math.ceil(popup.getBoundingClientRect().width)}px`;
    return () => popup.hidePopover();
  }, [open]);

  const position = useMenuPosition(root, menu, open, align);

  useLayoutEffect(() => {
    const view = list.current;
    const row = view?.children[active.index];
    if (!open || !view || !active.scroll || !(row instanceof HTMLElement)) return;
    const { offsetTop: top, offsetHeight: height } = row;
    // By whole rows, so the list never opens with its top one cut.
    if (active.scroll === "center") view.scrollTop = Math.round((top - (view.clientHeight - height) / 2) / height) * height;
    else if (active.index === 0) view.scrollTop = 0;
    else if (top < view.scrollTop) view.scrollTop = top;
    else if (top + height > view.scrollTop + view.clientHeight) view.scrollTop = top + height - view.clientHeight;
  }, [open, active]);

  // Closed, the name stays selected, so the next letter typed replaces it.
  useLayoutEffect(() => {
    if (search && !open && document.activeElement === box.current) box.current?.select();
  }, [search, open, value]);

  // Not every phone takes focus away on a tap outside.
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) close();
    };
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [open]);

  // In a list too short to search, letters go to the option they spell.
  const spell = (letter: string) => {
    const now = Date.now();
    const word = (now - spelled.current.at < PAUSE ? spelled.current.text : "") + fold(letter);
    spelled.current = { text: word, at: now };
    const from = open ? active.index : Math.max(0, picked ? options.indexOf(picked) : 0);
    // One letter again and again steps through what starts with it.
    const same = Array.from(word).every((char) => char === word[0]);
    const needle = same ? word[0]! : word;
    const order = options.map((_, i) => (from + i + (same ? 1 : 0)) % options.length);
    const index = order.find((i) => fold(options[i]!.label).startsWith(needle));
    if (!open) show("", index);
    else if (index !== undefined) setActive({ index, scroll: "nearest" });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    const { key } = event;
    const last = shown.length - 1;
    const go = (index: number) => setActive({ index: Math.max(0, Math.min(last, index)), scroll: "nearest" });
    const plain = !event.ctrlKey && !event.metaKey && !event.altKey;

    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) show();
      else if (!search && plain && key.length === 1) spell(key);
      else return;
    } else if (key === "ArrowDown") go(active.index + 1);
    else if (key === "ArrowUp") go(active.index - 1);
    else if (key === "PageDown") go(active.index + 8);
    else if (key === "PageUp") go(active.index - 8);
    else if (key === "Home" && !search) go(0);
    else if (key === "End" && !search) go(last);
    else if (key === "Escape") {
      // Only the list: not a dialog it's in.
      event.stopPropagation();
      close();
    } else if (key === "Enter" || (key === " " && !search)) {
      if (current) pick(current);
    } else if (key === "Tab") {
      // Takes the name it's finishing, and lets focus move on.
      if (rest && current) pick(current);
      return;
    } else if (!search && plain && key.length === 1) spell(key);
    else return;
    event.preventDefault();
  };

  const shared = {
    ref: box,
    id,
    disabled,
    className: "ys-dropdown-box",
    role: "combobox",
    "aria-label": label,
    "aria-haspopup": "listbox",
    "aria-expanded": open,
    "aria-controls": open ? listId : undefined,
    "aria-activedescendant": open && current ? optionId(active.index) : undefined,
    onKeyDown,
    onBlur: close,
  } as const;

  return (
    <div ref={root} className={className ? `ys-dropdown ${className}` : "ys-dropdown"} data-search={search}>
      <span className="ys-dropdown-size" aria-hidden="true">
        {widest.map((name, i) => (
          <span key={i}>{name}</span>
        ))}
      </span>

      {search ? (
        <input
          {...shared}
          type="text"
          aria-autocomplete="list"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
          placeholder={picked?.label ?? placeholder}
          value={open ? text : (picked?.label ?? "")}
          onFocus={(event) => event.currentTarget.select()}
          onClick={() => {
            if (!open) show();
          }}
          onChange={(event) => {
            const typed = event.target.value.trimStart();
            if (!open || !typed) show(typed);
            else {
              setText(typed);
              setActive({ index: 0, scroll: "nearest" });
            }
          }}
        />
      ) : (
        <button
          {...shared}
          type="button"
          data-empty={!picked}
          onClick={(event) => {
            // Safari doesn't focus a button that's clicked.
            event.currentTarget.focus();
            if (open) close();
            else show();
          }}
          // Firefox clicks on Space's way up, which would undo its way down.
          onKeyUp={(event) => {
            if (event.key === " ") event.preventDefault();
          }}
        >
          {picked?.label ?? placeholder}
        </button>
      )}

      {rest ? (
        <span className="ys-dropdown-rest" aria-hidden="true">
          <span>{text}</span>
          {rest}
        </span>
      ) : null}

      <span className="ys-dropdown-mark">
        <ChevronIcon shown={!(search && open)} />
        {search ? <SearchIcon shown={open} /> : null}
      </span>

      {/* Drawn above everything, so nothing around it can cut it off. Focus
          stays on the control, and leaving that closes this. */}
      <div
        ref={menu}
        popover="manual"
        className="ys-dropdown-menu"
        style={position}
        onMouseDown={(event) => event.preventDefault()}
      >
        {open ? (
          <>
            <div ref={list} id={listId} role="listbox" aria-label={label} className="ys-dropdown-list" hidden={!shown.length}>
              {shown.map(({ option, at }, index) => (
                <div
                  key={option.value}
                  id={optionId(index)}
                  role="option"
                  aria-selected={option.value === value}
                  className="ys-dropdown-option"
                  data-active={index === active.index}
                  data-found={searching}
                  onPointerMove={() => {
                    if (index !== active.index) setActive({ index, scroll: null });
                  }}
                  onClick={() => pick(option)}
                >
                  <span>{searching ? <Marked label={option.label} at={at} length={text.trim().length} /> : option.label}</span>
                  {option.value === value ? <CheckIcon /> : null}
                </div>
              ))}
            </div>
            {shown.length === 0 ? <p className="ys-dropdown-none">Nothing matches.</p> : null}
          </>
        ) : null}
      </div>

      {search ? (
        <span className="ys-sr-only" role="status">
          {searching ? `${shown.length} found` : ""}
        </span>
      ) : null}
      {name ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null}
    </div>
  );
}

const Marked = ({ label, at, length }: { label: string; at: number; length: number }) => (
  <>
    {label.slice(0, at)}
    <mark>{label.slice(at, at + length)}</mark>
    {label.slice(at + length)}
  </>
);
