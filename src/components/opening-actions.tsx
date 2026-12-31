"use client";

import { useState } from "react";
import { addOpening, callLeaders, removeOpening } from "@/app/actions";
import { ACTIVITIES } from "@/lib/activities";
import { OPENING_ACTIVITIES, SLOT_KEYS, SLOTS, type Slot } from "@/lib/openings";
import { useAction } from "./action-form";
import { LevelsLink } from "./levels-link";

export function OpeningForm({ today, last }: { today: string; last: string }) {
  const { pending, run, message } = useAction();
  const [slot, setSlot] = useState<Slot>({ activity: OPENING_ACTIVITIES[0], date: "", slot: "morning" });
  const [place, setPlace] = useState("");
  const [level, setLevel] = useState(0);
  const [note, setNote] = useState("");
  const levels = ACTIVITIES[slot.activity].levels;
  return (
    <form className="card mt-6 p-5" onSubmit={(e) => { e.preventDefault(); run(() => addOpening({ ...slot, place, level: levels ? level : 0, note })); }}>
      <h2 className="text-xl font-bold">Ask for a trip or event</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-3 sm:items-end">
        <label className="block font-semibold">Activity
          <select value={slot.activity} onChange={(e) => setSlot({ ...slot, activity: e.target.value as Slot["activity"] })} className="field mt-1">{OPENING_ACTIVITIES.map((a) => <option key={a} value={a}>{ACTIVITIES[a].label}</option>)}</select>
        </label>
        <label className="block font-semibold">Date
          <input type="date" required min={today} max={last} value={slot.date} onChange={(e) => setSlot({ ...slot, date: e.target.value })} className="field mt-1" />
        </label>
        <label className="block font-semibold">Time
          <select value={slot.slot} onChange={(e) => setSlot({ ...slot, slot: e.target.value as Slot["slot"] })} className="field mt-1">{SLOT_KEYS.map((k) => <option key={k} value={k}>{SLOTS[k].label}</option>)}</select>
        </label>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block font-semibold">Where <span className="font-normal text-muted">(optional)</span>
          <input value={place} onChange={(e) => setPlace(e.target.value)} maxLength={80} className="field mt-1" />
        </label>
        {levels && (
          <label className="block font-semibold">Difficulty
            <select value={level} onChange={(e) => setLevel(Number(e.target.value))} className="field mt-1"><option value={0}>Any</option>{levels.map((l, i) => <option key={l} value={i + 1}>{l}</option>)}</select>
          </label>
        )}
        {levels && <p className="sm:col-span-2"><LevelsLink activity={slot.activity} newTab /></p>}
        <label className="block font-semibold sm:col-span-2">What you have in mind <span className="font-normal text-muted">(optional)</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={2} className="field mt-1" />
        </label>
      </div>
      <button type="submit" disabled={pending} className="btn btn-primary mt-4">{pending ? "Adding…" : "Add my name"}</button>
      <p className="mt-2 text-sm text-muted">Other members see your name and what you write. It isn&apos;t a sign-up for anything. This is a public demo, so share nothing personal.</p>
      {message}
    </form>
  );
}

export function NameToggle({ slot, mine, what }: { slot: Slot; mine: boolean; what: string }) {
  const { pending, run, message } = useAction();
  return (
    <>
      <button type="button" disabled={pending} onClick={() => run(() => (mine ? removeOpening : addOpening)(slot))} className={`btn ${mine ? "btn-outline" : "btn-primary"}`}>{mine ? "Take my name off" : "Add my name"}<span className="sr-only"> for {what}</span></button>
      {message}
    </>
  );
}

export function CallButton({ slot, label, what }: { slot: Slot; label: string; what: string }) {
  const { pending, run, message } = useAction();
  return (
    <>
      <button type="button" disabled={pending} onClick={() => run(() => callLeaders(slot))} className="btn btn-glow">{pending ? "Sending…" : label}<span className="sr-only"> about {what}</span></button>
      {message}
    </>
  );
}
