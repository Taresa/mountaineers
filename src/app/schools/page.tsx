import type { Metadata } from "next";
import Link from "next/link";
import { listSchools } from "@/lib/content";

export const metadata: Metadata = { title: "Schools and clinics", description: "The club's schools and clinics for climbing, backpacking, paddling and more." };

export default async function Schools() {
  const schools = await listSchools();
  return (
    <>
      <h1 className="text-3xl font-bold">Schools and clinics</h1>
      <p className="mt-2 text-ink-soft">Courses taught by volunteers. This demo doesn&apos;t take applications.</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {schools.map((s) => (
          <li key={s.slug} className="card relative p-5 hover:border-brand">
            <h2 className="text-lg font-bold"><Link href={`/schools/${s.slug}`} className="after:absolute after:inset-0 after:rounded-card"><span aria-hidden>{s.emoji}</span> {s.name}</Link></h2>
            <p className="mt-1 text-ink-soft">{s.about}</p>
            <p className="mt-2 text-sm font-medium">{s.tuition}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
