export type DropdownOption = { value: string; label: string };

/** An option, and where in its label the text was found. */
export type Found = { option: DropdownOption; at: number };

/** Lowercase and without accents, at the same length, so positions still line up. */
export function fold(text: string): string {
  return Array.from(text, (char) => {
    const plain = char.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    return plain.length === char.length ? plain : char;
  }).join("");
}

/**
 * The options whose label contains the text. Labels that start with it come
 * first, then those with a word that does, then the rest, each in its own order.
 */
export function findOptions(options: DropdownOption[], text: string): Found[] {
  const needle = fold(text.trim());
  if (!needle) return options.map((option) => ({ option, at: 0 }));
  const ranks: [Found[], Found[], Found[]] = [[], [], []];
  for (const option of options) {
    const label = fold(option.label);
    const first = label.indexOf(needle);
    if (first < 0) continue;
    let at = first;
    while (at > 0 && /[\p{L}\p{N}]/u.test(label[at - 1]!)) at = label.indexOf(needle, at + 1);
    if (first === 0) ranks[0].push({ option, at: 0 });
    else if (at > 0) ranks[1].push({ option, at });
    else ranks[2].push({ option, at: first });
  }
  return ranks.flat();
}
