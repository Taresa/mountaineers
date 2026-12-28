import type { Metadata } from "next";
import Link from "next/link";
import { NotForYou } from "@/components/not-for-you";
import { Person, rolesOf } from "@/components/person";
import { ACTIVITIES, ACTIVITY_KEYS, isActivity } from "@/lib/activities";
import { listMembers } from "@/lib/queries";
import { hiddenItems } from "@/lib/profiles";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Members" };

export default async function Members({ searchParams }: PageProps<"/members">) {
  const { member } = await getViewer();
  if (!member) return <NotForYou who="Members" what="see the directory" />;
  const { activity, leaders } = await searchParams;
  const only = isActivity(activity) ? activity : null;
  const leadersOnly = leaders === "1";
  const [all, hidden] = await Promise.all([listMembers(), hiddenItems()]);
  const shows = (id: number, item: string) => !hidden.get(id)?.has(item);
  const people = all.filter((m) => (!leadersOnly || m.leads.length) && (!only || (leadersOnly ? m.leads : shows(m.id, "interests") ? m.interests : []).includes(only)));
  const href = (a: string | null, l: boolean) => { const p = new URLSearchParams(); if (a) p.set("activity", a); if (l) p.set("leaders", "1"); return `/members${p.size ? `?${p}` : ""}`; };
  const tab = (on: boolean) => `inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold ${on ? "border-spruce bg-spruce text-white" : "border-line-strong bg-surface hover:border-brand"}`;
  return (
    <>
      <h1 className="text-3xl font-bold">Members</h1>
      <p className="mt-2 text-ink-soft">🎖️ Officer, 🛡️ heads an activity group, 🧭 leads trips. The other icons are what people enjoy.</p>
      <nav aria-label="Filter members" className="mt-5 flex flex-wrap gap-1.5">
        <Link href={href(only, false)} scroll={false} className={tab(!leadersOnly)} aria-current={!leadersOnly || undefined}>Everyone</Link>
        <Link href={href(only, true)} scroll={false} className={tab(leadersOnly)} aria-current={leadersOnly || undefined}>Trip leaders</Link>
        <span aria-hidden className="mx-1 w-px bg-line-strong" />
        {ACTIVITY_KEYS.map((k) => <Link key={k} href={href(only === k ? null : k, leadersOnly)} scroll={false} className={tab(only === k)} aria-current={only === k || undefined}><span aria-hidden>{ACTIVITIES[k].emoji}</span>{ACTIVITIES[k].label}</Link>)}
      </nav>
      <p role="status" className="mt-5 font-display text-xl font-bold">{people.length} {people.length === 1 ? "person" : "people"}</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {people.map((m) => (
          <li key={m.id} className="card p-4">
            <Person member={m} interests className="text-lg" />
            {rolesOf(m).length > 0 && <p className="mt-1 text-sm font-medium text-ink-soft">{rolesOf(m).map((r) => r.label).join(". ")}</p>}
            {m.bio && shows(m.id, "bio") && <p className="mt-1 text-ink-soft">{m.bio}</p>}
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-muted">People who opted out of the directory aren&apos;t listed.</p>
    </>
  );
}
