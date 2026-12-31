"use client";

import Link from "next/link";
import { DirectoryHelp } from "./directory-help";
import { useEffect, useRef, useState, useTransition, type HTMLInputTypeAttribute, type ReactNode } from "react";
import { submitApplication } from "@/app/actions";
import { CATEGORIES, dollars, EMPTY_APPLICATION, feeLines, INTERESTS, NEW_MEMBER_FEE, RELEASE_POINTS, STEP_OF, STEPS, TERMS_POINTS, totalCents, validateApplication, type Application, type CategoryKey, type Errors } from "@/lib/membership";

const SAMPLE: Partial<Application> = { firstName: "Avery", lastName: "Stone", email: "avery@example.com", phone: "509-555-0100", street: "1 Demo Street", city: "Spokane", state: "WA", zip: "99201" };
type TextKey = { [K in keyof Application]: Application[K] extends string ? K : never }[keyof Application];
type FlagKey = { [K in keyof Application]: Application[K] extends boolean ? K : never }[keyof Application];

export function JoinForm({ today }: { today: string }) {
  const [a, setA] = useState<Application>(EMPTY_APPLICATION);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [paid, setPaid] = useState<number | null>(null);
  const [pending, start] = useTransition();
  const top = useRef<HTMLHeadingElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  // After moving between steps, take keyboard and screen reader users to the new step's heading.
  useEffect(() => { if (moved.current) { top.current?.focus(); top.current?.scrollIntoView({ block: "start" }); } }, [step, paid]);

  const set = (patch: Partial<Application>) => {
    setA((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => !(k in patch))));
  };
  const go = (n: number) => { moved.current = true; setMessage(""); setStep(n); };
  const focusFirstError = () => requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[aria-invalid="true"], [data-invalid="true"]`)?.focus());
  /** Shows only this step's problems, so nobody is told off for a page they haven't reached. */
  const next = () => {
    const here = Object.fromEntries(Object.entries(validateApplication(a, today)).filter(([k]) => STEP_OF[k as keyof Application] === step));
    setErrors(here);
    if (Object.keys(here).length) focusFirstError();
    else go(step + 1);
  };
  const submit = () => start(async () => {
    const r = await submitApplication(a);
    if (r.ok) { moved.current = true; setPaid(r.totalCents); return; }
    setErrors(r.errors);
    const first = Math.min(...Object.keys(r.errors).map((k) => STEP_OF[k as keyof Application] ?? 0));
    if (Number.isFinite(first)) { moved.current = false; setStep(first); focusFirstError(); }
    setMessage(r.message);
  });

  const err = (k: keyof Application) => errors[k] && <p id={`${k}-error`} className="mt-1 text-sm font-medium text-[#b3261e]">{errors[k]}</p>;
  const props = (k: keyof Application) => ({ id: k, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined });
  const input = (k: TextKey, label: string, o: { type?: HTMLInputTypeAttribute; auto?: string; className?: string; mode?: "decimal" | "numeric"; placeholder?: string } = {}) => (
    <div className={`min-w-0 ${o.className ?? ""}`}>
      <label htmlFor={k} className="mb-1 block font-semibold">{label}</label>
      <input {...props(k)} type={o.type ?? "text"} autoComplete={o.auto ?? "off"} inputMode={o.mode} placeholder={o.placeholder} maxLength={200} value={a[k]} onChange={(e) => set({ [k]: e.target.value })} className="field" />
      {err(k)}
    </div>
  );
  const flag = (k: FlagKey, label: ReactNode) => (
    <div><label className="flex cursor-pointer items-start gap-2.5"><input {...props(k)} type="checkbox" checked={a[k]} onChange={(e) => set({ [k]: e.target.checked })} className="mt-0.5 size-5 shrink-0 accent-brand" /><span>{label}</span></label>{err(k)}</div>
  );
  const cat = a.category;
  const proof = cat === "student" ? "I have a current college ID." : cat === "military" ? "I have an active military ID." : cat === "associate" ? "I live 90 miles or more from town." : null;
  const list = (points: readonly string[]) => <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">{points.map((p) => <li key={p}>{p}</li>)}</ul>;
  const total = totalCents(a);

  if (paid !== null) {
    return (
      <section className="card mt-6 p-6 sm:p-8">
        <h2 ref={top} tabIndex={-1} className="text-2xl font-bold outline-none">Application sent, {a.firstName}</h2>
        <p className="mt-3 max-w-prose">An officer reviews it next. In a real club you&apos;d now pay {dollars(paid)} through the club&apos;s payment page. This demo doesn&apos;t take payments.</p>
        <p className="mt-3 max-w-prose">To see the other side, switch to <b>Officer</b> at the top and open Applications.</p>
        <Link href="/events" className="btn btn-primary mt-5">See upcoming events</Link>
      </section>
    );
  }

  const review: [string, number, string[]][] = [
    ["About you", 0, [`${a.firstName} ${a.lastName}`, a.email, a.phone, `${a.street}${a.unit && `, ${a.unit}`}, ${a.city}, ${a.state.toUpperCase()} ${a.zip}`, a.hideFromDirectory ? "Not listed in the directory" : "Listed in the directory"]],
    ["Membership", 1, [cat ? CATEGORIES[cat].label : "", a.isNew ? "New member" : "Returning member", cat === "household" ? `Lives with ${a.householdMember}` : ""]],
    ["Interests", 2, [a.interests.join(", ") || "None chosen", a.familyActivities && `Family activities: ${a.familyActivities}`, a.committees && `Committees: ${a.committees}`]],
    ["Agreements", 3, [`Signed by ${a.signature}`, cat === "junior" ? `Guardian: ${a.guardianName}` : ""]],
  ];

  return (
    <div ref={box}>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-card bg-glow-soft p-4 text-glow-ink">
        <p className="min-w-0 flex-1 basis-64"><b>This is a demo, so use made-up details.</b> Anyone trying the site can switch to the officer view and read what you send.</p>
        <button type="button" onClick={() => set(SAMPLE)} className="btn btn-outline">Fill in a sample person</button>
      </div>
      <ol className="mt-6 grid grid-cols-5 gap-1.5" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <button type="button" disabled={i >= step} onClick={() => go(i)} className={`w-full border-t-4 pt-1.5 text-left text-sm font-semibold ${i <= step ? "border-brand" : "border-line-strong text-muted"} ${i < step ? "cursor-pointer text-brand-strong hover:underline" : ""}`}><span className={i === step ? "" : "sr-only sm:not-sr-only"}>{s}</span></button>
          </li>
        ))}
      </ol>
      <form noValidate className="card mt-4 p-5 sm:p-8" onSubmit={(e) => { e.preventDefault(); if (step === STEPS.length - 1) submit(); else next(); }}>
        <h2 ref={top} tabIndex={-1} className="mb-5 scroll-mt-6 text-2xl font-bold outline-none">{STEPS[step]}</h2>
        {message && <p role="alert" className="mb-5 font-medium text-[#b3261e]">{message}</p>}

        {step === 0 && (
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">{input("firstName", "First name", { auto: "given-name" })}{input("lastName", "Last name", { auto: "family-name" })}{input("email", "Email", { type: "email", auto: "email" })}{input("phone", "Phone", { type: "tel", auto: "tel" })}</div>
            <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">{input("street", "Street or PO box", { auto: "address-line1" })}{input("unit", "Apt.", { auto: "address-line2" })}</div>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-[1fr_6rem_9rem]">{input("city", "City", { auto: "address-level2", className: "col-span-2 sm:col-span-1" })}{input("state", "State", { auto: "address-level1" })}{input("zip", "ZIP", { auto: "postal-code", mode: "numeric" })}</div>
            <div className="flex items-start gap-1">{flag("hideFromDirectory", <>Leave me out of the member directory. <span className="text-muted">You can change this later in your profile.</span></>)}<DirectoryHelp /></div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <fieldset>
              <legend className="mb-2 font-semibold">Have you been a member before?</legend>
              <div className="flex flex-wrap gap-1.5">
                <label className="choice"><input type="radio" name="isNew" checked={a.isNew} onChange={() => set({ isNew: true })} />No, I&apos;m new ({dollars(NEW_MEMBER_FEE * 100)} one-time fee)</label>
                <label className="choice"><input type="radio" name="isNew" checked={!a.isNew} onChange={() => set({ isNew: false })} />Yes, I&apos;m renewing or coming back</label>
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 font-semibold">Membership type</legend>
              <div className="divide-y divide-line rounded-card border border-line-strong">
                {(Object.keys(CATEGORIES) as CategoryKey[]).map((k) => (
                  <label key={k} className="flex cursor-pointer items-center gap-3 p-3 first:rounded-t-card last:rounded-b-card hover:bg-canvas has-[:checked]:bg-brand-soft">
                    <input type="radio" name="category" data-invalid={!!errors.category} checked={cat === k} onChange={() => { set({ category: k, proofConfirmed: false, birthDate: "", householdMember: "" }); }} className="size-5 accent-brand" />
                    <span className="min-w-0 flex-1"><b>{CATEGORIES[k].label}</b><br /><span className="text-ink-soft">{CATEGORIES[k].rule}</span></span><b>${CATEGORIES[k].dues}</b>
                  </label>
                ))}
              </div>
              {err("category")}
            </fieldset>
            {(cat === "junior" || cat === "senior") && input("birthDate", "Date of birth", { type: "date", auto: "bday", className: "max-w-60" })}
            {cat && cat !== "junior" && cat !== "senior" && flag("adultConfirmed", "I'm 18 or older.")}
            {proof && flag("proofConfirmed", proof)}
            {cat === "household" && input("householdMember", "Name or email of the member you live with")}
            <fieldset>
              <legend className="font-semibold">Add a contribution <span className="font-normal text-muted">(optional)</span></legend>
              <div className="mt-2 grid gap-5 sm:grid-cols-2">{input("conservation", "Conservation projects ($5 or more)", { mode: "decimal", placeholder: "$" })}{input("learning", "Learning Center Fund", { mode: "decimal", placeholder: "$" })}{input("other", "Something else", { mode: "decimal", placeholder: "$" })}{input("otherPurpose", "What it's for")}</div>
              <p className="mt-2 text-sm text-muted">If you leave the purpose blank, the Board decides how to use it.</p>
            </fieldset>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <p className="max-w-prose text-ink-soft">Leaders use this to welcome you and introduce you to people who like the same things. Skip it if you&apos;re not sure yet.</p>
            {Object.entries(INTERESTS).map(([group, items]) => (
              <fieldset key={group}><legend className="mb-2 font-semibold">{group}</legend><div className="flex flex-wrap gap-1.5">{items.map((i) => <label key={i} className="choice"><input type="checkbox" checked={a.interests.includes(i)} onChange={() => set({ interests: a.interests.includes(i) ? a.interests.filter((x) => x !== i) : [...a.interests, i] })} />{i}</label>)}</div></fieldset>
            ))}
            {a.interests.includes("Family activities") && input("familyActivities", "What kind of family activities?")}
            {input("committees", "Any committees you'd like to help? (optional)")}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-7">
            <p className="rounded-lg bg-sunken p-3">This wording was written for the demo. It isn&apos;t a legal document, and signing here doesn&apos;t bind you to anything.</p>
            <section><h3 className="text-lg font-bold">Release of liability</h3>{list(RELEASE_POINTS)}<div className="mt-4">{flag("acceptRelease", <b>I&apos;ve read this and agree to it.</b>)}</div></section>
            <section><h3 className="text-lg font-bold">Using the site</h3>{list(TERMS_POINTS)}<div className="mt-4 space-y-3">{flag("acceptTerms", <b>I agree to the terms.</b>)}{flag("acceptElectronic", <b>I agree to get club notices by email.</b>)}</div></section>
            <section className="grid gap-5 sm:grid-cols-2">
              {input("signature", "Type your full name to sign", { placeholder: `${a.firstName} ${a.lastName}`.trim() })}
              {cat === "junior" && <div className="space-y-5 sm:col-span-2 sm:grid sm:grid-cols-2 sm:gap-5 sm:space-y-0"><p className="sm:col-span-2">Because you&apos;re under 18, a parent or guardian also agrees to all of this for you and covers any medical costs.</p>{input("guardianName", "Parent or guardian's name")}{input("guardianSignature", "Parent or guardian types their name to sign")}</div>}
            </section>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <dl className="divide-y divide-line border-y border-line">
              {review.map(([title, n, lines]) => <div key={title} className="flex gap-4 py-3"><div className="min-w-0 flex-1"><dt className="font-bold">{title}</dt>{lines.filter(Boolean).map((l) => <dd key={l} className="break-words">{l}</dd>)}</div><button type="button" onClick={() => go(n)} className="min-h-11 cursor-pointer self-start font-semibold text-brand-strong underline">Change<span className="sr-only"> {title}</span></button></div>)}
            </dl>
            <table className="w-full"><caption className="mb-1 text-left font-bold">What you&apos;d pay</caption><tbody>{feeLines(a).map((l, i) => <tr key={i}><th scope="row" className="py-1 text-left font-normal">{l.label}</th><td className="text-right">{dollars(l.cents)}</td></tr>)}</tbody><tfoot><tr className="border-t border-line-strong text-lg font-bold"><th scope="row" className="py-2 text-left">Total</th><td className="text-right">{dollars(total)}</td></tr></tfoot></table>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {step > 0 && <button type="button" onClick={() => go(step - 1)} className="btn btn-outline">Back</button>}
          <button type="submit" disabled={pending} className="btn btn-primary">{step === STEPS.length - 1 ? (pending ? "Sending…" : "Send application") : "Continue"}</button>
          {step > 0 && step < 4 && total > 0 && <p className="ml-auto font-semibold" role="status">Total so far: {dollars(total)}</p>}
        </div>
      </form>
    </div>
  );
}
