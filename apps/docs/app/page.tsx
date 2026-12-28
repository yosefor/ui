import Link from "next/link";

import { ProjectsTable } from "@/components/projects-table";

export default function Home() {
  return (
    <>
      <h1>Yosef&apos;s UI</h1>
      <p className="text">
        React components I use across my projects. This is <Link href="/table">Table</Link>: click a column&apos;s name
        to sort by it or filter on it.
      </p>
      <ProjectsTable />

      <h2 id="install">Install</h2>
      <pre tabIndex={0}>npm install @yosefschwartz/ui</pre>
      <p className="text">Then load the styles once, in your root layout or entry file:</p>
      <pre tabIndex={0}>{`import "@yosefschwartz/ui/styles.css";`}</pre>
      <p className="text">
        It needs React 19. The styles are plain CSS, so Tailwind isn&apos;t needed, but the two work together.
      </p>

      <h2 id="components">Components</h2>
      <div className="props">
        <table>
          <tbody>
            <tr>
              <td>
                <Link href="/table">Table</Link>
              </td>
              <td>
                <code>@yosefschwartz/ui/table</code>
                <span>Sorts and filters from its column names, in the browser.</span>
              </td>
            </tr>
            <tr>
              <td>
                <Link href="/table#url">UrlTable</Link>
              </td>
              <td>
                <code>@yosefschwartz/ui/next</code>
                <span>The same table for a Next.js server page, with the view in the URL.</span>
              </td>
            </tr>
            <tr>
              <td>
                <Link href="/dropdown">Dropdown</Link>
              </td>
              <td>
                <code>@yosefschwartz/ui/dropdown</code>
                <span>A thin control that picks one option, and searches a long list.</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text" style={{ marginTop: "2rem" }}>
        The code is on <a href="https://github.com/yosefor/ui">GitHub</a>, under the MIT license.
      </p>
    </>
  );
}
