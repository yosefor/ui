import type { DropdownProps } from "@yosefschwartz/ui/dropdown";
import type { Metadata } from "next";
import Link from "next/link";

import { DropdownBuilder } from "@/components/dropdown-builder";
import { Dropdowns } from "@/components/dropdowns";
import { Props, type Prop } from "@/components/props";
import { Title } from "@/components/title";

export const metadata: Metadata = {
  title: "Dropdown",
  alternates: { types: { "text/markdown": "/dropdown.md" } },
};

// Keyed by the real props, so a new one can't be left out.
const PROPS: Record<keyof DropdownProps, Prop> = {
  label: ["string", "required", "What it picks, for screen readers. It isn't shown."],
  options: ["{ value: string; label: string }[]", "required", "What it can pick, in the order shown. Each value once."],
  value: ["string", "required", "The picked option's value."],
  onChange: ["(value: string) => void", "required", "Called with the new value when another option is picked."],
  placeholder: ["string", 'default "Choose"', "Shown while the value matches no option."],
  search: ["boolean", "default: more than ten options", "Whether it opens as a search box."],
  align: ['"start" | "end"', 'default "start"', "Which edge of the control the list lines up with, when the list is wider."],
  disabled: ["boolean", "default false", "Can't be opened, and leaves its value out of a form."],
  name: ["string", "", "Submits the value in a form under this name."],
  id: ["string", "", "The control's id, for a <label htmlFor>."],
  className: ["string", "", "Added to the outer element."],
};

const START = `import { Dropdown } from "@yosefschwartz/ui/dropdown";
import "@yosefschwartz/ui/styles.css";

const [country, setCountry] = useState("PT");

<Dropdown
  label="Country"
  options={[{ value: "PT", label: "Portugal" }, …]}
  value={country}
  onChange={setCountry}
/>`;

export default function DropdownPage() {
  return (
    <>
      <Title id="dropdown" />
      <p className="text">
        A thin control that picks one option. With more than ten options, it becomes a search box as it opens: click and
        start typing.
      </p>
      <Dropdowns />

      <h2>Build your own</h2>
      <p className="text">
        Change anything here to see how it looks, then copy the code. The one you pick in the preview is the one it starts with.
      </p>
      <DropdownBuilder />

      <h2>Start with options and a value</h2>
      <p className="text">It&apos;s as wide as its longest option, so picking one never moves what&apos;s beside it.</p>
      <pre tabIndex={0}>{START}</pre>

      <h2>Search</h2>
      <p className="text">
        Names that start with what you type come first, and accents don&apos;t matter: &ldquo;sao&rdquo; finds São Tomé.
        When the first match can finish the word, the rest of it shows in gray. Enter or Tab takes it.
      </p>

      <h2>Good to know</h2>
      <ul className="notes">
        <li>
          <b>The list lines up with the dropdown itself.</b> Don&apos;t put a border around it together with an icon or
          a label: the list lines up with the part inside, and clicking the rest doesn&apos;t open it. Put them beside
          it, outside its border.
        </li>
        <li>
          <b>The list is at least as wide as the control,</b> and grows to fit its longest option. For a control that
          fills its place, give it a class with <code>width: 100%</code>.
        </li>
        <li>
          <b>className goes on the outer element,</b> so use it for size and margins. The border and colors come from
          the <Link href="/table#theme">theme variables</Link>, which the same class can set for one dropdown.
        </li>
        <li>
          <b>Right to left works by itself.</b> <code>start</code> is the right edge under{" "}
          <code>dir=&quot;rtl&quot;</code>.
        </li>
        <li>
          <b>It needs a client component,</b> since <code>onChange</code> is a function. The value is always yours to
          keep.
        </li>
        <li>
          <b>It picks one option.</b> There&apos;s no multiple choice, and no prop for an icon or a required field.
        </li>
        <li>
          <b>&ldquo;Nothing matches.&rdquo; is always in English.</b> Only the label, placeholder and options are yours.
        </li>
      </ul>

      <h2>Props</h2>
      <Props rows={PROPS} />
    </>
  );
}
