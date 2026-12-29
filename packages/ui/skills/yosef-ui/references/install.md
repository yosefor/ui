# Install

The package isn't on npm yet, so `npm install @yosefschwartz/ui` fails. Install it from its GitHub release:

```sh
npm install @yosefschwartz/ui@https://github.com/yosefor/ui/releases/download/v0.2.0/yosefschwartz-ui-0.2.0.tgz
```

Load the styles once, in the root layout or entry file:

```ts
import "@yosefschwartz/ui/styles.css";
```

- It needs React 19. `@yosefschwartz/ui/next` also needs Next.js 15 or later.
- The styles are plain CSS. Tailwind isn't needed, but its utilities win over the package's styles.
- The lists and menus are native popovers: Chrome 114, Safari 17, Firefox 125 or later.

| Import | What it has |
| --- | --- |
| `@yosefschwartz/ui/table` | `DataTable`, for the browser. `TableHeader` alone, for your own `<table>`, with its columns from `headerColumns`. Everything in `table/query`. |
| `@yosefschwartz/ui/next` | `UrlTable`: the same table for a Next.js server component, with the view in the URL. |
| `@yosefschwartz/ui/table/query` | Sorting, filtering and URL parsing, with no React: `parseTableQuery`, `writeTableQuery`, `applyTableQuery`, `parseRanges`, `inRanges`, `BLANK`. |
| `@yosefschwartz/ui/dropdown` | `Dropdown`. |
| `@yosefschwartz/ui/segmented-control` | `SegmentedControl`. |
| `@yosefschwartz/ui/styles.css` | The styles for all of them. |

There is no import from `@yosefschwartz/ui` itself.
