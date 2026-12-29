import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import Link from "next/link";

import { Widgets } from "@/components/widgets";

import "@yosefschwartz/ui/styles.css";
import "./site.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://ui.yosefschwartz.com"),
  title: { default: "Yosef's UI", template: "%s · Yosef's UI" },
  description: "React components: a table that sorts and filters from its column names, a searchable dropdown, and a segmented control.",
  alternates: { types: { "text/markdown": "/llms.txt" } },
};

// Before the page is drawn, so a dark page never flashes light.
const theme = `const t = localStorage.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); document.documentElement.dataset.theme = t;`;
const toggle = `document.getElementById("theme").onclick = () => { const e = document.documentElement; localStorage.theme = e.dataset.theme = e.dataset.theme === "dark" ? "light" : "dark"; };`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
        <header className="site-header">
          <Link href="/">Yosef&apos;s UI</Link>
          <nav>
            <Link href="/#install">Install</Link>
            <Widgets />
            <a href="https://github.com/yosefor/ui">GitHub</a>
            <button id="theme" type="button">
              Light / dark
            </button>
          </nav>
        </header>
        <main>{children}</main>
        <script dangerouslySetInnerHTML={{ __html: toggle }} />
      </body>
    </html>
  );
}
