import { nameOf } from "@/lib/names";
import type { Metadata } from "next";
import Link from "next/link";
import { NameLink } from "@/components/name-link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { VolunteerForm } from "@/components/community-forms";
import { NotForYou } from "@/components/not-for-you";
import { GOALS } from "@/content/goals";
import { db, schema } from "@/db";
import { getViewer, isOfficer } from "@/lib/viewer";

const find = async (params: Promise<{ slug: string }>) => { const { slug } = await params; return GOALS.find((g) => g.slug === slug); };

export async function generateMetadata({ params }: PageProps<"/goals/[slug]">): Promise<Metadata> {
  return { title: (await find(params))?.title ?? "Not found" };
}

export default async function GoalPage({ params }: PageProps<"/goals/[slug]">) {
  const goal = await find(params);
  if (!goal) notFound();
  const viewer = await getViewer();
  const me = viewer.member;
  if (!me) return <NotForYou who="Members" what="see the club's goals" />;
  const { goalVolunteers: v, members } = schema;
  const offers = await db.select({ v, first: members.firstName, last: members.lastName, display: members.displayName }).from(v).innerJoin(members, eq(members.id, v.memberId)).where(eq(v.goal, goal.slug));
  const mine = offers.find((o) => o.v.memberId === me.id)?.v ?? null;
  return (
    <>
      <p><Link href="/goals" className="font-semibold text-brand-strong underline">← All goals</Link></p>
      <h1 className="mt-3 text-3xl font-bold"><span aria-hidden>{goal.emoji}</span> {goal.title}</h1>
      <p className="mt-2 text-lg text-ink-soft">{goal.why}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <progress value={goal.percent} max={100} aria-label="Progress" className="h-3 w-full accent-brand" />
          <p className="font-bold">{goal.percent}% of the way (sample progress)</p>
          <h2 className="mt-6 text-xl font-bold">Milestones</h2>
          <ul className="mt-2 space-y-1">{goal.milestones.map(([text, done]) => <li key={text}><span aria-hidden>{done ? "✅" : "⬜"}</span> {text}<span className="sr-only">{done ? " (done)" : " (to do)"}</span></li>)}</ul>
          <h2 className="mt-6 text-xl font-bold">What the club needs</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">{goal.needs.map((n) => <li key={n}>{n}</li>)}</ul>
          <h2 className="mt-6 text-xl font-bold">Offers of help ({offers.length})</h2>
          {isOfficer(viewer) ? (
            <ul className="mt-2 space-y-2">{offers.map((o) => <li key={o.v.id} className="card p-3"><span className="font-semibold"><NameLink id={o.v.memberId}>{nameOf({ firstName: o.first, lastName: o.last, displayName: o.display })}</NameLink></span>: {o.v.role}{o.v.note && <p className="text-ink-soft">“{o.v.note}”</p>}</li>)}</ul>
          ) : <p className="mt-2 text-ink-soft">Officers see who has offered.</p>}
        </div>
        <aside className="card self-start p-5">
          <h2 className="mb-3 text-xl font-bold">Help with this goal</h2>
          <VolunteerForm key={`${me.id}:${goal.slug}`} goal={goal.slug} roles={goal.roles} mine={mine} />
        </aside>
      </div>
    </>
  );
}
