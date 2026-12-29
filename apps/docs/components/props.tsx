/** Its type, then "required", its default or "", then what it does. */
export type Prop = [type: string, note: string, text: string];

// The same lines are in the page's Markdown, in packages/ui/skills, and a test keeps the two alike.
export function Props({ rows }: { rows: Record<string, Prop> }) {
  return (
    <div className="props" data-props>
      <table>
        <tbody>
          {Object.entries(rows).map(([name, [type, note, text]]) => (
            <tr key={name}>
              <td>
                <code>{name}</code>
              </td>
              <td>
                <code>{type}</code>
                {note ? <small>{note}</small> : null}
                <span>{text}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
