// Club pages and schools as people see them: the newest saved edit, or else the text shipped in src/content.
import { and, desc, eq, gt } from "drizzle-orm";
import { PAGES, type Page } from "@/content/pages";
import { SCHOOLS, type School } from "@/content/schools";
import { db, schema } from "@/db";
import type { EditableContent, EditableSection, EditKind, PageContent, SchoolContent } from "./editable";

const { pageVersions, members } = schema;
// This is a public demo where anyone can act as an officer, so edits stop showing after a day.
const fresh = () => gt(pageVersions.createdAt, Date.now() - 86_400_000);

async function latest(key: string): Promise<EditableContent | null> {
  const [row] = await db.select({ content: pageVersions.content }).from(pageVersions).where(and(eq(pageVersions.key, key), fresh())).orderBy(desc(pageVersions.id)).limit(1);
  return row?.content ?? null;
}

export async function history(key: string) {
  return db.select({ id: pageVersions.id, createdAt: pageVersions.createdAt, first: members.firstName, last: members.lastName, display: members.displayName }).from(pageVersions)
    .innerJoin(members, eq(members.id, pageVersions.authorId)).where(and(eq(pageVersions.key, key), fresh())).orderBy(desc(pageVersions.id)).limit(20);
}

const sections = (list: Page["sections"] = []): EditableSection[] =>
  list.map((s) => ({ heading: s.heading ?? "", text: s.text ?? [], list: s.list ?? [], links: s.links ?? [], ...(s.fields ? { fields: s.fields } : {}) }));

export async function getPage(slug: string): Promise<(PageContent & { membersOnly: boolean }) | null> {
  if (!Object.hasOwn(PAGES, slug)) return null;
  const p = PAGES[slug];
  const edit = (await latest(`page:${slug}`)) as PageContent | null;
  return { ...(edit ?? { title: p.title, intro: p.intro, sections: sections(p.sections) }), membersOnly: !!p.membersOnly };
}

const shipped = ({ name, about, tuition, size, minAge, needs }: School): SchoolContent => ({ name, about, tuition, size, minAge, needs, sections: [] });

export async function getSchool(slug: string): Promise<(SchoolContent & { slug: string; emoji: string }) | null> {
  const s = SCHOOLS.find((x) => x.slug === slug);
  if (!s) return null;
  return { ...(((await latest(`school:${slug}`)) as SchoolContent | null) ?? shipped(s)), slug: s.slug, emoji: s.emoji };
}

export const listSchools = async () => (await Promise.all(SCHOOLS.map((s) => getSchool(s.slug)))).filter((s) => s !== null);

/** The text shipped with the app, before any edit. */
export function original(kind: EditKind, slug: string): EditableContent | null {
  if (kind === "school") {
    const s = SCHOOLS.find((x) => x.slug === slug);
    return s ? shipped(s) : null;
  }
  if (!Object.hasOwn(PAGES, slug)) return null;
  const p = PAGES[slug];
  return { title: p.title, intro: p.intro, sections: sections(p.sections) };
}

export async function editable(kind: EditKind, slug: string): Promise<EditableContent | null> {
  if (kind === "school") {
    const s = await getSchool(slug);
    if (!s) return null;
    const { name, about, tuition, size, minAge, needs, sections } = s;
    return { name, about, tuition, size, minAge, needs, sections };
  }
  const p = await getPage(slug);
  return p && { title: p.title, intro: p.intro, sections: p.sections };
}
