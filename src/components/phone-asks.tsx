import { and, desc, eq, gt } from "drizzle-orm";
import { db, schema } from "@/db";
import { nameOf } from "@/lib/names";
import { formatDay } from "@/lib/pacific";
import { NameLink } from "./name-link";

/** For the owner only: who has asked to see their number in the last 30 days. */
export async function PhoneAsks({ memberId }: { memberId: number }) {
  const { phoneReveals, members } = schema;
  const rows = await db.select({ r: phoneReveals, m: members }).from(phoneReveals).innerJoin(members, eq(members.id, phoneReveals.viewerId))
    .where(and(eq(phoneReveals.ownerId, memberId), gt(phoneReveals.at, new Date().getTime() - 30 * 86_400_000))).orderBy(desc(phoneReveals.at)).limit(30);
  return (
    <section className="card mt-4 p-4">
      <h2 className="text-xl font-bold">Who asked for your number</h2>
      {rows.length === 0 ? <p className="mt-1 text-ink-soft">Nobody in the last 30 days.</p> : <ul className="mt-2 space-y-1">{rows.map(({ r, m }) => <li key={r.id}><NameLink id={m.id}>{nameOf(m)}</NameLink>, {formatDay(r.at)}</li>)}</ul>}
    </section>
  );
}
