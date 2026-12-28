// Ranking for page search. No database, so it can be tested on its own.
export type Found = { href: string; title: string; about: string; words: string };

const SKIP = new Set(["a", "an", "and", "the", "of", "to", "for", "in", "on", "how", "do", "i", "my"]);

/** Pages that contain every word typed, those with the words in their title first. */
export function matchPages(q: string, pages: Found[]): Found[] {
  const all = q.toLowerCase().split(/\s+/).filter(Boolean);
  const terms = all.filter((t) => !SKIP.has(t)).length ? all.filter((t) => !SKIP.has(t)) : all;
  if (!terms.length) return [];
  const has = (text: string, t: string) => text.toLowerCase().includes(t);
  return pages
    .filter((p) => terms.every((t) => has(`${p.title} ${p.about} ${p.words}`, t)))
    .map((p) => ({ p, score: terms.reduce((n, t) => n + (has(p.title, t) ? 3 : has(p.about, t) ? 1 : 0), 0) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}
