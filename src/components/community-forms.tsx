"use client";

import { useState, useTransition } from "react";
import { checkPartners, decideListings, volunteer, withdraw, type CheckResult } from "@/app/community-actions";
import { useAction } from "./action-form";

export function VolunteerForm({ goal, roles, mine }: { goal: string; roles: string[]; mine: { role: string; note: string } | null }) {
  const { pending, run, message } = useAction();
  const [role, setRole] = useState(mine?.role ?? roles[0]);
  const [note, setNote] = useState(mine?.note ?? "");
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => volunteer(goal, role, note)); }}>
      {mine && <p className="font-bold">You&apos;ve offered to help.</p>}
      <label className="block text-sm font-semibold">How I&apos;d like to help<select value={role} onChange={(e) => setRole(e.target.value)} className="field mt-1">{roles.map((r) => <option key={r}>{r}</option>)}</select></label>
      <label className="block text-sm font-semibold">Note (optional)<textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={2} className="field mt-1" /></label>
      <button type="submit" disabled={pending} className="btn btn-primary w-full">{mine ? "Update my offer" : "I'm interested"}</button>
      {mine && <button type="button" disabled={pending} onClick={() => run(() => withdraw(goal))} className="btn btn-outline w-full">Withdraw</button>}
      {message}
    </form>
  );
}

export function CheckPartners() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<CheckResult | null>(null);
  return (
    <div>
      <button type="button" disabled={pending} onClick={() => start(async () => setResult(await checkPartners()))} className="btn btn-primary">{pending ? "Checking, this can take a minute…" : "Check partner sites now"}</button>
      <div role="status">
        {result && !result.ok && <p className="mt-3 font-medium text-glow-ink">{result.error}</p>}
        {result?.ok && <ul className="mt-3 space-y-1 text-sm">{result.report.map((r) => <li key={r.name}><span className="font-semibold">{r.name}:</span> {r.note}</li>)}</ul>}
      </div>
    </div>
  );
}

export function ListingButtons({ ids, published, label }: { ids: number[]; published?: boolean; label: string }) {
  const { pending, run, message } = useAction();
  return (
    <div className="flex flex-wrap items-center gap-2">
      {!published && <button type="button" disabled={pending} onClick={() => run(() => decideListings(ids, true))} className="btn btn-primary">Publish<span className="sr-only"> {label}</span></button>}
      <button type="button" disabled={pending} onClick={() => run(() => decideListings(ids, false))} className="btn btn-outline">Remove<span className="sr-only"> {label}</span></button>
      {message}
    </div>
  );
}
