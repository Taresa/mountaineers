// "@First Last" in a chat message tags that person. Read from the text, so nothing extra is stored. No database.
export type Taggable = { id: number; name: string };

/** Splits a message so tags can be picked out. Longer names win, and a name must not run into more letters. */
export function splitTags<T extends Taggable>(body: string, people: T[]): (string | { text: string; person: T })[] {
  const names = [...people].sort((a, b) => b.name.length - a.name.length);
  const parts: (string | { text: string; person: T })[] = [];
  let from = 0;
  for (let at = body.indexOf("@"); at >= 0; at = body.indexOf("@", at + 1)) {
    // Not an email address: the "@" has to start a word.
    if (at < from || /[\p{L}\p{N}]/u.test(body[at - 1] ?? "")) continue;
    const person = names.find((p) => body.slice(at + 1, at + 1 + p.name.length).toLowerCase() === p.name.toLowerCase() && !/[\p{L}\p{N}]/u.test(body[at + 1 + p.name.length] ?? ""));
    if (!person) continue;
    if (at > from) parts.push(body.slice(from, at));
    from = at + 1 + person.name.length;
    parts.push({ text: body.slice(at, from), person });
  }
  if (from < body.length) parts.push(body.slice(from));
  return parts;
}

export const taggedIds = (body: string, people: Taggable[]) => [...new Set(splitTags(body, people).flatMap((p) => (typeof p === "string" ? [] : [p.person.id])))];

/** Names to offer while someone types after an "@" at the end of a message. */
export function suggestions(body: string, names: string[]): string[] {
  const typed = /(?:^|[^\p{L}\p{N}])@([^@]{0,40})$/u.exec(body)?.[1];
  if (typed === undefined) return [];
  return names.filter((n) => n.toLowerCase().startsWith(typed.toLowerCase())).slice(0, 6);
}

/** Swaps the half-typed tag for the chosen name. */
export const complete = (body: string, name: string) => `${body.slice(0, body.lastIndexOf("@"))}@${name} `;
