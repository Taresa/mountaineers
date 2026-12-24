"use client";

import { useState, useSyncExternalStore } from "react";
import { addGuest, cancelEvent, cancelSignUp, decideApplication, decideRequest, moveOnWaitlist, recordPaperWaiver, removeGuest, reviewEvent, signGuestWaiver, signUp, signUpGuest, signWaiver } from "@/app/actions";
import type { Registration } from "@/lib/activities";
import { RELEASE_POINTS } from "@/lib/membership";
import type { WaiverInput } from "@/lib/waiver";
import { Decide, useAction } from "./action-form";

type OneClick = { name: string; emergencyName: string; emergencyPhone: string };
/** The click is the signature, so what it signs is spelled out beside the button. */
const signed = (p: OneClick): WaiverInput => ({ emergencyName: p.emergencyName, emergencyPhone: p.emergencyPhone, agreed: true, signature: p.name });

function WhatItSigns({ person }: { person: OneClick }) {
  return (
    <div className="mt-2 text-sm text-ink-soft">
      <p>Signs as {person.name}: I&apos;m 18 or older and agree to the trip waiver. Emergency contact: {person.emergencyName}, {person.emergencyPhone}.</p>
      <details className="mt-1"><summary className="cursor-pointer font-semibold text-brand-strong">Read the waiver</summary><ul className="mt-1 list-disc space-y-1 pl-5">{RELEASE_POINTS.map((point) => <li key={point}>{point}</li>)}</ul><p className="mt-1">Written for this demo. It isn&apos;t a legal document.</p></details>
    </div>
  );
}

export function SignUp({ eventId, status, full, approval, oneClick, guestName }: { eventId: number; status: Registration | null; full: boolean; approval: boolean; oneClick: OneClick | null; guestName?: string }) {
  const { pending, run, message } = useAction();
  const [note, setNote] = useState("");
  if (status === "declined") return <p className="font-medium">The leader couldn&apos;t fit you in this time.</p>;
  if (status && status !== "cancelled" && status !== "leading") {
    const text = { attending: "You're going.", requested: "Your request is with the leader.", waitlist: "You're on the waitlist. If a spot opens, you'll be moved up in order." }[status];
    return (
      <div>
        <p className="text-lg font-bold">{text}</p>
        <button type="button" disabled={pending} onClick={() => run(() => cancelSignUp(eventId))} className="btn btn-outline mt-3 w-full">{status === "attending" ? "I can't make it" : "Withdraw"}</button>
        {guestName && <p className="mt-2 text-sm text-ink-soft">This also removes your guest, {guestName}.</p>}
        {message}
      </div>
    );
  }
  const action = approval ? "Ask to join" : full ? "Join the waitlist" : "Sign me up";
  return (
    <form onSubmit={(e) => { e.preventDefault(); run(() => signUp(eventId, note, oneClick && signed(oneClick))); }}>
      <label className="block text-sm font-medium">Note to the leader (optional)
        <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={2} className="field mt-1" />
      </label>
      <button type="submit" disabled={pending} className="btn btn-primary mt-3 w-full">{pending ? "Sending…" : oneClick ? `${action} and sign the waiver` : action}</button>
      {oneClick && <><WhatItSigns person={oneClick} /><button type="button" disabled={pending} onClick={() => run(() => signUp(eventId, note))} className="btn btn-outline mt-2 w-full">{action}, sign on paper</button></>}
      {message}
    </form>
  );
}

const NO_WAIVER: WaiverInput = { emergencyName: "", emergencyPhone: "", agreed: false, signature: "" };

function TextInput({ label, value, set, type = "text", max = 100 }: { label: string; value: string; set: (v: string) => void; type?: string; max?: number }) {
  return (
    <label className="block text-sm font-medium">{label}
      <input type={type} value={value} onChange={(e) => set(e.target.value)} maxLength={max} className="field mt-1" />
    </label>
  );
}

function Check({ checked, set, label }: { checked: boolean; set: (v: boolean) => void; label: string }) {
  return <label className="flex min-h-9 cursor-pointer items-start gap-2.5 text-sm font-medium"><input type="checkbox" autoComplete="off" checked={checked} onChange={(e) => set(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-brand" />{label}</label>;
}

function WaiverFields({ value, set }: { value: WaiverInput; set: (v: WaiverInput) => void }) {
  return (
    <fieldset className="space-y-3 rounded-lg bg-sunken p-3">
      <legend className="sr-only">Trip waiver</legend>
      <p className="font-bold">Trip waiver</p>
      <ul className="list-disc space-y-1 pl-5 text-sm">{RELEASE_POINTS.map((point) => <li key={point}>{point}</li>)}</ul>
      <p className="text-sm text-muted">Written for this demo. It isn&apos;t a legal document.</p>
      <TextInput label="Emergency contact name" value={value.emergencyName} set={(emergencyName) => set({ ...value, emergencyName })} />
      <TextInput label="Emergency contact phone" type="tel" value={value.emergencyPhone} set={(emergencyPhone) => set({ ...value, emergencyPhone })} />
      <p className="text-sm text-muted">Give someone who won&apos;t be on the trip with you.</p>
      <Check checked={value.agreed} set={(agreed) => set({ ...value, agreed })} label="I'm 18 or older, and I've read this and agree to it." />
      <TextInput label="Type your full name to sign" value={value.signature} set={(signature) => set({ ...value, signature })} />
    </fieldset>
  );
}

export function PaperWaiverButton({ eventId, memberId, name, received }: { eventId: number; memberId: number; name: string; received: boolean }) {
  const { pending, run, message } = useAction();
  return (
    <div className="mt-2">
      <button type="button" disabled={pending} onClick={() => run(() => recordPaperWaiver(eventId, memberId, !received))} className="btn btn-outline">{received ? "Undo paper waiver" : "Paper waiver received"}<span className="sr-only"> for {name}</span></button>
      {message}
    </div>
  );
}

/** Where a signed-up member stands on the trip waiver, and the form to sign it. */
export function MemberWaiver({ eventId, signedOn, paper, minor, contact, name }: { eventId: number; signedOn: string | null; paper: boolean; minor: boolean; contact: { emergencyName: string; emergencyPhone: string }; name: string }) {
  const { pending, run, message } = useAction();
  const [open, setOpen] = useState(false);
  const [waiver, setWaiver] = useState<WaiverInput>({ ...NO_WAIVER, ...contact });
  if (signedOn) return <p role="status" className="mt-4 font-bold"><span aria-hidden>✅ </span>Waiver complete, {paper ? "signed on paper and recorded" : "signed"} {signedOn}.</p>;
  if (minor) return <p className="mt-4 text-sm text-ink-soft">Under 18? Sign the trip waiver on paper with a parent or guardian.</p>;
  return (
    <div className="mt-4 rounded-lg bg-glow-soft p-3">
      <p className="font-bold text-glow-ink">Waiver needed</p>
      <p className="text-sm text-glow-ink">Sign it now, or on paper at the meeting spot.</p>
      {!open && contact.emergencyName && contact.emergencyPhone ? (
        <>
          <button type="button" disabled={pending} onClick={() => run(() => signWaiver(eventId, signed({ name, ...contact })))} className="btn btn-primary mt-2 w-full">{pending ? "Sending…" : "Sign the waiver"}</button>
          <WhatItSigns person={{ name, ...contact }} />
          <button type="button" onClick={() => setOpen(true)} className="mt-1 cursor-pointer text-sm font-semibold text-brand-strong underline">Use a different contact</button>
          <p>{message}</p>
        </>
      ) : !open ? <button type="button" onClick={() => setOpen(true)} className="btn btn-primary mt-2 w-full">Sign the waiver</button> : (
        <form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => signWaiver(eventId, waiver)); }}>
          <WaiverFields value={waiver} set={setWaiver} />
          <button type="submit" disabled={pending} className="btn btn-primary w-full">{pending ? "Sending…" : "Sign the waiver"}</button>
          {message}
        </form>
      )}
    </div>
  );
}

export type PlusOneGuest = { name: string; status: Registration; signed: boolean; token: string };

/** A member's one guest: add them, copy their waiver link, or take them off. */
export function PlusOne({ eventId, guest, full }: { eventId: number; guest: PlusOneGuest | null; full: boolean }) {
  const { pending, run, message } = useAction();
  const [open, setOpen] = useState(false);
  const [person, setPerson] = useState({ firstName: "", lastName: "", email: "" });
  const [copied, setCopied] = useState(false);
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");
  const field = (key: keyof typeof person, label: string, type?: string) => <TextInput label={label} type={type} value={person[key]} set={(v) => setPerson({ ...person, [key]: v })} />;
  if (guest) {
    const link = `${origin}/waiver/${guest.token}`;
    const state = { attending: "Going", requested: "Waiting for the leader", waitlist: "On the waitlist", declined: "The leader couldn't fit them in", cancelled: "Removed", leading: "Leading" }[guest.status];
    return (
      <div className="mt-4 rounded-lg bg-sunken p-3">
        <p className="font-bold">Your guest: {guest.name}</p>
        <p className="text-sm">{state}. {guest.signed ? "Waiver signed." : "Waiver not signed yet."}</p>
        {!guest.signed && guest.status !== "declined" && (
          <>
            <label className="mt-2 block text-sm font-medium">Their private waiver link
              <input readOnly value={link} onFocus={(e) => e.target.select()} className="field mt-1" />
            </label>
            <button type="button" onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true), () => setCopied(false))} className="btn btn-primary mt-2 w-full">{copied ? "Link copied" : "Copy link"}</button>
            <p className="mt-1 text-sm text-muted">Text or email it to them yourself. Under 18s sign on paper with a parent or guardian.</p>
          </>
        )}
        <button type="button" disabled={pending} onClick={() => run(() => removeGuest(eventId))} className="btn btn-outline mt-2 w-full">Remove guest</button>
        {message}
      </div>
    );
  }
  if (!open) return <><button type="button" onClick={() => setOpen(true)} className="btn btn-outline mt-4 w-full">Add a guest</button>{message}</>;
  return (
    <form className="mt-4 space-y-3 rounded-lg bg-sunken p-3" onSubmit={(e) => { e.preventDefault(); run(() => addGuest(eventId, person)); }}>
      <p className="font-bold">Add a guest</p>
      {field("firstName", "Guest's first name")}
      {field("lastName", "Guest's last name")}
      {field("email", "Guest's email", "email")}
      <p className="text-sm text-muted">{full ? "The event is full, so your guest joins the waitlist." : "Your guest takes one spot."} This is a demo, so use made-up details.</p>
      <button type="submit" disabled={pending} className="btn btn-primary w-full">{pending ? "Sending…" : "Add guest"}</button>
      {message}
    </form>
  );
}

/** The form behind a guest's private link. */
export function GuestWaiver({ token, contact }: { token: string; contact?: string }) {
  const { pending, run, message } = useAction();
  const [waiver, setWaiver] = useState<WaiverInput>(NO_WAIVER);
  return (
    <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => signGuestWaiver(token, waiver)); }}>
      <p className="text-sm">Sign with your name as it appears here{contact ? `: ${contact}` : ""}.</p>
      <WaiverFields value={waiver} set={setWaiver} />
      <button type="submit" disabled={pending} className="btn btn-primary w-full">{pending ? "Sending…" : "Sign the waiver"}</button>
      {message}
    </form>
  );
}

export function GuestSignUp({ eventId, full, approval }: { eventId: number; full: boolean; approval: boolean }) {
  const { pending, run, message } = useAction();
  const [guest, setGuest] = useState({ firstName: "", lastName: "", email: "", note: "" });
  const [signNow, setSignNow] = useState(false);
  const [waiver, setWaiver] = useState<WaiverInput>(NO_WAIVER);
  const field = (key: keyof typeof guest, label: string, type?: string) => <TextInput label={label} type={type} max={key === "note" ? 300 : 100} value={guest[key]} set={(v) => setGuest({ ...guest, [key]: v })} />;
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => signUpGuest(eventId, guest, signNow ? waiver : null)); }}>
      <p className="font-medium">Open to the public. Register as a guest.</p>
      {field("firstName", "First name")}
      {field("lastName", "Last name")}
      {field("email", "Email", "email")}
      {field("note", "Note to the leader (optional)")}
      <Check checked={signNow} set={setSignNow} label="Sign the trip waiver now" />
      {signNow ? (
        <>
          <WaiverFields value={waiver} set={setWaiver} />
          <p className="text-sm text-muted">Under 18? Sign on paper with a parent or guardian.</p>
        </>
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

export function WaitlistOrder({ id, name, first, last }: { id: number; name: string; first: boolean; last: boolean }) {
  const { pending, run, message } = useAction();
  const move = (direction: "up" | "down", disabled: boolean) => (
    <button type="button" disabled={pending || disabled} onClick={() => run(() => moveOnWaitlist(id, direction))} className="btn btn-outline">Move {direction}<span className="sr-only"> {name}</span></button>
  );
  return <div className="flex flex-wrap gap-2">{move("up", first)}{move("down", last)}{message}</div>;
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
