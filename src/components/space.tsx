import { nameOf } from "@/lib/names";
import { and, asc, eq, gt, or } from "drizzle-orm";
import { db, schema } from "@/db";
import { IMAGE_TYPES } from "@/lib/files";
import { formatDay, formatTime } from "@/lib/pacific";
import type { SpaceAccess } from "@/lib/spaces";
import type { Viewer } from "@/lib/viewer";
import { taggable } from "@/lib/taggable";
import { Avatar } from "./avatar";
import { MessageBody } from "./message-body";
import { NameLink } from "./name-link";
import { PostForm, Remove, UploadForm } from "./space-forms";

/** Pictures, files and chat for one event or school. */
export async function Space({ space, viewer, access, chatTitle = "Chat", fileQuery }: { space: string; viewer: Viewer; access: SpaceAccess; chatTitle?: string; fileQuery?: string }) {
  const me = viewer.member;
  const { posts, uploads, members } = schema;
  const since = new Date().getTime() - 86_400_000;
  const [messages, shared] = await Promise.all([
    access.chat ? db.select({ p: posts, first: members.firstName, last: members.lastName, display: members.displayName }).from(posts).leftJoin(members, eq(members.id, posts.memberId)).where(and(eq(posts.space, space), or(eq(posts.seeded, true), gt(posts.createdAt, since)))).orderBy(asc(posts.createdAt)) : [],
    db.select({ id: uploads.id, name: uploads.name, type: uploads.type, memberId: uploads.memberId }).from(uploads).where(and(eq(uploads.space, space), gt(uploads.createdAt, since))).orderBy(asc(uploads.createdAt)),
  ]);
  const people = access.chat ? await taggable() : [];
  const files = access.allFiles ? shared : shared.filter((f) => f.memberId === access.posterId && IMAGE_TYPES.includes(f.type));
  // A file space that asks for search passes a query, empty until something is typed.
  const searchable = fileQuery !== undefined;
  const found = fileQuery ? files.filter((f) => f.name.toLowerCase().includes(fileQuery.toLowerCase())) : files;
  const pictures = found.filter((f) => IMAGE_TYPES.includes(f.type));
  const others = found.filter((f) => !IMAGE_TYPES.includes(f.type));
  // Member names go only to members. Visitors see who leads, and each other.
  const author = ({ p, first, last, display }: (typeof messages)[number]) => (p.guestName ? `${p.guestName} (visitor)` : me || access.leaderIds?.includes(p.memberId!) ? nameOf({ firstName: first!, lastName: last!, displayName: display }) : "A member");
  const mayRemove = (owner: number | null) => !!me && (access.moderator || owner === me.id);
  return (
    <>
      {(access.upload || files.length > 0) && <section id="files" className="mt-8">
        <h2 className="text-2xl font-bold">{searchable ? "Files" : access.allFiles ? "Pictures and files" : "Pictures"}</h2>
        {searchable && <form action="#files" role="search" className="mt-3 flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 font-semibold">Search files by name<input type="search" name="q" key={fileQuery} defaultValue={fileQuery} maxLength={60} className="field mt-1" /></label>
          <button type="submit" className="btn btn-outline">Search</button>
        </form>}
        {fileQuery && <p role="status" className="mt-2 text-ink-soft">{found.length} of {files.length} match “{fileQuery}”.</p>}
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
        {access.upload && <UploadForm space={space} />}
        {access.upload && me?.id === access.posterId && <p className="mt-1 text-sm text-muted">You posted this event, so if the public can view it, visitors see the pictures you add.</p>}
      </section>}
      {access.chat && <section className="mt-8">
        <h2 className="text-2xl font-bold">{chatTitle}</h2>
        {messages.length === 0 && <p className="mt-2 text-ink-soft">No messages yet.</p>}
        <ul className="mt-3 space-y-2">
          {messages.map((m) => { const { p } = m; return (
            <li key={p.id} className="card p-3">
              <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted">{p.memberId !== null && m.first && m.last && <Avatar id={p.memberId} first={m.first} last={m.last} />}<span className="font-semibold text-ink">{p.memberId !== null && !p.guestName && (me || access.leaderIds?.includes(p.memberId)) ? <NameLink id={p.memberId}>{author(m)}</NameLink> : author(m)}</span> · {formatDay(p.createdAt)}, {formatTime(p.createdAt)}</p>
              <MessageBody body={p.body} people={me && !p.guestName ? people : []} />
              {mayRemove(p.memberId) && <Remove kind="post" id={p.id} what="message" />}
            </li>
          ); })}
        </ul>
        <PostForm space={space} guest={!me} names={me ? people.filter((x) => x.id !== me.id && !x.alias).map((x) => x.name) : []} />
      </section>}
    </>
  );
}
