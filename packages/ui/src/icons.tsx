import type { ReactNode } from "react";

type IconProps = { children: ReactNode; filled?: boolean; faint?: boolean; shown?: boolean };

function Icon({ children, filled, faint, shown }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="ys-icon"
      data-faint={faint}
      data-shown={shown}
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export const SortIcon = ({ desc }: { desc: boolean }) => (
  <Icon>
    <path d={desc ? "M10 4v12m-4-4 4 4 4-4" : "M10 16V4M6 8l4-4 4 4"} />
  </Icon>
);

export const FunnelIcon = () => (
  <Icon filled>
    <path d="M3 4h14l-5.5 6.5V15l-3 2v-6.5z" />
  </Icon>
);

export const ChevronIcon = ({ shown }: { shown?: boolean }) => (
  <Icon faint={shown === undefined} shown={shown}>
    <path d="m6 8 4 4 4-4" />
  </Icon>
);

export const CheckIcon = () => (
  <Icon>
    <path d="m4.5 10.5 3.5 3.5 7.5-8" />
  </Icon>
);

export const SearchIcon = ({ shown }: { shown?: boolean }) => (
  <Icon shown={shown}>
    <path d="m13 13 4 4M14.5 8.75a5.75 5.75 0 1 1-11.5 0 5.75 5.75 0 0 1 11.5 0Z" />
  </Icon>
);
