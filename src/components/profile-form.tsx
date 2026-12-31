"use client";

import { useState } from "react";
import { saveProfile } from "@/app/actions";
import type { Member } from "@/db/schema";
import { ACTIVITIES, ACTIVITY_KEYS, type ActivityKey, type Levels } from "@/lib/activities";
import { DirectoryHelp } from "./directory-help";
import { PhoneHelp } from "./phone-help";
import { useAction } from "./action-form";
import { LevelsLink } from "./levels-link";

export function ProfileForm({ member }: { member: Pick<Member, "bio" | "displayName" | "phone" | "emergencyName" | "emergencyPhone" | "hidden" | "interests" | "levels"> }) {
  const [bio, setBio] = useState(member.bio);
  const [displayName, setDisplayName] = useState(member.displayName);
  const [phone, setOwnPhone] = useState(member.phone);
  const [hidden, setHidden] = useState(member.hidden);
  const [emergencyName, setName] = useState(member.emergencyName);
  const [emergencyPhone, setPhone] = useState(member.emergencyPhone);
  const [interests, setInterests] = useState<ActivityKey[]>(member.interests);
  const [levels, setLevels] = useState<Levels>(member.levels);
  const { pending, run, message } = useAction();
  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); run(() => saveProfile({ phone, displayName, bio, emergencyName, emergencyPhone, hidden, interests, levels: levels as Record<string, number> })); }}>
      <section className="card p-5 sm:p-6">
        <h2 className="text-xl font-bold">What I enjoy</h2>
        <p className="mt-1 mb-3 text-ink-soft">The first three show as icons beside your name.</p>
        <div className="flex flex-wrap gap-1.5">{ACTIVITY_KEYS.map((k) => <label key={k} className="choice"><input type="checkbox" checked={interests.includes(k)} onChange={() => setInterests(interests.includes(k) ? interests.filter((x) => x !== k) : [...interests, k])} /><span aria-hidden>{ACTIVITIES[k].emoji}</span>{ACTIVITIES[k].label}</label>)}</div>
      </section>
      <section className="card p-5 sm:p-6">
        <h2 className="text-xl font-bold">My level</h2>
        <p className="mt-1 mb-2 text-ink-soft">Used for “Fits my level” and to flag trips that may be a stretch. It never stops you from signing up. <LevelsLink newTab /></p>
        <div className="divide-y divide-line">
          {ACTIVITY_KEYS.map((k) => {
            const names = ACTIVITIES[k].levels;
            return names && (
              <fieldset key={k} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <legend className="float-left font-semibold"><span aria-hidden>{ACTIVITIES[k].emoji}</span> {ACTIVITIES[k].label}</legend>
                <div className="flex flex-wrap gap-1.5">{["Not set", ...names].map((n, i) => <label key={n} className="choice"><input type="radio" name={`level-${k}`} checked={(levels[k] ?? 0) === i} onChange={() => setLevels({ ...levels, [k]: i || undefined })} />{n}</label>)}</div>
              </fieldset>
            );
          })}
        </div>
      </section>
      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="text-xl font-bold">Emergency contact</h2>
        <p className="text-ink-soft">Fills in the trip waiver, so you can sign up in one click. Other members don&apos;t see it here. A trip&apos;s leaders see it once you sign their waiver. This is a demo, so use made-up details.</p>
        <label className="block font-semibold">Name<input value={emergencyName} onChange={(e) => setName(e.target.value)} maxLength={120} className="field mt-1 font-normal" /></label>
        <label className="block font-semibold">Phone<input type="tel" value={emergencyPhone} onChange={(e) => setPhone(e.target.value)} maxLength={40} className="field mt-1 font-normal" /></label>
      </section>
      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="text-xl font-bold">In the directory</h2>
        <label className="block font-semibold">Display name<input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={40} className="field mt-1 font-normal" /></label>
        <p className="text-sm text-muted">Leave empty to use your full name. Waivers, trip leaders&apos; rosters and applications still show your full name.</p>
        <div><div className="flex items-center gap-1"><label htmlFor="own-phone" className="font-semibold">My phone number</label><PhoneHelp /></div><input id="own-phone" type="tel" value={phone} onChange={(e) => setOwnPhone(e.target.value)} maxLength={40} className="field mt-1 font-normal" /></div>
        <p className="text-sm text-muted">Optional. Signed-in members can ask to see it unless you hide it above. This demo has no real sign-in, so anyone can see it: use a made-up number, such as 509-555-0100.</p>
        <label className="block font-semibold">Introduction<textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={300} rows={2} className="field mt-1 font-normal" /></label>
        <div className="flex items-center gap-1"><label className="flex items-center gap-2.5"><input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} className="size-5 accent-brand" />Leave me out of the member directory</label><DirectoryHelp /></div>
        <p className="text-sm text-muted">Your profile is then visible only to you.</p>
      </section>
      <div className="flex flex-wrap items-center gap-3"><button type="submit" disabled={pending} className="btn btn-primary">{pending ? "Saving…" : "Save profile"}</button>{message}</div>
    </form>
  );
}
