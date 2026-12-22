import { and, asc, eq, gt, or } from "drizzle-orm";
import { db, schema } from "@/db";
import { IMAGE_TYPES } from "@/lib/files";
import { formatDay, formatTime } from "@/lib/pacific";
import type { Viewer } from "@/lib/viewer";
import { PostForm, Remove, UploadForm } from "./space-forms";

/** Pictures, files and chat for one event or school. Members only. */
export async function Space({ space, viewer, moderator }: { space: string; viewer: Viewer; moderator: boolean }) {
  const me = viewer.member;
  if (!me) return null;
  const { posts, uploads, members } = schema;
  const since = new Date().getTime() - 86_400_000;
  const [messages, files] = await Promise.all([
    db.select({ p: posts, first: members.firstName, last: members.lastName }).from(posts).innerJoin(members, eq(members.id, posts.memberId)).where(and(eq(posts.space, space), or(eq(posts.seeded, true), gt(posts.createdAt, since)))).orderBy(asc(posts.createdAt)),
    db.select({ id: uploads.id, name: uploads.name, type: uploads.type, memberId: uploads.memberId }).from(uploads).where(and(eq(uploads.space, space), gt(uploads.createdAt, since))).orderBy(asc(uploads.createdAt)),
  ]);
  const pictures = files.filter((f) => IMAGE_TYPES.includes(f.type));
  const others = files.filter((f) => !IMAGE_TYPES.includes(f.type));
  const mayRemove = (owner: number) => moderator || owner === me.id;
  return (
    <>
      <section className="mt-8">
        <h2 className="text-2xl font-bold">Pictures and files</h2>
        {files.length === 0 && <p className="mt-2 text-ink-soft">Nothing shared yet.</p>}
        {pictures.length > 0 && (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {pictures.map((f) => (
              <li key={f.id} className="card overflow-hidden">
                {/* Served from the database to members only, so the image optimizer can't fetch it. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <a href={`/files/${f.id}`} target="_blank"><img src={`/files/${f.id}`} alt={f.name} className="aspect-square w-full object-cover" /></a>
                {mayRemove(f.memberId) && <p className="px-2 py-1"><Remove kind="upload" id={f.id} what={f.name} /></p>}
              </li>
            ))}
          </ul>
        )}
        {others.length > 0 && <ul className="mt-3 space-y-1">{others.map((f) => <li key={f.id} className="flex flex-wrap items-center gap-3"><a href={`/files/${f.id}`} className="font-semibold text-brand-strong underline">{f.name}</a>{mayRemove(f.memberId) && <Remove kind="upload" id={f.id} what={f.name} />}</li>)}</ul>}
        <UploadForm space={space} />
      </section>
      <section className="mt-8">
        <h2 className="text-2xl font-bold">Chat</h2>
        {messages.length === 0 && <p className="mt-2 text-ink-soft">No messages yet.</p>}
        <ul className="mt-3 space-y-2">
          {messages.map(({ p, first, last }) => (
            <li key={p.id} className="card p-3">
              <p className="text-sm text-muted"><span className="font-semibold text-ink">{first} {last}</span> · {formatDay(p.createdAt)}, {formatTime(p.createdAt)}</p>
              <p className="break-words whitespace-pre-line">{p.body}</p>
              {mayRemove(p.memberId) && <Remove kind="post" id={p.id} what="message" />}
            </li>
          ))}
        </ul>
        <PostForm space={space} />
      </section>
    </>
  );
}
