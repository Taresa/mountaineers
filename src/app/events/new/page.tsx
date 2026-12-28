import type { Metadata } from "next";
import { EventForm, type EventDraft } from "@/components/event-form";
import { NotForYou } from "@/components/not-for-you";
import { activitiesFor } from "@/lib/activities";
import { draftOf } from "@/lib/draft";
import { SLOT_KEYS, SLOTS } from "@/lib/openings";
import { addDays, nextSameWeekday, pacificParts } from "@/lib/pacific";
import { getEvent } from "@/lib/queries";
import { canLead, canManage, getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Post an event" };

export default async function NewEvent({ searchParams }: PageProps<"/events/new">) {
  const viewer = await getViewer();
  const me = viewer.member;
  if (!me || !canLead(viewer)) return <NotForYou who="Trip leaders" what="post events" />;
  const mine = activitiesFor(me);
  const today = pacificParts(new Date().getTime()).date;
  const params = await searchParams;
  const source = await getEvent(Number(params.from));
  let draft: EventDraft = {
    title: "", activity: mine[0], kind: "day", level: "", startDate: "", startTime: "09:00", endDate: "", endTime: "14:00", area: "", location: "", miles: "", gainFt: "", capacity: "12",
    mode: "open", isPublic: false, openSignup: false, description: "", parking: "", permit: "", essentials: true, gear: "", showPhone: false, phoneSignupsOnly: false,
  };
  // Coming from an "open to go" call: start with its activity, date and time.
  const activity = mine.find((a) => a === params.activity);
  const slot = SLOT_KEYS.find((k) => k === params.slot);
  if (activity && slot && typeof params.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.date)) {
    const startTime = SLOTS[slot].starts;
    draft = { ...draft, activity, startDate: params.date, startTime, endTime: `${String(Number(startTime.slice(0, 2)) + 3).padStart(2, "0")}:00` };
  }
  const copying = source && canManage(viewer, source.event) && mine.includes(source.event.activity);
  if (copying) {
    const d = draftOf(source.event);
    const startDate = nextSameWeekday(d.startDate, today);
    const nights = d.endDate ? Math.round((Date.parse(d.endDate) - Date.parse(d.startDate)) / 86_400_000) : 0;
    draft = { ...d, showPhone: d.showPhone && source.event.leaderId === me.id, duplicatedFrom: source.event.id, startDate, endDate: nights ? addDays(startDate, nights) : "" };
  }
  return (
    <>
      <h1 className="text-3xl font-bold">{copying ? `Duplicate “${source.event.title}”` : "Post an event"}</h1>
      <p className="mt-2 mb-6 max-w-prose text-ink-soft">{copying ? "Everything but the sign-ups is copied. We guessed the same weekday; check the date." : "Your group leader reviews it, then it goes on the calendar."}</p>
      <EventForm draft={draft} activities={mine} submitLabel="Send for review" phone={me.phone} />
    </>
  );
}
