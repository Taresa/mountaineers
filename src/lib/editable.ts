// What an officer can change on a school or club page: a fixed set of fields, no free HTML. Plain rules, no database.
import { z } from "zod";

const line = (max: number) => z.string().trim().max(max);
/** A page on this site, or a secure address. Never "//host" or a script address. */
const href = line(300).refine((v) => /^\/(?![/\\])/.test(v) || /^https:\/\/[^\s]+$/.test(v), "Links start with / or https://.");

const SectionShape = z.object({
  heading: line(100),
  text: z.array(line(1500).min(1)).max(20),
  list: z.array(line(400).min(1)).max(40),
  links: z.array(z.object({ label: line(100).min(1, "Give each link a name."), href })).max(15),
  /** Blank lines on a printable form. Kept as they are. */
  fields: z.array(line(200)).max(30).optional(),
});

export const PageShape = z.object({ title: line(100).min(3, "Give it a title."), intro: line(400), sections: z.array(SectionShape).max(20) });
export const SchoolShape = z.object({
  name: line(100).min(3, "Give it a name."), about: line(600).min(3, "Describe the course."),
  tuition: line(80), size: line(80), minAge: line(80), needs: line(300), sections: z.array(SectionShape).max(20),
});

export type EditableSection = z.infer<typeof SectionShape>;
export type PageContent = z.infer<typeof PageShape>;
export type SchoolContent = z.infer<typeof SchoolShape>;
export type EditableContent = PageContent | SchoolContent;

export type EditKind = "page" | "school";
export function checkContent(kind: EditKind, input: unknown): { ok: true; content: EditableContent } | { ok: false; error: string } {
  const r = (kind === "page" ? PageShape : SchoolShape).safeParse(input);
  if (r.success) return { ok: true, content: r.data };
  const issue = r.error.issues[0];
  return { ok: false, error: issue.code === "custom" || /Give|Describe/.test(issue.message) ? issue.message : "Something is too long or missing. Shorten it and try again." };
}
