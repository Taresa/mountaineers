import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Badges } from "@/components/badges";
import { NotForYou } from "@/components/not-for-you";
import { PastEvents } from "@/components/past-events";
import { Person, rolesOf } from "@/components/person";
import { db, schema } from "@/db";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Member" };

/** One person as other members see them. Never shows their emergency contact or renewal date. */
export default async function MemberPage({ params }: PageProps<"/members/[id]">) {
  const { member: viewer } = await getViewer();
  if (!viewer) return <NotForYou who="Members" what="see member profiles" />;
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const member = await db.query.members.findFirst({ where: eq(schema.members.id, id) });
  // Guests aren't members, and opting out of the directory hides the profile from everyone else.
  if (!member || member.guestContact || (member.hidden && member.id !== viewer.id)) notFound();
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl"><Person member={{ ...member, id: undefined }} interests /></h1>
      <div className="mt-4"><Avatar id={member.id} first={member.firstName} last={member.lastName} size="lg" /></div>
      {rolesOf(member).length > 0 && <p className="mt-3 font-medium text-ink-soft">{rolesOf(member).map((r) => r.label).join(". ")}</p>}
      {member.bio && <p className="mt-2 text-ink-soft">{member.bio}</p>}
      <Badges memberId={member.id} />
      <PastEvents memberId={member.id} />
    </div>
  );
}
