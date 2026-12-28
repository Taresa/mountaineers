import { nameOf } from "@/lib/names";
import type { Metadata } from "next";
import Link from "next/link";
import { ElectionForm } from "@/components/notice-controls";
import { NameLink } from "@/components/name-link";
import { Person } from "@/components/person";
import { GROUPS, type GroupKey } from "@/lib/activities";
import { BOARD, BOARD_EMAIL, COMMITTEES, OFFICERS, PATH } from "@/content/leadership";
import { nextElection } from "@/lib/announcements";
import { formatDate } from "@/lib/pacific";
import { listMembers } from "@/lib/queries";
import { getViewer, isOfficer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Club leadership", description: "Who runs the club: officers, board and committees." };

export default async function Leadership() {
  const members = await listMembers();
  // Officers and chairs who are on the member list get a link to their profile.
  const named = (name: string) => {
    const m = members.find((x) => `${x.firstName} ${x.lastName}` === name);
    return m ? <NameLink id={m.id}>{nameOf(m)}</NameLink> : name;
  };
  const [viewer, election] = await Promise.all([getViewer(), nextElection()]);
  const mail = (address: string) => <a href={`mailto:${address}`} className="break-all text-brand-strong underline">{address}</a>;
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold">Club leadership</h1>
      <p className="mt-2 text-lg text-ink-soft">The club is run entirely by volunteers. These people are invented, and the addresses don&apos;t receive mail.</p>
      <p className="mt-2"><Link href="/get-involved" className="font-semibold text-brand-strong underline">How to get involved</Link></p>
      <h2 className="mt-8 text-2xl font-bold">How members become leaders</h2>
      <ol className="mt-3 grid gap-3 sm:grid-cols-2">{PATH.map(([t, d], i) => <li key={t} className="card p-4"><p className="font-bold">{i + 1}. {t}</p><p className="text-ink-soft">{d}</p></li>)}</ol>
      <h2 className="mt-8 text-2xl font-bold">Officers</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">{OFFICERS.map((o) => <li key={o.title} className="card p-4"><p className="text-sm font-semibold text-muted">{o.title}</p><p className="text-lg font-bold">{named(o.name)}</p>{mail(o.email)}</li>)}</ul>
      <h2 className="mt-8 text-2xl font-bold">Board of Directors</h2>
      <p className="mt-1">Reach the whole Board at {mail(BOARD_EMAIL)}.</p>
      <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">{BOARD.map(([name, term]) => <li key={name} className="flex justify-between border-b border-line py-2"><span className="font-semibold">{named(name)}</span><span className="text-muted">{term}</span></li>)}</ul>
      <h2 className="mt-8 text-2xl font-bold">Activity group leaders</h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {(Object.keys(GROUPS) as GroupKey[]).map((g) => {
          const heads = members.filter((m) => m.headsGroups.includes(g));
          return <li key={g} className="flex flex-wrap gap-x-4 py-2"><span className="w-28 font-bold">{GROUPS[g]}</span><span>{heads.length ? heads.map((m, i) => <span key={m.id}>{i > 0 && ", "}<Person member={m} /></span>) : "Open position"}</span></li>;
        })}
      </ul>
      <h2 className="mt-8 text-2xl font-bold">Committees</h2>
      {COMMITTEES.map((g) => (
        <section key={g.area} className="mt-4">
          <h3 className="text-lg font-bold">{g.area}</h3>
          <ul className="mt-2 grid gap-3 sm:grid-cols-2">{g.list.map((c) => <li key={c.name} className="card p-4"><p className="font-bold">{c.name}</p><p className="text-ink-soft">{c.does}</p><p className="mt-1 text-sm">Chair: {named(c.chair)}<br />{mail(c.email)}</p></li>)}</ul>
        </section>
      ))}
      <h2 className="mt-8 text-2xl font-bold">Elections and governance</h2>
      <p className="mt-2 max-w-prose">A Board and four officers govern the club. The President and Vice President serve one year, the others two. Voting is online once a year, results are announced at the annual meeting each autumn, and any current member can be nominated.</p>
      {election && <p className="mt-3 font-bold">Next election: {formatDate(election)}.</p>}
      {isOfficer(viewer) && <ElectionForm key={election} date={election} />}
    </div>
  );
}
