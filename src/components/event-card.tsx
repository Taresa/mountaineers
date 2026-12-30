import Link from "next/link";
import { NameLink } from "./name-link";
import { ACTIVITIES, GROUPS, KINDS, levelLabel, type KindKey } from "@/lib/activities";
import type { EventRow } from "@/lib/filters";
import { GROUP_COLORS } from "@/lib/group-colors";
import { formatDay, hasNoTime, startTime } from "@/lib/pacific";

const LEVEL_STYLE = ["", "bg-brand-soft text-brand-strong", "bg-ice text-ice-ink", "bg-glow-soft text-glow-ink"];

export function LevelPill({ activity, level }: Pick<EventRow, "activity" | "level">) {
  const label = levelLabel(activity, level);
  return label && level ? <Link href={`/levels#${activity}`} title="What this level means" className={`pill relative z-10 hover:underline ${LEVEL_STYLE[level]}`}>{label}<span aria-hidden className="ml-1">ⓘ</span><span className="sr-only">: what this level means</span></Link> : null;
}

export const STATUS_LABEL: Record<string, string> = { attending: "You're going", requested: "Request sent", waitlist: "On the waitlist", leading: "You're leading" };

export function EventCard({ event: e, status, showUnrated }: { event: EventRow; status?: string; showUnrated?: boolean }) {
  const [weekday, date] = formatDay(e.startsAt).split(", ");
  const [month, day] = date.split(" ");
  const left = e.capacity - e.attending;
  return (
    <li className={`card relative flex gap-4 border-l-8 ${GROUP_COLORS[ACTIVITIES[e.activity].group].edge} p-4 transition-colors hover:border-brand has-[:focus-visible]:border-brand sm:gap-5 sm:p-5`}>
      <div className="w-14 shrink-0 text-center leading-tight sm:w-16">
        <div className="text-sm font-semibold text-muted">{weekday}</div>
        <div className="font-display text-3xl font-bold">{day}</div>
        <div className="text-sm font-semibold text-muted">{month}</div>
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-lg leading-snug font-bold">
          <Link href={e.school ? `/schools/${e.school}` : `/events/${e.id}`} className="after:absolute after:inset-0 after:rounded-card">
            <span aria-hidden>{ACTIVITIES[e.activity].emoji}</span> {e.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-ink-soft">
          {startTime(e)}{e.area && `, ${e.area}`}. {e.externalUrl ? <>Listed by {e.leaderName}.</> : <>Led by <NameLink id={e.leaderId}>{e.leaderName}</NameLink>.</>}
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className={`pill ${GROUP_COLORS[ACTIVITIES[e.activity].group].tint}`}>{GROUPS[ACTIVITIES[e.activity].group]}</span>
          <LevelPill activity={e.activity} level={e.level} />
          {showUnrated && !e.level && <span className="pill bg-sunken text-ink-soft">Unrated</span>}
          {e.kind !== "day" && !e.school && <span className="pill bg-sunken text-ink-soft">{KINDS[e.kind as KindKey]}</span>}
          {e.mode === "approval" && !e.school && <span className="pill bg-sunken text-ink-soft">Leader approves</span>}
          {e.school ? <span className="pill bg-ice text-ice-ink">School session, time may change</span> : e.externalUrl ? <span className="pill bg-ice text-ice-ink">{hasNoTime(e) ? "Learn more on their site" : "Sign up on their site"}</span> : <span className={`text-sm font-medium ${left > 0 ? "text-muted" : "text-glow-ink"}`}>{left > 0 ? `${left} of ${e.capacity} spots left` : "Full, waitlist open"}</span>}
          {status && <span className="pill bg-spruce text-white">{STATUS_LABEL[status]}</span>}
        </div>
      </div>
    </li>
  );
}
