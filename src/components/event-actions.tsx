"use client";

import { useState, useSyncExternalStore } from "react";
import { cancelEvent, cancelSignUp, decideApplication, decideRequest, reviewEvent, signUp, signUpGuest } from "@/app/actions";
import type { Registration } from "@/lib/activities";
import { RELEASE_POINTS } from "@/lib/membership";
import type { WaiverInput } from "@/lib/waiver";
import { Decide, useAction } from "./action-form";

export function SignUp({ eventId, status, full, approval }: { eventId: number; status: Registration | null; full: boolean; approval: boolean }) {
  const { pending, run, message } = useAction();
  const [note, setNote] = useState("");
  if (status === "declined") return <p className="font-medium">The leader couldn&apos;t fit you in this time.</p>;
  if (status && status !== "cancelled") {
    const text = { attending: "You're going.", requested: "Your request is with the leader.", waitlist: "You're on the waitlist. If a spot opens, you'll be moved up in order." }[status];
    return (
      <div>
        <p className="text-lg font-bold">{text}</p>
        <button type="button" disabled={pending} onClick={() => run(() => cancelSignUp(eventId))} className="btn btn-outline mt-3 w-full">{status === "attending" ? "I can't make it" : "Withdraw"}</button>
        {message}
      </div>
    );
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); run(() => signUp(eventId, note)); }}>
      <label className="block text-sm font-medium">Note to the leader (optional)
        <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={2} className="field mt-1" />
      </label>
      <button type="submit" disabled={pending} className="btn btn-primary mt-3 w-full">{pending ? "Sending…" : approval ? "Ask to join" : full ? "Join the waitlist" : "Sign me up"}</button>
      {message}
    </form>
  );
}

export function GuestSignUp({ eventId, full, approval }: { eventId: number; full: boolean; approval: boolean }) {
  const { pending, run, message } = useAction();
  const [guest, setGuest] = useState({ firstName: "", lastName: "", email: "", note: "" });
  const [signNow, setSignNow] = useState(false);
  const [waiver, setWaiver] = useState<WaiverInput>({ emergencyName: "", emergencyPhone: "", agreed: false, signature: "" });
  const input = (label: string, value: string, set: (v: string) => void, type = "text", max = 100) => (
    <label className="block text-sm font-medium">{label}
      <input type={type} value={value} onChange={(e) => set(e.target.value)} maxLength={max} className="field mt-1" />
    </label>
  );
  const field = (key: keyof typeof guest, label: string, type?: string) => input(label, guest[key], (v) => setGuest({ ...guest, [key]: v }), type, key === "note" ? 300 : 100);
  const sign = (key: "emergencyName" | "emergencyPhone" | "signature", label: string, type?: string) => input(label, waiver[key], (v) => setWaiver({ ...waiver, [key]: v }), type);
  const check = (checked: boolean, set: (v: boolean) => void, label: string) => (
    <label className="flex min-h-9 cursor-pointer items-start gap-2.5 text-sm font-medium"><input type="checkbox" autoComplete="off" checked={checked} onChange={(e) => set(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-brand" />{label}</label>
  );
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => signUpGuest(eventId, guest, signNow ? waiver : null)); }}>
      <p className="font-medium">Open to the public. Register as a guest.</p>
      {field("firstName", "First name")}
      {field("lastName", "Last name")}
      {field("email", "Email", "email")}
      {field("note", "Note to the leader (optional)")}
      {check(signNow, setSignNow, "Sign the trip waiver now")}
      {signNow ? (
        <fieldset className="space-y-3 rounded-lg bg-sunken p-3">
          <legend className="sr-only">Trip waiver</legend>
          <p className="font-bold">Trip waiver</p>
          <ul className="list-disc space-y-1 pl-5 text-sm">{RELEASE_POINTS.map((point) => <li key={point}>{point}</li>)}</ul>
          <p className="text-sm text-muted">Written for this demo. It isn&apos;t a legal document.</p>
          {sign("emergencyName", "Emergency contact name")}
          {sign("emergencyPhone", "Emergency contact phone", "tel")}
          {check(waiver.agreed, (agreed) => setWaiver({ ...waiver, agreed }), "I'm 18 or older, and I've read this and agree to it.")}
          {sign("signature", "Type your full name to sign")}
          <p className="text-sm text-muted">Under 18? Sign on paper with a parent or guardian.</p>
        </fieldset>
      ) : <p className="text-sm text-muted">Or sign it on paper at the meeting spot.</p>}
      <p className="text-sm text-muted">This is a demo, so use made-up details.</p>
      <button type="submit" disabled={pending} className="btn btn-primary w-full">{pending ? "Sending…" : approval ? "Ask to join" : full ? "Join the waitlist" : "Register"}</button>
      {message}
    </form>
  );
}

export function RequestButtons({ id, name, status }: { id: number; name: string; status: Registration }) {
  const { pending, run, message } = useAction();
  const button = (label: string, to: "attending" | "waitlist" | "declined", primary = false) => (
    <button type="button" disabled={pending} onClick={() => run(() => decideRequest(id, to))} className={`btn ${primary ? "btn-primary" : "btn-outline"}`}>{label}<span className="sr-only"> {name}</span></button>
  );
  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "attending" && button("Approve", "attending", true)}
      {status !== "waitlist" && button("Waitlist", "waitlist")}
      {status !== "declined" && button(status === "attending" ? "Remove" : "Decline", "declined")}
      {message}
    </div>
  );
}

export function CancelEvent({ eventId }: { eventId: number }) {
  const { pending, run, message } = useAction();
  const [sure, setSure] = useState(false);
  if (!sure) return <button type="button" onClick={() => setSure(true)} className="btn btn-outline">Cancel event</button>;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-medium">Cancel it for everyone? This can&apos;t be undone.</span>
      <button type="button" disabled={pending} onClick={() => run(() => cancelEvent(eventId))} className="btn btn-primary">Cancel the event</button>
      <button type="button" onClick={() => setSure(false)} className="btn btn-outline">Keep it</button>
      {message}
    </div>
  );
}

export const ReviewEvent = ({ eventId }: { eventId: number }) => <Decide approveLabel="Approve and publish" approve={() => reviewEvent(eventId, "approved", "")} sendBack={(n) => reviewEvent(eventId, "returned", n)} />;
export const ReviewApplication = ({ id }: { id: number }) => <Decide approveLabel="Approve membership" approve={() => decideApplication(id, "approved", "")} sendBack={(n) => decideApplication(id, "returned", n)} />;

export function Share({ title, path }: { title: string; path: string }) {
  const [done, setDone] = useState("");
  const share = async () => {
    const url = new URL(path, location.origin).href;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setDone("Link copied");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setDone(url);
    }
  };
  return <><button type="button" onClick={share} className="btn btn-outline">Share</button><span role="status" className="text-sm font-medium break-all">{done}</span></>;
}

const PACK_EVENT = "packing-changed";
const subscribe = (fn: () => void) => {
  addEventListener(PACK_EVENT, fn);
  addEventListener("storage", fn);
  return () => { removeEventListener(PACK_EVENT, fn); removeEventListener("storage", fn); };
};

/** A private packing list. The ticks stay on this device and are never sent anywhere. */
export function PackingList({ eventId, groups }: { eventId: number; groups: { name: string; items: string[] }[] }) {
  const key = `packed:${eventId}`;
  const saved = useSyncExternalStore(subscribe, () => { try { return localStorage.getItem(key) ?? "[]"; } catch { return "[]"; } }, () => "[]");
  let packed: string[] = [];
  try { packed = JSON.parse(saved) as string[]; } catch {}
  const toggle = (item: string) => {
    try { localStorage.setItem(key, JSON.stringify(packed.includes(item) ? packed.filter((x) => x !== item) : [...packed, item])); } catch {}
    dispatchEvent(new Event(PACK_EVENT));
  };
  const all = groups.flatMap((g) => g.items);
  return (
    <div>
      <p className="text-ink-soft">{all.filter((i) => packed.includes(i)).length} of {all.length} packed. Only you can see this.</p>
      <div className="mt-3 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {groups.map((g) => (
          <fieldset key={g.name}>
            <legend className="mb-1 font-bold">{g.name}</legend>
            {g.items.map((item) => <label key={item} className="flex min-h-9 cursor-pointer items-center gap-2.5"><input type="checkbox" autoComplete="off" checked={packed.includes(item)} onChange={() => toggle(item)} className="size-5 shrink-0 accent-brand" /><span className={packed.includes(item) ? "text-muted line-through" : ""}>{item}</span></label>)}
          </fieldset>
        ))}
      </div>
    </div>
  );
}
