import { nameOf } from "@/lib/names";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NotForYou } from "@/components/not-for-you";
import { PageEditor, RestoreButton } from "@/components/page-editor";
import { editable, history } from "@/lib/content";
import { formatDay, formatTime } from "@/lib/pacific";
import { getViewer, isOfficer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Edit page" };

export default async function Edit({ params }: PageProps<"/edit/[kind]/[slug]">) {
  const { kind, slug } = await params;
  if (kind !== "page" && kind !== "school") notFound();
  if (!isOfficer(await getViewer())) return <NotForYou who="Officers" what="edit pages" />;
  const content = await editable(kind, slug);
  if (!content) notFound();
  const versions = await history(`${kind}:${slug}`);
  return (
    <div className="max-w-3xl">
      <p><Link href={kind === "page" ? `/resources/${slug}` : `/schools/${slug}`} className="font-semibold text-brand-strong underline">← Back to the page</Link></p>
      <h1 className="mt-3 text-3xl font-bold">Edit this page</h1>
      <p className="mt-2 text-ink-soft">This is a public demo, so edits are cleared after a day. Share nothing personal.</p>
      <PageEditor key={versions[0]?.id ?? 0} kind={kind} slug={slug} content={content} />
      <section className="mt-10">
        <h2 className="text-2xl font-bold">Version history</h2>
        {versions.length === 0 ? <p className="mt-2 text-ink-soft">No edits yet. This is the original text.</p> : (
          <ul className="mt-3 space-y-2">
            {versions.map((v, i) => {
              const when = `${formatDay(v.createdAt)}, ${formatTime(v.createdAt)}`;
              return <li key={v.id} className="card flex flex-wrap items-center justify-between gap-2 p-3"><span>{when}, by {nameOf({ firstName: v.first, lastName: v.last, displayName: v.display })}{i === 0 && <span className="pill ml-2 bg-brand-soft text-brand-strong">Current</span>}</span>{i > 0 && <RestoreButton kind={kind} slug={slug} id={v.id} when={when} />}</li>;
            })}
            <li className="card flex flex-wrap items-center justify-between gap-2 p-3"><span>Original text</span><RestoreButton kind={kind} slug={slug} id={0} when="before any edit" /></li>
          </ul>
        )}
      </section>
    </div>
  );
}
