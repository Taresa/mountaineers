"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { saveEvent, type EventFormState } from "@/app/actions";
import { ACTIVITIES, KINDS, type ActivityKey } from "@/lib/activities";
import { PhoneHelp } from "./phone-help";
import { rememberOpened } from "./last-search";
import { LevelsLink } from "./levels-link";

export type EventDraft = {
  id?: number; duplicatedFrom?: number; title: string; activity: ActivityKey; kind: string; level: string; startDate: string; startTime: string; endDate: string; endTime: string;
  area: string; location: string; miles: string; gainFt: string; capacity: string; mode: "open" | "approval"; isPublic: boolean; openSignup: boolean; description: string; parking: string; permit: string; essentials: boolean; gear: string; showPhone: boolean; phoneSignupsOnly: boolean;
};

/** `phone` is the number of whoever is posting; leave it out when someone else is editing their event. */
export function EventForm({ draft: d, activities, submitLabel, phone }: { draft: EventDraft; activities: ActivityKey[]; submitLabel: string; phone?: string }) {
  const [state, submit, pending] = useActionState<EventFormState, FormData>(saveEvent, { errors: {} });
  const [activity, setActivity] = useState(d.activity);
  const form = useRef<HTMLFormElement>(null);
  const levels = ACTIVITIES[activity].levels;
  // "Back to events" from the saved event should go to the results, not back into this form.
  useEffect(() => rememberOpened(null), []);
  useEffect(() => { if (Object.keys(state.errors).length) form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid] input')?.focus(); }, [state]);

  const field = (name: string, label: string, control: (p: { id: string; name: string; className: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode, hint?: string) => {
    const error = state.errors[name];
    return (
      <div className="min-w-0">
        <label htmlFor={name} className="mb-1 block font-semibold">{label}</label>
        {control({ id: name, name, className: "field", "aria-invalid": !!error, "aria-describedby": error || hint ? `${name}-help` : undefined })}
        {(error || hint) && <p id={`${name}-help`} className={`mt-1 text-sm ${error ? "font-medium text-[#b3261e]" : "text-muted"}`}>{error ?? hint}</p>}
      </div>
    );
  };
  const audience = (name: string, label: string, open: boolean, hint: string) => {
    const error = state.errors[name];
    return (
      <fieldset data-invalid={error ? true : undefined}>
        <legend className="mb-1 font-semibold">{label}</legend>
        <div className="flex flex-wrap gap-x-6">
          {[["members", "Members only"], ["public", "The public"]].map(([value, text]) => (
            <label key={value} className="flex min-h-11 items-center gap-2.5"><input type="radio" name={name} value={value} defaultChecked={(value === "public") === open} className="size-5 accent-brand" />{text}</label>
          ))}
        </div>
        <p className={`text-sm ${error ? "font-medium text-[#b3261e]" : "text-muted"}`}>{error ?? hint}</p>
      </fieldset>
    );
  };
  const section = "card space-y-5 p-5 sm:p-6";
  return (
    // Submitted by hand, because a form's own action would clear every field after a validation error.
    <form ref={form} noValidate className="max-w-3xl space-y-5" onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => submit(data)); }}>
      {d.id && <input type="hidden" name="id" value={d.id} />}
      {d.duplicatedFrom && <input type="hidden" name="duplicatedFrom" value={d.duplicatedFrom} />}
      <section className={section}>
        <h2 className="text-xl font-bold">The plan</h2>
        {field("title", "Title", (p) => <input {...p} defaultValue={d.title} maxLength={100} />)}
        <div className="grid gap-5 sm:grid-cols-3">
          {field("activity", "Activity", (p) => <select {...p} value={activity} onChange={(e) => setActivity(e.target.value as ActivityKey)}>{activities.map((a) => <option key={a} value={a}>{ACTIVITIES[a].label}</option>)}</select>)}
          {field("kind", "Type", (p) => <select {...p} defaultValue={d.kind}>{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>)}
          {levels ? field("level", "Difficulty", (p) => <select {...p} defaultValue={d.level}><option value="">Choose…</option>{levels.map((l, i) => <option key={l} value={i + 1}>{l}</option>)}</select>) : <input type="hidden" name="level" value="" />}
        </div>
        {levels && <p><LevelsLink activity={activity} newTab /></p>}
        {field("description", "Description", (p) => <textarea {...p} defaultValue={d.description} rows={4} maxLength={2000} />, "What the day is like, the pace, and who it suits.")}
      </section>
      <section className={section}>
        <h2 className="text-xl font-bold">When and where</h2>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          {field("startDate", "Starts", (p) => <input {...p} type="date" defaultValue={d.startDate} />)}
          {field("startTime", "At", (p) => <input {...p} type="time" defaultValue={d.startTime} />)}
          {field("endDate", "Ends", (p) => <input {...p} type="date" defaultValue={d.endDate} />, "Blank for the same day")}
          {field("endTime", "At", (p) => <input {...p} type="time" defaultValue={d.endTime} />)}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {field("area", "Area", (p) => <input {...p} defaultValue={d.area} maxLength={60} />, "Anyone with the link sees this.")}
          {field("location", "Meeting spot", (p) => <input {...p} defaultValue={d.location} maxLength={120} />)}
          {field("miles", "Distance in miles", (p) => <input {...p} inputMode="decimal" defaultValue={d.miles} />, "Optional")}
          {field("gainFt", "Climbing in feet", (p) => <input {...p} inputMode="numeric" defaultValue={d.gainFt} />, "Optional")}
          {field("parking", "Parking notes", (p) => <input {...p} defaultValue={d.parking} maxLength={300} />, "Optional")}
          {field("permit", "Permit needed", (p) => <input {...p} defaultValue={d.permit} maxLength={200} />, "Optional, like Discover Pass")}
        </div>
      </section>
      <section className={section}>
        <h2 className="text-xl font-bold">Sign-ups</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {field("capacity", "Spots", (p) => <input {...p} type="number" min={1} max={200} defaultValue={d.capacity} />, "Not counting you")}
          {field("mode", "Who can sign up", (p) => <select {...p} defaultValue={d.mode}><option value="open">Any member, until it&apos;s full</option><option value="approval">I approve each person</option></select>)}
        </div>
        {phone !== undefined && (phone ? (
          <div>
            <label className="flex items-center gap-2.5 font-semibold"><input type="checkbox" name="showPhone" defaultChecked={d.showPhone} className="size-5 accent-brand" />Show my phone number on this event</label>
            <PhoneHelp />
            <p className="text-sm text-muted">Members can select a button to see {phone}, until the event ends.</p>
            <label className="mt-2 ml-7 flex items-center gap-2.5"><input type="checkbox" name="phoneSignupsOnly" defaultChecked={d.phoneSignupsOnly} className="size-5 accent-brand" />Only people with a spot can see it</label>
          </div>
        ) : <p className="text-sm text-muted">To offer your phone number on this event, first add it to <a href="/profile" className="text-brand-strong underline">your profile</a>.</p>)}
        {audience("view", "Who can view it?", d.isPublic, "Members only: visitors see just the title, date and area.")}
        {audience("signup", "Who can register for it?", d.openSignup, "The public: visitors can register as guests with a name and email.")}
      </section>
      <section className={section}>
        <h2 className="text-xl font-bold">What to bring</h2>
        <label className="flex items-center gap-2.5 font-semibold"><input type="checkbox" name="essentials" defaultChecked={d.essentials} className="size-5 accent-brand" />Include the essentials list</label>
        {field("gear", "Extra items", (p) => <textarea {...p} defaultValue={d.gear} rows={4} />, "One per line")}
      </section>
      <div className="flex flex-wrap items-center gap-3"><button type="submit" disabled={pending} className="btn btn-primary">{pending ? "Saving…" : submitLabel}</button><p role="status" className="font-medium text-glow-ink">{!pending && state.message}</p></div>
    </form>
  );
}
