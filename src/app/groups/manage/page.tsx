import { nameOf } from "@/lib/names";
import type { Metadata } from "next";
import Link from "next/link";
import { AddPerson, RemovePerson } from "@/components/leader-actions";
import { NotForYou } from "@/components/not-for-you";
import { Person } from "@/components/person";
import type { Member } from "@/db/schema";
import { ACTIVITIES, GROUPS, type GroupKey } from "@/lib/activities";
import { OPENING_ACTIVITIES } from "@/lib/openings";
import { allMembers } from "@/lib/queries";
import { getViewer, isOfficer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Group leaders" };

export default async function Groups() {
  const viewer = await getViewer();
  const me = viewer.member;
  const officer = isOfficer(viewer);
  if (!me || (!officer && !me.headsGroups.length)) return <NotForYou who="Officers and group leaders" what="manage who leads" />;
  const everyone = (await allMembers()).filter((m) => !m.guestContact).sort((a, b) => a.firstName.localeCompare(b.firstName));
  const name = (m: Member) => nameOf(m);
  const addable = (has: (m: Member) => boolean) => everyone.filter((m) => !m.hidden && m.category !== "junior" && !has(m)).map((m) => ({ id: m.id, name: name(m) }));
  const shown = (Object.keys(GROUPS) as GroupKey[]).filter((g) => officer || me.headsGroups.includes(g));
  const list = (people: Member[], kind: "group" | "activity", target: string, from: string, editable: boolean) => (
    <ul className="mt-2 space-y-2">
      {people.map((m) => <li key={m.id} className="flex flex-wrap items-center justify-between gap-2"><Person member={m} />{editable && <RemovePerson kind={kind} target={target} memberId={m.id} name={name(m)} from={from} />}</li>)}
    </ul>
  );
  return (
    <>
      <p><Link href="/groups" className="font-semibold text-brand-strong underline">← Groups</Link></p>
      <h1 className="mt-3 text-3xl font-bold">Manage leaders</h1>
      <p className="mt-2 max-w-prose text-ink-soft">{officer ? "Officers choose who leads each activity group." : "You choose who leads trips for your group's activities."}</p>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {shown.map((g) => {
          const heads = everyone.filter((m) => m.headsGroups.includes(g));
          const activities = me.headsGroups.includes(g) ? OPENING_ACTIVITIES.filter((a) => ACTIVITIES[a].group === g) : [];
          return (
            <section key={g} className="card p-5" aria-labelledby={`group-${g}`}>
              <h2 id={`group-${g}`} className="text-xl font-bold">{GROUPS[g]}</h2>
              <h3 className="mt-3 font-bold">Group leaders</h3>
              {heads.length === 0 && <p className="mt-1 font-medium text-glow-ink">No group leader, so nobody can review this group&apos;s new events.</p>}
              {list(heads, "group", g, `${GROUPS[g]} group leaders`, officer)}
              {officer && <AddPerson kind="group" target={g} label={`Add a ${GROUPS[g].toLowerCase()} group leader`} people={addable((m) => m.headsGroups.includes(g))} />}
              {activities.map((a) => (
                <div key={a} className="mt-5 border-t border-line pt-3">
                  <h3 className="font-bold"><span aria-hidden>{ACTIVITIES[a].emoji}</span> {ACTIVITIES[a].label} trip leaders</h3>
                  {list(everyone.filter((m) => m.leads.includes(a)), "activity", a, `${ACTIVITIES[a].label} leaders`, true)}
                  <AddPerson kind="activity" target={a} label={`Add a ${ACTIVITIES[a].label.toLowerCase()} leader`} people={addable((m) => m.leads.includes(a))} />
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
