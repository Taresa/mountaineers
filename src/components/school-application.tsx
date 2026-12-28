"use client";

import { useState } from "react";
import { applyToSchool, decideSchoolApplication, withdrawApplication } from "@/app/school-actions";
import { useAction } from "./action-form";

export function ApplyForm({ slug }: { slug: string }) {
  const { pending, run, message } = useAction();
  const [note, setNote] = useState("");
  return (
    <form className="mt-3" onSubmit={(e) => { e.preventDefault(); run(() => applyToSchool(slug, note)); }}>
      <label className="block font-semibold">Anything the school leader should know? <span className="font-normal text-muted">(optional)</span>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={3} className="field mt-1" />
      </label>
      <button type="submit" disabled={pending} className="btn btn-primary mt-3">{pending ? "Sending…" : "Apply"}</button>
      <p className="mt-2 text-sm text-muted">This is a public demo, so share nothing personal.</p>
      {message}
    </form>
  );
}

export function WithdrawButton({ slug }: { slug: string }) {
  const { pending, run, message } = useAction();
  return <><button type="button" disabled={pending} onClick={() => run(() => withdrawApplication(slug))} className="btn btn-outline mt-3">Withdraw</button>{message}</>;
}

export function DecideButtons({ id, name, status }: { id: number; name: string; status: string }) {
  const { pending, run, message } = useAction();
  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "accepted" && <button type="button" disabled={pending} onClick={() => run(() => decideSchoolApplication(id, "accepted"))} className="btn btn-primary">Accept<span className="sr-only"> {name}</span></button>}
      {status !== "declined" && <button type="button" disabled={pending} onClick={() => run(() => decideSchoolApplication(id, "declined"))} className="btn btn-outline">Not this time<span className="sr-only"> for {name}</span></button>}
      {message}
    </div>
  );
}
