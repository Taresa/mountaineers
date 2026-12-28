import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Badges } from "@/components/badges";
import { NotForYou } from "@/components/not-for-you";
import { PastEvents } from "@/components/past-events";
import { Person, rolesOf } from "@/components/person";
import { db, schema } from "@/db";
import { hiddenItems, publicPeople } from "@/lib/profiles";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Member" };

/**
 * One person as others see them. Never shows their emergency contact or renewal date.
 * Visitors, and anyone looking up someone outside the directory, get the name, picture and club roles only.
 */
export default async function MemberPage({ params }: PageProps<"/members/[id]">) {
  const { member: viewer } = await getViewer();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  if (!viewer && !(await publicPeople()).has(id)) return <NotForYou who="Members" what="see this profile" />;
  const member = await db.query.members.findFirst({ where: eq(schema.members.id, id) });
  if (!member || member.guestContact) notFound();
  const hidden = (await hiddenItems()).get(member.id) ?? new Set<string>();
  const full = !!viewer && (!member.hidden || member.id === viewer.id);
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl"><Person member={{ ...member, id: undefined }} interests={full && !hidden.has("interests")} /></h1>
      <div className="mt-4"><Avatar id={member.id} first={member.firstName} last={member.lastName} size="lg" asOthers /></div>
      {rolesOf(member).length > 0 && <p className="mt-3 font-medium text-ink-soft">{rolesOf(member).map((r) => r.label).join(". ")}</p>}
      {full && member.bio && !hidden.has("bio") && <p className="mt-2 text-ink-soft">{member.bio}</p>}
      {full && <><Badges memberId={member.id} /><PastEvents memberId={member.id} /></>}
      {!viewer && <p className="mt-6 text-muted">Members see more of this profile.</p>}
    </div>
  );
}
