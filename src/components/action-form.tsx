"use client";

import { useState, useTransition, type ReactNode } from "react";
import type { Result } from "@/app/actions";

/** Runs a server action from a button and shows what went wrong, if anything. */
export function useAction() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<Result | null>(null);
  const run = (fn: () => Promise<Result>) => start(async () => setResult(await fn()));
  const message = <span role="status" className={result?.ok ? "font-medium text-brand-strong" : "font-medium text-glow-ink"}>{!pending && result && (result.ok ? result.message : result.error)}</span>;
  return { pending, run, message };
}

/** Approve, or send back with a reason. Used for events and membership applications. */
export function Decide({ approve, sendBack, approveLabel, children }: { approve: () => Promise<Result>; sendBack: (note: string) => Promise<Result>; approveLabel: string; children?: ReactNode }) {
  const { pending, run, message } = useAction();
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  return (
    <div className="mt-4">
      {asking && (
        <label className="mb-3 block font-medium">What needs to change?
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={2} className="field mt-1" autoFocus />
        </label>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {!asking && <button type="button" disabled={pending} onClick={() => run(approve)} className="btn btn-primary">{approveLabel}</button>}
        {asking ? (
          <>
            <button type="button" disabled={pending || !note.trim()} onClick={() => run(() => sendBack(note))} className="btn btn-primary">Send back</button>
            <button type="button" onClick={() => setAsking(false)} className="btn btn-outline">Never mind</button>
          </>
        ) : <button type="button" disabled={pending} onClick={() => setAsking(true)} className="btn btn-outline">Send back</button>}
        {children}
        {message}
      </div>
    </div>
  );
}
