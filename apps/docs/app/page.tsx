import Link from "next/link";

import { HomeDropdowns } from "@/components/home-dropdowns";
import { Install } from "@/components/install";
import { components, type ComponentId } from "@/components/list";
import { ProjectsTable } from "@/components/projects-table";
import { Segments } from "@/components/segments";
import { Theme } from "@/components/theme";

const demos: Record<ComponentId, React.ReactNode> = {
  table: <ProjectsTable defaultSort={{ key: "updated", desc: true }} />,
  dropdown: <HomeDropdowns />,
  "segmented-control": <Segments />,
};

const list = new Intl.ListFormat("en").formatToParts(components.map(({ noun }) => noun));

// "A table and a dropdown", with each name going to its section.
function Everything() {
  let next = 0;
  return list.map(({ type, value }, i) => {
    if (type === "literal") return value;
    const { id, noun, name } = components[next++]!;
    const article = noun.slice(0, noun.length - name.length);
    return (
      <span key={id}>
        {i === 0 ? article.charAt(0).toUpperCase() + article.slice(1) : article}
        <a href={`#${id}`}>{name.toLowerCase()}</a>
      </span>
    );
  });
}

export default function Home() {
  return (
    <div className="home">
      <h1>Clean UI that&rsquo;s clear at&nbsp;a&nbsp;glance.</h1>
      <p className="lead">
        <Everything /> for React. More&nbsp;soon.
      </p>

      <div className="part">
        <div className="about">
          <p>The components I use across my projects, in one package. Everything on this page is live.</p>
          <p className="aside">Needs React 19. The styles are plain CSS, with or without Tailwind.</p>
        </div>
        <Install />
      </div>

      {components.map(({ id, name, from, what }) => (
        <section className="part" id={id} key={id}>
          <div className="about">
            <h2>{name}</h2>
            <p>{what}</p>
            {id === "table" ? (
              <p>
                In Next.js, <Link href="/table#url">UrlTable</Link> keeps the view in the URL.
              </p>
            ) : null}
            <code>{from}</code>
            <Link href={`/${id}`}>{name} docs</Link>
          </div>
          <div className="demo">{demos[id]}</div>
        </section>
      ))}

      <section className="part" id="theme">
        <div className="about">
          <h2>Your colors</h2>
          <p>Every component reads the same few CSS variables. Pick here and the whole page follows.</p>
          <Link href="/table#theme">All the variables</Link>
        </div>
        <div className="demo">
          <Theme />
        </div>
      </section>

      <p className="aside end">
        The code is on <a href="https://github.com/yosefor/ui">GitHub</a>, under the MIT license. For AI assistants,{" "}
        <a href="/llms.txt">llms.txt</a> has all of these docs in one Markdown file, and{" "}
        <code>npx skills add yosefor/ui</code> adds them as a skill.
      </p>
    </div>
  );
}
