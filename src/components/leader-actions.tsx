"use client";

import { useState } from "react";
import { setActivityLeader, setCoLeader, setGroupHead } from "@/app/actions";
import type { ActivityKey, GroupKey } from "@/lib/activities";
import { useAction } from "./action-form";

type Kind = "co-leader" | "group" | "activity";
const save = (kind: Kind, target: string, memberId: number, add: boolean) =>
  kind === "co-leader" ? setCoLeader(Number(target), memberId, add) : kind === "group" ? setGroupHead(target as GroupKey, memberId, add) : setActivityLeader(target as ActivityKey, memberId, add);

export function RemovePerson({ kind, target, memberId, name, from }: { kind: Kind; target: string; memberId: number; name: string; from: string }) {
  const { pending, run, message } = useAction();
  return (
    <>
      <button type="button" disabled={pending} onClick={() => run(() => save(kind, target, memberId, false))} className="btn btn-outline">Remove<span className="sr-only"> {name} from {from}</span></button>
      {message}
    </>
  );
}

export const CoLeaderRemove = ({ eventId, memberId, name }: { eventId: number; memberId: number; name: string }) => <RemovePerson kind="co-leader" target={String(eventId)} memberId={memberId} name={name} from="this event" />;

export function AddPerson({ kind, target, label, people, suggestedLabel }: { kind: Kind; target: string; label: string; people: { id: number; name: string; suggested?: boolean }[]; suggestedLabel?: string }) {
  const { pending, run, message } = useAction();
  const [chosen, setChosen] = useState("");
  const options = (list: typeof people) => list.map((p) => <option key={p.id} value={p.id}>{p.name}</option>);
  const suggested = people.filter((p) => p.suggested);
  return (
    <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); run(() => save(kind, target, Number(chosen), true)); setChosen(""); }}>
      <label className="min-w-0 flex-1 text-sm font-semibold">{label}
        <select value={chosen} onChange={(e) => setChosen(e.target.value)} className="field mt-1">
          <option value="">Choose a member…</option>
          {suggested.length > 0 ? <><optgroup label={suggestedLabel}>{options(suggested)}</optgroup><optgroup label="Other members">{options(people.filter((p) => !p.suggested))}</optgroup></> : options(people)}
        </select>
      </label>
      <button type="submit" disabled={pending || !chosen} className="btn btn-primary">Add</button>
      {message}
    </form>
  );
}
