import type { SegmentedControlProps } from "@yosefschwartz/ui/segmented-control";
import type { Metadata } from "next";
import Link from "next/link";

import { Props, type Prop } from "@/components/props";
import { Segments } from "@/components/segments";
import { SegmentedControlBuilder } from "@/components/segmented-control-builder";
import { Title } from "@/components/title";

export const metadata: Metadata = {
  title: "Segmented control",
  alternates: { types: { "text/markdown": "/segmented-control.md" } },
};

// Keyed by the real props, so a new one can't be left out.
const PROPS: Record<keyof SegmentedControlProps, Prop> = {
  label: ["string", "required", "What it picks, for screen readers. It isn't shown."],
  options: [
    "{ value: string; label: string; icon?: ReactNode }[]",
    "required",
    "What it can pick, in the order shown. Each value once.",
  ],
  value: ["string", "required", "The picked option's value. If it matches none, nothing is highlighted."],
  onChange: ["(value: string) => void", "required", "Called with the new value when another option is picked."],
  disabled: ["boolean", "default false", "Can't be changed, and leaves its value out of a form."],
  name: ["string", "", "Submits the value in a form under this name."],
  className: ["string", "", "Added to the outer element."],
};

const START = `import { SegmentedControl } from "@yosefschwartz/ui/segmented-control";
import "@yosefschwartz/ui/styles.css";

const [view, setView] = useState("customers");

<SegmentedControl
  label="View"
  options={[{ value: "customers", label: "Customers", icon: <UsersIcon /> }, …]}
  value={view}
  onChange={setView}
/>`;

export default function SegmentedControlPage() {
  return (
    <>
      <Title id="segmented-control" />
      <p className="text">
        A few options side by side, with a highlight that slides to the picked one. It suits up to about five short
        names. Past that, use the <Link href="/dropdown">dropdown</Link>.
      </p>
      <Segments />

      <h2>Build your own</h2>
      <p className="text">
        Change anything here to see how it looks, then copy the code. The one you pick in the preview is the one it starts with.
      </p>
      <SegmentedControlBuilder />

      <h2>Start with options and a value</h2>
      <p className="text">
        An icon is optional. Any SVG works: it&apos;s sized to the text and takes its color.
      </p>
      <pre tabIndex={0}>{START}</pre>

      <h2>Good to know</h2>
      <ul className="notes">
        <li>
          <b>Keep it mounted while the value changes.</b> The highlight slides from where it was, so a control
          that&apos;s drawn again with each page appears in place. In Next.js, put it in the layout.
        </li>
        <li>
          <b>It&apos;s a group of radio buttons.</b> Tab goes to the picked one, and the arrow keys pick as they move.
        </li>
        <li>
          <b>Each option is as wide as its name.</b> To fill its place, give it a class with <code>width: 100%</code>{" "}
          and the options share the room.
        </li>
        <li>
          <b>On a screen too narrow for all of it,</b> it scrolls sideways and keeps the picked one in view.
        </li>
        <li>
          <b>Right to left works by itself,</b> under <code>dir=&quot;rtl&quot;</code>.
        </li>
        <li>
          <b>For people who ask for less motion,</b> the highlight moves without sliding.
        </li>
        <li>
          <b>It needs a client component,</b> since <code>onChange</code> is a function. The value is always yours to
          keep.
        </li>
      </ul>

      <h2>Props</h2>
      <Props rows={PROPS} />
    </>
  );
}
