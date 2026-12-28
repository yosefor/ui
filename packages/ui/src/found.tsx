import { fold } from "./dropdown/find.js";

/** What's left of the label once the text is typed, when it starts with it. */
export const restOf = (label: string | undefined, text: string) =>
  label && text.trim() && fold(label).startsWith(fold(text)) ? label.slice(text.length) : "";

/** Finishes the word being typed, in gray, over the input. */
export const Rest = ({ text, rest }: { text: string; rest: string }) =>
  rest ? (
    <span className="ys-rest" aria-hidden="true">
      <span>{text}</span>
      {rest}
    </span>
  ) : null;

/** A label with the letters that were found marked. */
export const Marked = ({ label, at, length }: { label: string; at: number; length: number }) => (
  <>
    {label.slice(0, at)}
    <mark className="ys-found">{label.slice(at, at + length)}</mark>
    {label.slice(at + length)}
  </>
);
