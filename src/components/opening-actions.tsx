"use client";

import { useState } from "react";
import { addOpening, callLeaders, removeOpening } from "@/app/actions";
import { ACTIVITIES } from "@/lib/activities";
import { OPENING_ACTIVITIES, SLOT_KEYS, SLOTS, type Slot } from "@/lib/openings";
import { useAction } from "./action-form";

export function OpeningForm({ today, last }: { today: string; last: string }) {
  const { pending, run, message } = useAction();
  const [slot, setSlot] = useState<Slot>({ activity: OPENING_ACTIVITIES[0], date: "", slot: "morning" });
  return (
    <form className="card mt-6 p-5" onSubmit={(e) => { e.preventDefault(); run(() => addOpening(slot)); }}>
      <h2 className="text-xl font-bold">I&apos;m open to going</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        <label className="block font-semibold">Activity
          <select value={slot.activity} onChange={(e) => setSlot({ ...slot, activity: e.target.value as Slot["activity"] })} className="field mt-1">{OPENING_ACTIVITIES.map((a) => <option key={a} value={a}>{ACTIVITIES[a].label}</option>)}</select>
        </label>
        <label className="block font-semibold">Date
          <input type="date" required min={today} max={last} value={slot.date} onChange={(e) => setSlot({ ...slot, date: e.target.value })} className="field mt-1" />
        </label>
        <label className="block font-semibold">Time
          <select value={slot.slot} onChange={(e) => setSlot({ ...slot, slot: e.target.value as Slot["slot"] })} className="field mt-1">{SLOT_KEYS.map((k) => <option key={k} value={k}>{SLOTS[k].label}</option>)}</select>
        </label>
        <button type="submit" disabled={pending} className="btn btn-primary">{pending ? "Adding…" : "Add my name"}</button>
      </div>
      <p className="mt-2 text-sm text-muted">Other members see your name. It isn&apos;t a sign-up for anything.</p>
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
