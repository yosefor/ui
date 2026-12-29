---
name: yosef-ui
description: How to use @yosefschwartz/ui, a package of React components - a table with sorting and filters in its column headers, a searchable dropdown, and a segmented control. Use when a project imports from or depends on @yosefschwartz/ui, when adding or fixing one of its tables, dropdowns or segmented controls, when changing its --ys-* colors, or when asked to install it.
---

# Yosef's UI

Read the reference for a component before using it. Each has every prop with its type and default, and what the component doesn't do.

| To | Use | Read |
| --- | --- | --- |
| Install it and load its styles | | [install.md](references/install.md) |
| Show rows that sort and filter in the browser | `DataTable` from `@yosefschwartz/ui/table` | [table.md](references/table.md) |
| Do that in a Next.js server component, with the view in the URL | `UrlTable` from `@yosefschwartz/ui/next` | [table.md](references/table.md) |
| Pick one option from a list | `Dropdown` from `@yosefschwartz/ui/dropdown` | [dropdown.md](references/dropdown.md) |
| Pick one of about five or fewer, all in view | `SegmentedControl` from `@yosefschwartz/ui/segmented-control` | [segmented-control.md](references/segmented-control.md) |
| Change the colors or corners | `--ys-*` variables | Theme, at the end of [table.md](references/table.md) |

The installed version may be older or newer than this skill. If something here isn't in its types, go by `node_modules/@yosefschwartz/ui/dist`.

## What goes wrong most

- **No styles.** `@yosefschwartz/ui/styles.css` has to be imported once, in the root layout or entry file.
- **Importing from `@yosefschwartz/ui`.** There's no such entry. Each component has its own.
- **A border around a dropdown and an icon.** The list lines up with the dropdown alone, so it looks out of place, and clicking the icon doesn't open it. Keep the icon outside the dropdown's border.
- **Styling the `ys-` classes inside a component.** They can change in any version. Use `className` for size and margins, and the `--ys-*` variables for the rest.
- **A date or a boolean in a table column with no `value`.** It counts as blank. Return text or a number from `value`.
- **`DataTable`, `Dropdown` or `SegmentedControl` straight in a server component.** They take functions, so the component around them needs `"use client"`.
