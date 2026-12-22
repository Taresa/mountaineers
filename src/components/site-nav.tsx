"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOptimistic, useTransition } from "react";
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

export function MainNav({ links }: { links: { href: string; label: string; count?: number }[] }) {
  const path = usePathname();
  const under = (href: string) => path === href || path.startsWith(`${href}/`);
  const cls = (on: boolean) => `inline-flex min-h-11 items-center gap-1.5 border-b-3 px-1 font-semibold ${on ? "border-glow text-white" : "border-transparent text-white/80 hover:text-white"}`;
  return (
    <nav aria-label="Main" className="flex flex-wrap gap-x-5">
      <EventsLink className={cls(path.startsWith("/events"))} aria-current={path === "/events" ? "page" : undefined}>Events</EventsLink>
      {links.map((l) => (
        <Link key={l.href} href={l.href} className={cls(under(l.href))} aria-current={path === l.href ? "page" : undefined}>
          {l.label}
          {!!l.count && <span className="rounded-full bg-glow px-1.5 text-sm text-spruce-deep">{l.count}<span className="sr-only"> waiting</span></span>}
        </Link>
      ))}
    </nav>
  );
}
