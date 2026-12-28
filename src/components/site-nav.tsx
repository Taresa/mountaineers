"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { setRole } from "@/app/actions";
import { ROLE_KEYS, ROLES, type Role } from "@/lib/roles";
import { EventsLink } from "./last-search";

/** Stands in for signing in. Each role is one made-up person. */
export function RoleSwitcher({ role }: { role: Role }) {
  const [shown, setShown] = useOptimistic(role);
  const [, start] = useTransition();
  const choose = (r: Role) => start(async () => {
    setShown(r);
    await setRole(r);
  });
  return (
    <div className="bg-spruce-deep text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 sm:px-6">
        <label htmlFor="role" className="shrink-0 text-sm font-medium text-white/80">Viewing as</label>
        <select id="role" value={shown} onChange={(e) => choose(e.target.value as Role)} className="min-h-11 min-w-0 flex-1 rounded-lg border border-white/30 bg-spruce px-3 text-base font-semibold md:hidden">
          {ROLE_KEYS.map((r) => <option key={r} value={r}>{ROLES[r].emoji} {ROLES[r].label}</option>)}
        </select>
        <div role="group" aria-label="Viewing as" className="hidden flex-wrap gap-1 md:flex">
          {ROLE_KEYS.map((r) => (
            <button key={r} type="button" title={ROLES[r].hint} aria-pressed={shown === r} onClick={() => choose(r)}
              className={`min-h-9 cursor-pointer rounded-lg px-3 text-sm font-semibold ${shown === r ? "bg-glow text-spruce-deep" : "text-white/85 hover:bg-white/10"}`}>
              <span aria-hidden>{ROLES[r].emoji}</span> {ROLES[r].label}
            </button>
          ))}
        </div>
        <span className="ml-auto hidden text-sm text-white/75 lg:block">{ROLES[shown].hint}</span>
      </div>
    </div>
  );
}

/** Your own picture, which opens the way to your profile and to whatever is waiting for you. */
export function ProfileMenu({ id, name, links, openings, children }: { id: number; name: string; links: { href: string; label: string; count?: number }[]; openings: { href: string; label: string }[]; children: React.ReactNode }) {
  const path = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const item = "flex min-h-11 items-center justify-between gap-2 rounded-md px-3 font-bold hover:bg-brand-soft";
  const waiting = links.reduce((sum, l) => sum + (l.count ?? 0), 0);
  return (
    <div className="relative shrink-0" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpenOn(null); }} onKeyDown={(e) => { if (e.key === "Escape") setOpenOn(null); }}>
      <button type="button" aria-expanded={open} aria-label={`Your profile, ${name}${waiting ? `, ${waiting} waiting for you` : ""}`} onClick={() => setOpenOn(open ? null : path)} className="relative flex size-11 cursor-pointer items-center justify-center rounded-full ring-white/60 hover:ring-2">
        {children}
        {waiting > 0 && <span aria-hidden className="absolute -top-1 -right-1 min-w-5 rounded-full border-2 border-spruce bg-glow px-1 text-center text-xs font-bold text-ink">{waiting > 99 ? "99+" : waiting}</span>}
      </button>
      {open && (
        <div onClick={() => setOpenOn(null)} className="card absolute right-0 top-full z-20 mt-2 max-h-[70vh] w-64 overflow-y-auto p-1 text-ink shadow-lg">
          <Link href="/profile" className={item}>My profile</Link>
          <Link href={`/members/${id}`} className={item}>See what others see</Link>
          {links.map((l) => <Link key={l.href} href={l.href} className={item}>{l.label}{!!l.count && <span className="rounded-full bg-glow px-2 text-sm text-ink">{l.count}<span className="sr-only"> waiting</span></span>}</Link>)}
          {openings.length > 0 && (
            <div className="my-1 border-y border-line py-1">
              <p className="px-3 pt-1 text-sm font-semibold text-muted">I&apos;m open to go</p>
              {openings.map((o) => <Link key={o.href} href={o.href} className="flex min-h-11 items-center rounded-md px-3 hover:bg-brand-soft">{o.label}</Link>)}
            </div>
          )}
          <Link href="/renew" className={item}>Renew Membership</Link>
        </div>
      )}
    </div>
  );
}

/** With `full`, the links take a row of their own, which leaves your picture at the top right. */
export function MainNav({ links, full = false, eventsWaiting = 0 }: { links: { href: string; label: string; count?: number }[]; full?: boolean; eventsWaiting?: number }) {
  const path = usePathname();
  const under = (href: string) => path === href || path.startsWith(`${href}/`);
  const cls = (on: boolean) => `inline-flex min-h-11 items-center gap-1.5 rounded-md px-2.5 font-bold ${on ? "bg-glow text-ink" : "text-white/85 hover:bg-white/10 hover:text-white"}`;
  // On a phone the links sit behind a Menu button. Remembering which page it was opened on closes it on the next one.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const waiting = eventsWaiting + links.reduce((sum, l) => sum + (l.count ?? 0), 0);
  return (
    <>
    <button type="button" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpenOn(open ? null : path)}
      className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-white/40 px-3 font-bold md:hidden">
      {open ? "Close" : "Menu"}
      {!open && waiting > 0 && <span className="rounded-full bg-white px-1.5 text-sm text-spruce-deep">{waiting}<span className="sr-only"> waiting</span></span>}
    </button>
    <nav id="main-nav" aria-label="Main" onClick={() => setOpenOn(null)} className={`${open ? "grid w-full grid-cols-2" : "hidden"} gap-1 md:flex md:flex-wrap ${full ? "md:w-full" : "md:w-auto"}`}>
      <EventsLink className={cls(under("/events") || under("/open"))} aria-current={path === "/events" ? "page" : undefined}>Events{eventsWaiting > 0 && <span className="rounded-full bg-white px-1.5 text-sm text-spruce-deep">{eventsWaiting}<span className="sr-only"> waiting</span></span>}</EventsLink>
      {links.map((l) => (
        <Link key={l.href} href={l.href} className={cls(under(l.href))} aria-current={path === l.href ? "page" : undefined}>
          {l.label}
          {!!l.count && <span className="rounded-full bg-white px-1.5 text-sm text-spruce-deep">{l.count}<span className="sr-only"> waiting</span></span>}
        </Link>
      ))}
    </nav>
    </>
  );
}
