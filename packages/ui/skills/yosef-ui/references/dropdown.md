# Dropdown

A thin control that picks one option. With more than ten options, it becomes a search box as it opens.

```tsx
"use client";

import { Dropdown } from "@yosefschwartz/ui/dropdown";
import { useState } from "react";

const countries = [
  { value: "PT", label: "Portugal" },
  { value: "ES", label: "Spain" },
];

export function Country() {
  const [country, setCountry] = useState("PT");
  return <Dropdown label="Country" options={countries} value={country} onChange={setCountry} />;
}
```

It's as wide as its longest option, so picking one never moves what's beside it. In a search, names that start with what's typed come first, and accents don't matter.

## Good to know

- The list lines up with the dropdown itself. Don't put a border around it together with an icon or a label: the list lines up with the part inside, and clicking the rest doesn't open it. Put them beside it, outside its border.
- The list is at least as wide as the control, and grows to fit its longest option. For a control that fills its place, give it a class with `width: 100%`.
- `className` goes on the outer element, so use it for size and margins. The border and colors come from the theme variables, which the same class can set for one dropdown.
- Right to left works by itself. `start` is the right edge under `dir="rtl"`.
- It needs a client component, since `onChange` is a function. The value is always yours to keep.
- It picks one option. There's no multiple choice, and no prop for an icon or a required field.
- "Nothing matches." is always in English. Only the label, placeholder and options are yours.

## Props

- `label`: `string` (required). What it picks, for screen readers. It isn't shown.
- `options`: `{ value: string; label: string }[]` (required). What it can pick, in the order shown. Each value once.
- `value`: `string` (required). The picked option's value.
- `onChange`: `(value: string) => void` (required). Called with the new value when another option is picked.
- `placeholder`: `string` (default "Choose"). Shown while the value matches no option.
- `search`: `boolean` (default: more than ten options). Whether it opens as a search box.
- `align`: `"start" | "end"` (default "start"). Which edge of the control the list lines up with, when the list is wider.
- `disabled`: `boolean` (default false). Can't be opened, and leaves its value out of a form.
- `name`: `string`. Submits the value in a form under this name.
- `id`: `string`. The control's id, for a <label htmlFor>.
- `className`: `string`. Added to the outer element.
