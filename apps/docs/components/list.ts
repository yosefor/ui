// Every component in the package. The line under the home page's headline, its sections and the
// header's Widgets menu all come from here. A new one also needs a demo in app/page.tsx.
export const components = [
  {
    id: "table",
    name: "Table",
    noun: "a table",
    from: "@yosefschwartz/ui/table",
    what: "Click a column's name to sort by it or filter on it. There's no filter bar to make room for.",
  },
  {
    id: "dropdown",
    name: "Dropdown",
    noun: "a dropdown",
    from: "@yosefschwartz/ui/dropdown",
    what: "A thin control that picks one option. With a long list, the control itself becomes the search box.",
  },
  {
    id: "segmented-control",
    name: "Segmented control",
    noun: "a segmented control",
    from: "@yosefschwartz/ui/segmented-control",
    what: "A few options side by side. The highlight slides to the one you pick.",
  },
] as const;

export type ComponentId = (typeof components)[number]["id"];
