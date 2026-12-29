# Segmented control

A few options side by side, with a highlight that slides to the picked one. For up to about five short names; past that, use the dropdown.

```tsx
"use client";

import { SegmentedControl } from "@yosefschwartz/ui/segmented-control";
import { useState } from "react";

const views = [
  { value: "customers", label: "Customers", icon: <UsersIcon /> },
  { value: "products", label: "Products", icon: <BoxIcon /> },
  { value: "orders", label: "Orders", icon: <ClipboardIcon /> },
];

export function Views() {
  const [view, setView] = useState("customers");
  return <SegmentedControl label="View" options={views} value={view} onChange={setView} />;
}
```

`icon` is optional and takes any SVG, which is sized to the text and takes its color. The package has no icons of its own to import.

## Good to know

- Keep it mounted while the value changes. The highlight slides from where it was, so a control that's drawn again with each page appears in place. In Next.js, put it in the layout.
- It's a group of radio buttons. Tab goes to the picked one, and the arrow keys pick as they move.
- Each option is as wide as its name. To fill its place, give it a class with `width: 100%` and the options share the room.
- On a screen too narrow for all of it, it scrolls sideways and keeps the picked one in view.
- Right to left works by itself, under `dir="rtl"`.
- For people who ask for less motion, the highlight moves without sliding.
- It needs a client component, since `onChange` is a function. The value is always yours to keep.

## Props

- `label`: `string` (required). What it picks, for screen readers. It isn't shown.
- `options`: `{ value: string; label: string; icon?: ReactNode }[]` (required). What it can pick, in the order shown. Each value once.
- `value`: `string` (required). The picked option's value. If it matches none, nothing is highlighted.
- `onChange`: `(value: string) => void` (required). Called with the new value when another option is picked.
- `disabled`: `boolean` (default false). Can't be changed, and leaves its value out of a form.
- `name`: `string`. Submits the value in a form under this name.
- `className`: `string`. Added to the outer element.
