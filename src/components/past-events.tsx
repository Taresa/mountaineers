import { nameOf } from "@/lib/names";
import Link from "next/link";
import { ACTIVITIES, levelLabel } from "@/lib/activities";
import { formatDay } from "@/lib/pacific";
import { hiddenItems } from "@/lib/profiles";
import { pastEvents } from "@/lib/queries";
import { LevelPill } from "./event-card";
import { NameLink } from "./name-link";
import { ShowToggle } from "./show-toggle";

export async function PastEvents({ memberId, owner = false }: { memberId: number; owner?: boolean }) {
  const hidden = (await hiddenItems()).get(memberId) ?? new Set<string>();
  const past = (await pastEvents(memberId)).filter(({ event }) => owner || !hidden.has(`trip:${event.id}`));
  return (
    <section className="mt-8">
      <h2 className="text-2xl font-bold">Past events ({past.length})</h2>
      {past.length === 0 && <p className="mt-2 text-ink-soft">No past events to show.</p>}
      <ul className="mt-3 space-y-2">
        {past.map(({ event: e, leaders }) => (
          <li key={e.id} className="card p-4">
            <p className="font-bold"><Link href={`/events/${e.id}`} className="text-brand-strong underline">{e.title}</Link></p>
            {/* The year matters once the list is long, and formatDay leaves it out. */}
            <p className="text-sm text-muted">{formatDay(e.startsAt)}, {new Date(e.startsAt).toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", year: "numeric" })}</p>
            <p className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="pill bg-sunken text-ink-soft"><span aria-hidden>{ACTIVITIES[e.activity].emoji}</span> {ACTIVITIES[e.activity].label}</span>
              {levelLabel(e.activity, e.level) ? <LevelPill activity={e.activity} level={e.level} /> : <span className="pill bg-sunken text-ink-soft">No difficulty rating</span>}
            </p>
            <p className="mt-2 text-ink-soft">Led by {leaders.map((m, i) => <span key={m.id}>{i > 0 && ", "}<NameLink id={m.id}>{nameOf(m)}</NameLink></span>)}</p>
            {owner && <p className="mt-1"><ShowToggle item={`trip:${e.id}`} hidden={hidden.has(`trip:${e.id}`)} what={e.title} /></p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
