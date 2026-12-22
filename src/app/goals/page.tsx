import type { Metadata } from "next";
import Link from "next/link";
import { NotForYou } from "@/components/not-for-you";
import { GOALS } from "@/content/goals";
import { db, schema } from "@/db";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Big hairy audacious goals" };

export default async function Goals() {
  if (!(await getViewer()).member) return <NotForYou who="Members" what="see the club's goals" />;
  const offers = await db.select({ goal: schema.goalVolunteers.goal }).from(schema.goalVolunteers);
  return (
    <>
      <h1 className="text-3xl font-bold">Big hairy audacious goals</h1>
      <p className="mt-2 max-w-prose text-ink-soft">The club&apos;s five-year plan. Progress and figures here are made up for the demo.</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GOALS.map((g) => {
          const n = offers.filter((o) => o.goal === g.slug).length;
          return (
            <li key={g.slug} className="card relative flex flex-col p-5 hover:border-brand">
              <h2 className="text-lg font-bold"><Link href={`/goals/${g.slug}`} className="after:absolute after:inset-0 after:rounded-card"><span aria-hidden>{g.emoji}</span> {g.title}</Link></h2>
              <p className="mt-1 flex-1 text-ink-soft">{g.why}</p>
              <progress value={g.percent} max={100} aria-label={`${g.title} progress`} className="mt-3 h-2 w-full accent-brand" />
              <p className="text-sm font-medium">{g.percent}% · {n} {n === 1 ? "volunteer" : "volunteers"}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
