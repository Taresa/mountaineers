import type { Metadata } from "next";
import { and, asc, gt, inArray, isNotNull } from "drizzle-orm";
import { CheckPartners, ListingButtons } from "@/components/community-forms";
import { NotForYou } from "@/components/not-for-you";
import { ACTIVITIES } from "@/lib/activities";
import { db, schema } from "@/db";
import { sampleModeForced } from "@/lib/ai/sample-mode";
import { formatDay, hasNoTime, startTime } from "@/lib/pacific";
import { getViewer, isOfficer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Events from partners" };
// Reading a dozen sites takes longer than an ordinary page.
export const maxDuration = 60;

export default async function Import() {
  if (!isOfficer(await getViewer())) return <NotForYou who="Officers" what="bring in events from other organizations" />;
  const { events: e } = schema;
  const rows = await db.select().from(e).where(and(isNotNull(e.externalUrl), inArray(e.status, ["pending", "approved"]), gt(e.startsAt, new Date().getTime()))).orderBy(asc(e.startsAt));
  const waiting = rows.filter((r) => r.status === "pending");
  const live = rows.filter((r) => r.status === "approved");
  const list = (items: typeof rows, published: boolean) => (
    <ul className="mt-3 space-y-2">
      {items.map((r) => (
        <li key={r.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="font-bold"><span aria-hidden>{ACTIVITIES[r.activity].emoji}</span> {r.title}</p>
            <p className="text-ink-soft">{formatDay(r.startsAt)}, {startTime(r)}. {r.sourceName}.</p>
            <a href={r.externalUrl!} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold break-all text-brand-strong underline">{hasNoTime(r) ? "Learn more or contact the organizer" : "Check their page"}</a>
          </div>
          <ListingButtons ids={[r.id]} published={published} label={r.title} />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">Events from partners</h1>
      <p className="mt-2 text-ink-soft">Reads the organizations on Member resources and lists their events here with a link back. No one signs up through this site. Nothing is published until you say so.</p>
      {sampleModeForced() && <p className="mt-2 font-medium text-glow-ink">The AI is off, so only organizations that publish a calendar feed are read.</p>}
      <div className="mt-5"><CheckPartners /></div>
      <h2 className="mt-8 text-2xl font-bold">Waiting ({waiting.length})</h2>
      {waiting.length > 1 && <div className="mt-2"><ListingButtons ids={waiting.map((r) => r.id)} label="all waiting events" /></div>}
      {list(waiting, false)}
      <h2 className="mt-8 text-2xl font-bold">On the calendar ({live.length})</h2>
      {list(live, true)}
    </div>
  );
}
