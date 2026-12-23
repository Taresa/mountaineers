import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Space } from "@/components/space";
import { Sections } from "@/components/sections";
import { getSchool } from "@/lib/content";
import { spaceAccess } from "@/lib/spaces";
import { getViewer, isOfficer } from "@/lib/viewer";

const find = async (params: Promise<{ slug: string }>) => getSchool((await params).slug);

export async function generateMetadata({ params }: PageProps<"/schools/[slug]">): Promise<Metadata> {
  const school = await find(params);
  return school ? { title: school.name, description: school.about } : { title: "Not found" };
}

export default async function SchoolPage({ params }: PageProps<"/schools/[slug]">) {
  const school = await find(params);
  if (!school) notFound();
  const viewer = await getViewer();
  const space = await spaceAccess(`school:${school.slug}`, viewer);
  return (
    <div className="max-w-3xl">
      <p><Link href="/schools" className="font-semibold text-brand-strong underline">← Schools and clinics</Link></p>
      <h1 className="mt-3 text-3xl font-bold"><span aria-hidden>{school.emoji}</span> {school.name}</h1>
      <p className="mt-2 text-lg">{school.about}</p>
      {isOfficer(viewer) && <p className="mt-3"><Link href={`/edit/school/${school.slug}`} className="btn btn-outline">Edit this page</Link></p>}
      <dl className="mt-5 divide-y divide-line border-y border-line">
        {[["Tuition", school.tuition], ["Class size", school.size], ["Minimum age", school.minAge], ["You need", school.needs]].map(([k, v]) => <div key={k} className="grid gap-x-4 py-3 sm:grid-cols-[9rem_1fr]"><dt className="font-bold">{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <Sections sections={school.sections} />
      {space ? <Space space={`school:${school.slug}`} viewer={viewer} access={space} /> : <p className="mt-6 text-ink-soft">Members can chat and share files here. <Link href="/join" className="font-semibold text-brand-strong underline">Join the club</Link>.</p>}
    </div>
  );
}
