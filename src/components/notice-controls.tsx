"use client";

import { setApplications, setElection, setTopic } from "@/app/notice-actions";
import { useAction } from "./action-form";

export function TopicSwitch({ target, on, label, hint }: { target: string; on: boolean; label: string; hint?: string }) {
  const { pending, run, message } = useAction();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0 flex-1"><p className="font-semibold">{label}</p>{hint && <p className="text-sm text-muted">{hint}</p>}{message}</div>
      <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={pending} onClick={() => run(() => setTopic(target, !on))} className={`btn min-w-20 ${on ? "btn-primary" : "btn-outline"}`}>{on ? "On" : "Off"}</button>
    </div>
  );
}

export function ApplicationsButton({ slug, open }: { slug: string; open: boolean }) {
  const { pending, run, message } = useAction();
  return <><button type="button" disabled={pending} onClick={() => run(() => setApplications(slug, !open))} className={open ? "btn btn-outline" : "btn btn-primary"}>{open ? "Close applications" : "Open applications"}</button>{message}</>;
}

export function ElectionForm({ date }: { date: string | null }) {
  const { pending, run, message } = useAction();
  return (
    <form className="mt-3 flex flex-wrap items-end gap-2" action={(data) => run(() => setElection(String(data.get("date") ?? "")))}>
      <label className="font-semibold">Election date<input type="date" name="date" required defaultValue={date ?? ""} className="field mt-1" /></label>
      <button type="submit" disabled={pending} className="btn btn-primary">Announce</button>
      {date && <button type="button" disabled={pending} onClick={() => run(() => setElection(""))} className="btn btn-outline">Take down</button>}
      {message}
    </form>
  );
}
