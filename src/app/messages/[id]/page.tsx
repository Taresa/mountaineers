import { nameOf } from "@/lib/names";
import type { Metadata } from "next";
import Link from "next/link";
import { NameLink } from "@/components/name-link";
import NotFound from "@/app/not-found";
import { MessageBody } from "@/components/message-body";
import { db, schema } from "@/db";
import { taggedIds } from "@/lib/mentions";
import { formatDay, formatTime } from "@/lib/pacific";
import { spaceAccess } from "@/lib/spaces";
import { taggable } from "@/lib/taggable";
import { getViewer } from "@/lib/viewer";
import { eq } from "drizzle-orm";

export const metadata: Metadata = { title: "Message" };

const WHERE = { event: "/events", school: "/schools", group: "/groups" } as const;

/** One message, for the people tagged in it and anyone who can read its chat. */
export default async function Message({ params }: PageProps<"/messages/[id]">) {
  const id = Number((await params).id);
  const viewer = await getViewer();
  const me = viewer.member;
  const { posts, members } = schema;
  const [row] = me && Number.isInteger(id) ? await db.select({ p: posts, first: members.firstName, last: members.lastName, display: members.displayName }).from(posts).leftJoin(members, eq(members.id, posts.memberId)).where(eq(posts.id, id)) : [];
  // Not notFound(): Next keeps that screen up after a role switch.
  if (!me || !row || (!row.p.seeded && row.p.createdAt <= new Date().getTime() - 86_400_000)) return <NotFound />;
  const { p } = row;
  const [people, access] = await Promise.all([taggable(), spaceAccess(p.space, viewer)]);
  // Only members can tag, so a visitor's "@name" opens nothing.
  const tagged = !p.guestName && taggedIds(p.body, people).includes(me.id);
  if (!tagged && !access?.chat) return <NotFound />;
  const [kind, key] = p.space.split(":") as [keyof typeof WHERE, string];
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold">Message</h1>
      <div className="card mt-4 p-4">
        <p className="text-sm text-muted"><span className="font-semibold text-ink">{p.guestName ? `${p.guestName} (visitor)` : p.memberId !== null ? <NameLink id={p.memberId}>{nameOf({ firstName: row.first!, lastName: row.last!, displayName: row.display })}</NameLink> : "A member"}</span> · {formatDay(p.createdAt)}, {formatTime(p.createdAt)}</p>
        <MessageBody body={p.body} people={p.guestName ? [] : people} />
      </div>
      {access?.chat ? <p className="mt-4"><Link href={`${WHERE[kind]}/${key}`} className="font-semibold text-brand-strong underline">Open the conversation</Link></p> : <p className="mt-4 text-ink-soft">You can see this message because you were tagged in it. The rest of the conversation isn&apos;t open to you.</p>}
    </div>
  );
}
