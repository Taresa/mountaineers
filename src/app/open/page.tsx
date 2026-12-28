import { EventsTabs } from "@/components/events-tabs";
import { NameLink } from "@/components/name-link";
import type { Metadata } from "next";
import Link from "next/link";
import { NotForYou } from "@/components/not-for-you";
import { TopicSwitch } from "@/components/notice-controls";
import { CallButton, NameToggle, OpeningForm } from "@/components/opening-actions";
import { subscribers } from "@/lib/notify";
import { ACTIVITIES, GROUPS } from "@/lib/activities";
import { canCall, describe, leadersFor, SLOTS, slotKey, THRESHOLD } from "@/lib/openings";
import { addDays, formatDate, formatDay, pacificParts } from "@/lib/pacific";
import { allMembers, openSlots, readyToCall } from "@/lib/queries";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Open to go" };

export default async function OpenToGo() {
  const { member: me } = await getViewer();
  if (!me) return <NotForYou who="Members" what="see who's open to a trip" />;
  const [slots, people] = await Promise.all([openSlots(), allMembers()]);
  const today = pacificParts(new Date().getTime()).date;
  const alerting = new Set(await Promise.all(slots.map(async (s) => ((await subscribers(`open:${slotKey(s)}`)).includes(me.id) ? slotKey(s) : ""))));
  return (
    <>
      <EventsTabs current="open" waiting={await readyToCall(me)} />
      <h1 className="text-3xl font-bold">Open to go</h1>
      <p className="mt-2 max-w-prose text-ink-soft">Ask for a trip or event, or add your name to someone else&apos;s. The group leader can ask the activity&apos;s leaders once a request says what you want, or once {THRESHOLD} people are in.</p>
      <OpeningForm today={today} last={addDays(today, 90)} />
      {slots.length === 0 && <p className="mt-6 text-ink-soft">Nobody has posted a date yet. Be the first.</p>}
      <ul className="mt-6 space-y-3">
        {slots.map((s) => {
          const activity = ACTIVITIES[s.activity];
          const count = s.rows.length;
          const what = `${activity.label}, ${formatDate(s.date)}, ${SLOTS[s.slot].label.toLowerCase()}`;
          const leaders = leadersFor(people, s.activity, me.id);
          return (
            <li key={slotKey(s)} id={slotKey(s)} className="card scroll-mt-4 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold"><span aria-hidden>{activity.emoji}</span> {activity.label}</h2>
                  <p className="font-medium">{formatDate(s.date)}, {SLOTS[s.slot].label.toLowerCase()}</p>
                </div>
                <span className={`pill ${count >= THRESHOLD ? "bg-glow-soft text-glow-ink" : "bg-sunken"}`}>{count >= THRESHOLD ? `${count} people` : `${count} of ${THRESHOLD}`}</span>
              </div>
              <p className="mt-2 text-ink-soft">{s.rows.map((r, i) => <span key={r.memberId}>{i > 0 && ", "}{r.memberId === me.id ? "You" : r.hidden ? "A member not in the directory" : <NameLink id={r.memberId}>{r.name}</NameLink>}</span>)}</p>
              {s.asked && (
                <ul className="mt-2 space-y-1">
                  {s.rows.filter((r) => r.place || r.level || r.note).map((r) => (
                    <li key={r.memberId} className="break-words"><span className="font-semibold">{r.memberId === me.id ? "You" : r.hidden ? "A member" : <NameLink id={r.memberId}>{r.name}</NameLink>}:</span> {describe(activity, r)}</li>
                  ))}
                </ul>
              )}
              {s.event && <p className="mt-2 font-medium">{s.event.status === "approved" ? "On the calendar:" : "A leader has posted this, waiting for review:"} <Link href={`/events/${s.event.id}`} className="text-brand-strong underline">{s.event.title}</Link></p>}
              {s.calledAt && <p className="mt-2 font-medium text-brand-strong">{GROUPS[activity.group]} leaders were asked on {formatDay(s.calledAt)}.</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <NameToggle slot={{ activity: s.activity, date: s.date, slot: s.slot }} mine={s.rows.some((r) => r.memberId === me.id)} what={what} />
                {leaders.length > 0 && canCall(me, { activity: s.activity, count, asked: s.asked, called: !!s.calledAt, covered: !!s.event }) && (
                  <CallButton slot={{ activity: s.activity, date: s.date, slot: s.slot }} label={`Notify ${leaders.length} ${activity.label.toLowerCase()} ${leaders.length === 1 ? "leader" : "leaders"}`} what={what} />
                )}
              </div>
              {s.rows.some((r) => r.memberId === me.id) && <TopicSwitch target={`open:${slotKey(s)}`} label="Alert me about this one" hint="When someone joins or a trip is posted." on={alerting.has(slotKey(s))} />}
            </li>
          );
        })}
      </ul>
    </>
  );
}
