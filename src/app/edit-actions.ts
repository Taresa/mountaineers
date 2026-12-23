"use server";

import { and, eq, lt } from "drizzle-orm";
import { refresh } from "next/cache";
import { db, schema } from "@/db";
import { editable, original } from "@/lib/content";
import { checkContent, type EditKind } from "@/lib/editable";
import { getViewer, isOfficer } from "@/lib/viewer";
import type { Result } from "./actions";

const { pageVersions } = schema;
const fail = (error: string): Result => ({ ok: false, error });

async function officer(kind: EditKind, slug: string) {
  const viewer = await getViewer();
  if (!viewer.member || !isOfficer(viewer) || (kind !== "page" && kind !== "school") || !(await editable(kind, String(slug)))) return null;
  return viewer.member;
}

export async function savePage(kind: EditKind, slug: string, input: unknown): Promise<Result> {
  const me = await officer(kind, slug);
  if (!me) return fail("Only officers can edit this page.");
  const checked = checkContent(kind, input);
  if (!checked.ok) return fail(checked.error);
  const key = `${kind}:${slug}`;
  await db.delete(pageVersions).where(lt(pageVersions.createdAt, Date.now() - 86_400_000));
  if ((await db.$count(pageVersions)) >= 300) return fail("The demo has had enough edits for today.");
  await db.insert(pageVersions).values({ key, content: checked.content, authorId: me.id, createdAt: Date.now() });
  refresh();
  return { ok: true, message: "Saved and published." };
}

/** Saves an old version again, so the history keeps everything. Version 0 is the original text. */
export async function restoreVersion(kind: EditKind, slug: string, versionId: number): Promise<Result> {
  if (!Number.isInteger(versionId)) return fail("That version can't be found.");
  if (versionId === 0) {
    const first = original(kind, String(slug));
    return first ? savePage(kind, slug, first) : fail("That version can't be found.");
  }
  const [old] = await db.select({ content: pageVersions.content }).from(pageVersions).where(and(eq(pageVersions.id, versionId), eq(pageVersions.key, `${kind}:${slug}`)));
  return old ? savePage(kind, slug, old.content) : fail("That version can't be found.");
}
