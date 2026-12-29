// On a light page, then on a dark one. The first of each is the package's own.
export const ACCENTS = {
  Blue: ["#2967aa", "#7db4ee"],
  Violet: ["#6d3fc8", "#b9a0ff"],
  Green: ["#1c7549", "#74d3a0"],
  Raspberry: ["#b3285a", "#f595b6"],
  Orange: ["#a84a0c", "#f5a66b"],
} as const;
export const CORNERS = { Round: "0.75rem", Slight: "0.375rem", Square: "0rem" } as const;

export type Accent = keyof typeof ACCENTS;
export type Corner = keyof typeof CORNERS;

const names = (from: object) => Object.keys(from).map((name) => ({ value: name, label: name }));
export const accents = names(ACCENTS);
export const corners = names(CORNERS);

export const accentColor = (accent: Accent) => `light-dark(${ACCENTS[accent].join(", ")})`;
