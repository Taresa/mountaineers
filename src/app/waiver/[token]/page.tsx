import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { GuestWaiver } from "@/components/event-actions";
import { db, schema } from "@/db";
import { formatLongDay, formatTime } from "@/lib/pacific";

const { events, members, registrations } = schema;

// The link is private, so keep it out of search engines and other sites' logs.
export const metadata: Metadata = { title: "Guest waiver", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Where a member's guest signs their own trip waiver. Shows only what they need to know what they're signing. */
export default async function GuestWaiverPage({ params }: PageProps<"/waiver/[token]">) {
  const { token } = await params;
  const [row] = await db.select({ reg: registrations, guest: members, event: events }).from(registrations)
    .innerJoin(members, eq(members.id, registrations.memberId)).innerJoin(events, eq(events.id, registrations.eventId))
    .where(eq(registrations.inviteToken, token));
  const open = !!row && row.reg.status !== "declined" && row.event.status === "approved" && row.event.startsAt > new Date().getTime();
  if (!open) {
    return (
      <section className="card mt-4 max-w-xl p-6">
        <h1 className="text-2xl font-bold">This link doesn&apos;t work any more</h1>
        <p className="mt-2">The event may have started or been cancelled, or your place was removed. Ask the person who invited you.</p>
      </section>
    );
  }
  const [host] = row.reg.hostId ? await db.select({ first: members.firstName }).from(members).where(eq(members.id, row.reg.hostId)) : [];
  const name = `${row.guest.firstName} ${row.guest.lastName}`;
  return (
    <section className="card mt-4 max-w-xl p-6">
      <h1 className="text-2xl font-bold">{row.event.title}</h1>
      <p className="mt-1 text-ink-soft">{formatLongDay(row.event.startsAt)}, {formatTime(row.event.startsAt)}</p>
      <p className="mt-3">{name}, {host ? `${host.first} invited you` : "you're invited"} as a guest.</p>
      {row.reg.status !== "attending" && <p className="mt-2 font-medium text-glow-ink">Your place isn&apos;t confirmed yet. You can still sign now.</p>}
      {row.reg.waiver
        ? <p role="status" className="mt-4 font-bold"><span aria-hidden>✅ </span>Your waiver is signed. You&apos;re done.</p>
        : <GuestWaiver token={token} contact={name} />}
    </section>
  );
}
