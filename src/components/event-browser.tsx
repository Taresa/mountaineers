"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useOptimistic, useRef, useTransition, type ReactNode } from "react";
import { ACTIVITIES, ACTIVITY_KEYS, LEVEL_LABELS, type Level } from "@/lib/activities";
import { chips, cleared, eventsHref, SORTS, type EventFilter, type SortKey } from "@/lib/filters";
import { addDays, thisWeekend } from "@/lib/pacific";
import { AskBar } from "./ask-bar";
import { LevelsLink } from "./levels-link";
import { rememberOpened, rememberSearch } from "./last-search";

type Leader = { id: number; name: string };
type Organizer = { key: string; name: string };
type FieldProps = { filter: EventFilter; change: (patch: Partial<EventFilter>) => void; leaders: Leader[]; organizers: Organizer[]; isMember: boolean; today: string };

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

/** Every filter there is. The desktop panel and the phone sheet both render this, so neither can fall behind. */
function FilterFields({ filter: f, change, leaders, organizers, isMember, today }: FieldProps) {
  const uid = useId();
  const legend = "mb-2 font-bold";
  const ranges = [
    { label: "This weekend", ...thisWeekend(today) },
    { label: "Next 7 days", from: today, to: addDays(today, 6) },
    { label: "Next 30 days", from: today, to: addDays(today, 29) },
  ];
  const check = (label: string, checked: boolean, onChange: () => void) => (
    <label className="flex min-h-9 cursor-pointer items-center gap-2.5"><input type="checkbox" checked={checked} onChange={onChange} className="size-5 accent-brand" />{label}</label>
  );
  return (
    <div className="space-y-6">
      <div>
        <label htmlFor={`${uid}q`} className={`block ${legend}`}>Keyword</label>
        <input id={`${uid}q`} key={f.q} type="search" defaultValue={f.q} placeholder="Place, title or leader" className="field"
          onBlur={(e) => e.target.value.trim() !== f.q && change({ q: e.target.value.trim() })}
          onKeyDown={(e) => e.key === "Enter" && change({ q: e.currentTarget.value.trim() })} />
      </div>
      <fieldset>
        <legend className={legend}>Activity</legend>
        <div className="flex flex-wrap gap-1.5">
          {ACTIVITY_KEYS.map((k) => (
            <label key={k} className="choice"><input type="checkbox" checked={f.activities.includes(k)} onChange={() => change({ activities: ACTIVITY_KEYS.filter((x) => toggle(f.activities, k).includes(x)) })} /><span aria-hidden>{ACTIVITIES[k].emoji}</span>{ACTIVITIES[k].label}</label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className={legend}>Difficulty</legend>
        <p className="-mt-1 mb-1"><LevelsLink activity={f.activities.length === 1 ? f.activities[0] : undefined} /></p>
        {([1, 2, 3] as Level[]).map((l) => <div key={l}>{check(LEVEL_LABELS[l], f.levels.includes(l), () => change({ levels: toggle(f.levels, l).sort() }))}</div>)}
        {isMember && check("Fits my level", f.fits, () => change({ fits: !f.fits }))}
      </fieldset>
      <fieldset>
        <legend className={legend}>Dates</legend>
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {ranges.map((r) => {
            const on = f.from === r.from && f.to === r.to;
            return <label key={r.label} className="choice"><input type="checkbox" checked={on} onChange={() => change(on ? { from: "", to: "" } : { from: r.from, to: r.to })} />{r.label}</label>;
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="min-w-0 text-sm font-medium">From<input type="date" value={f.from} max={f.to || undefined} onChange={(e) => change({ from: e.target.value })} className="field mt-1 px-2" /></label>
          <label className="min-w-0 text-sm font-medium">To<input type="date" value={f.to} min={f.from || undefined} onChange={(e) => change({ to: e.target.value })} className="field mt-1 px-2" /></label>
        </div>
        <label className="mt-2.5 block text-sm font-medium">Days
          <select value={f.days} onChange={(e) => change({ days: e.target.value as EventFilter["days"] })} className="field mt-1"><option value="">Any day</option><option value="weekend">Weekends</option><option value="weekday">Weekdays</option></select>
        </label>
      </fieldset>
      <label className="block font-bold">Organizer
        <select value={f.organizer} onChange={(e) => change({ organizer: e.target.value })} className="field mt-2 font-normal"><option value="">Anyone</option>{organizers.map((o) => <option key={o.key} value={o.key}>{o.name}</option>)}</select>
      </label>
      <label className="block font-bold">Leader
        <select value={f.leader ?? ""} onChange={(e) => change({ leader: Number(e.target.value) || null })} className="field mt-2 font-normal"><option value="">Anyone</option>{leaders.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
      </label>
      <div>
        {check("Has spots left", f.open, () => change({ open: !f.open }))}
        {isMember && check("My events", f.mine, () => change({ mine: !f.mine }))}
      </div>
    </div>
  );
}

export function EventBrowser(props: { filter: EventFilter; count: number; leaders: Leader[]; organizers: Organizer[]; isMember: boolean; today: string; children: ReactNode }) {
  const { count, leaders, organizers, isMember, today, children } = props;
  const router = useRouter();
  const sheet = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  // Controls respond at once; the results follow when the server answers.
  const [filter, setFilter] = useOptimistic(props.filter);
  const href = eventsHref(props.filter);
  useEffect(() => { rememberSearch(href); }, [href]);

  const go = (next: EventFilter) => start(() => {
    setFilter(next);
    router.replace(eventsHref(next), { scroll: false });
  });
  const change = (patch: Partial<EventFilter>) => go({ ...filter, ...patch });
  const applied = chips(filter, (id) => leaders.find((l) => l.id === id)?.name);
  const fields = <FilterFields filter={filter} change={change} leaders={leaders} organizers={organizers} isMember={isMember} today={today} />;
  const results = `${count} ${count === 1 ? "event" : "events"}`;

  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
      <aside aria-label="Filters" className="hidden lg:block">{fields}</aside>
      <div className="min-w-0">
        <AskBar />
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <p role="status" className="mr-auto font-display text-xl font-bold">{results}</p>
          <button type="button" onClick={() => sheet.current?.showModal()} className="btn btn-outline lg:hidden">Filters{applied.length > 0 && ` (${applied.length})`}</button>
          <label className="sr-only" htmlFor="sort">Sort by</label>
          <select id="sort" value={filter.sort} onChange={(e) => change({ sort: e.target.value as SortKey })} className="field w-auto">{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <div role="group" aria-label="Show as" className="flex rounded-[0.625rem] border border-line-strong bg-surface p-0.5">
            {(["list", "calendar"] as const).map((v) => <button key={v} type="button" aria-pressed={filter.view === v} onClick={() => change({ view: v })} className={`min-h-10 cursor-pointer rounded-lg px-3 text-[0.9375rem] font-semibold capitalize ${filter.view === v ? "bg-spruce text-white" : "text-ink-soft"}`}>{v}</button>)}
          </div>
        </div>
        {applied.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5" aria-label="Applied filters" role="group">
            {applied.map((c) => <button key={c.label} type="button" onClick={() => go(c.without)} className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-spruce px-3 text-sm font-semibold text-white hover:bg-brand"><span className="sr-only">Remove </span>{c.label}<span aria-hidden>✕</span></button>)}
            <button type="button" onClick={() => go(cleared(filter))} className="min-h-9 cursor-pointer px-2 text-sm font-semibold text-brand-strong underline">Clear all</button>
          </div>
        )}
        <div className={`mt-4 transition-opacity ${pending ? "opacity-60" : ""}`} aria-busy={pending}
          onClickCapture={(e) => { const path = (e.target as Element).closest("a")?.getAttribute("href"); if (path && /^\/events\/\d+$/.test(path)) rememberOpened(path); }}>
          {children}
        </div>
      </div>
      <dialog ref={sheet} className="sheet lg:hidden" aria-label="Filters" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="p-5 pb-4">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Filters</h2><button type="button" onClick={() => go(cleared(filter))} disabled={!applied.length} className="min-h-11 cursor-pointer px-2 font-semibold text-brand-strong underline disabled:opacity-50">Clear all</button></div>
          {fields}
        </div>
        <div className="sticky bottom-0 border-t border-line bg-surface p-4"><button type="button" onClick={() => sheet.current?.close()} className="btn btn-primary w-full">Show {results}</button></div>
      </dialog>
    </div>
  );
}
