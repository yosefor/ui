"use client";

import { Dropdown } from "@yosefschwartz/ui/dropdown";
import { useRef, useState } from "react";

import { Copy } from "./copy";

const ADD = { npm: "npm install", pnpm: "pnpm add", yarn: "yarn add", bun: "bun add" };
// Its release on GitHub, until it's on npm.
const PACKAGE = "@yosefschwartz/ui@https://github.com/yosefor/ui/releases/download/v0.2.0/yosefschwartz-ui-0.2.0.tgz";
const managers = Object.keys(ADD).map((name) => ({ value: name, label: name }));

export function Install() {
  const [manager, setManager] = useState("npm");
  return (
    <div className="install" id="install">
      <Line code={`${ADD[manager as keyof typeof ADD]} ${PACKAGE}`} copies="the install command">
        <Dropdown label="Package manager" options={managers} value={manager} onChange={setManager} />
      </Line>
      <Line code={`import "@yosefschwartz/ui/styles.css";`} copies="the styles import">
        <span className="install-note">once, at the root</span>
      </Line>
    </div>
  );
}

function Line({ code, copies, children }: { code: string; copies: string; children: React.ReactNode }) {
  const text = useRef<HTMLElement>(null);

  return (
    <div className="install-line">
      <code ref={text} tabIndex={0}>
        {code}
      </code>
      {children}
      <Copy text={code} what={copies} from={text} />
    </div>
  );
}
