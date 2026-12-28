import type { Metadata } from "next";

import { Dropdowns } from "@/components/dropdowns";
import { Props } from "@/components/props";

export const metadata: Metadata = { title: "Dropdown" };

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
      <h1>Dropdown</h1>
      <p className="text">
        A thin control that picks one option. With more than ten options, it becomes a search box as it opens: click and
        start typing.
      </p>
      <Dropdowns />

      <h2>Start with options and a value</h2>
      <p className="text">It&apos;s as wide as its longest option, so picking one never moves what&apos;s beside it.</p>
      <pre tabIndex={0}>{START}</pre>

      <h2>Search</h2>
      <p className="text">
        Names that start with what you type come first, and accents don&apos;t matter: &ldquo;sao&rdquo; finds São Tomé.
        When the first match can finish the word, the rest of it shows in gray. Enter or Tab takes it.
      </p>

      <h2>Props</h2>
      <Props
        rows={[
          ["label", "What it picks, for screen readers."],
          ["options", "A list of { value, label }."],
          ["value, onChange", "The picked option's value, and what to do with a new one."],
          ["placeholder", "Shown while the value matches no option. \"Choose\" unless you set it."],
          ["search", "true or false, to decide for yourself instead of by the number of options."],
          ["align", "\"end\" lines the list up with the control's far edge."],
          ["name", "Submits the value with a form."],
          ["id, disabled, className", "The usual. The id is for a <label htmlFor>."],
        ]}
      />
    </>
  );
}
