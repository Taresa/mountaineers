import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Sections } from "@/components/sections";
import { cycle, meetingLine, SCHOOL_INFO } from "@/content/school-info";
import type { Section } from "@/content/types";
import { getSchool } from "@/lib/content";
import { formatFullDate, pacificParts } from "@/lib/pacific";
import { allMembers } from "@/lib/queries";

export async function generateMetadata({ params }: PageProps<"/schools/[slug]/handbook">): Promise<Metadata> {
  const school = await getSchool((await params).slug);
  return { title: school ? `${school.name} handbook` : "Not found" };
}

export default async function Handbook({ params }: PageProps<"/schools/[slug]/handbook">) {
  const school = await getSchool((await params).slug);
  if (!school) notFound();
  const info = SCHOOL_INFO[school.slug];
  const run = cycle(school.slug, pacificParts(new Date().getTime()).date);
  const director = (await allMembers()).find((m) => m.id === info.director);
  const body: Section[] = [
    { heading: "Welcome", text: [school.about, director ? `${director.firstName} ${director.lastName} leads this school.` : ""], links: director ? [{ label: `${director.firstName} ${director.lastName}'s profile`, href: `/members/${director.id}` }] : [] },
    { heading: "Before you apply", list: [`You need: ${school.needs}.`, `Minimum age: ${school.minAge}.`, `Class size: ${school.size}.`, `Tuition: ${school.tuition}.`] },
    { heading: "Schedule", ...(run ? { text: [`Applications open ${formatFullDate(run.opens)}. The school runs ${formatFullDate(run.first)} to ${formatFullDate(run.last)}. Days and times are subject to change.`], list: info.meets.map((m) => meetingLine(m, info.dates?.everyWeeks)) } : { text: ["Not scheduled right now."] }) },
    { heading: "What you'll learn", list: info.learn },
    { heading: "What to bring", list: info.bring },
    { heading: "Attendance and graduation", list: ["Attend every field day, or arrange a make-up with the director first.", "Miss no more than two classes.", "Pass the skills check at the end.", "Graduates get a patch on their member profile with the school and year."] },
    { heading: "Safety", list: ["Sign the trip waiver for field days.", "Tell an instructor about anything that could affect your safety.", "Instructors may stop anyone who isn't ready, and anyone may sit out."] },
    { heading: "Cost and refunds", list: ["Tuition is due once you're accepted.", "Full refund up to two weeks before the first meeting, half after that, none once the school has started."] },
  ];
  return (
    <article className="max-w-3xl">
      <p className="print:hidden"><Link href={`/schools/${school.slug}`} className="font-semibold text-brand-strong underline">← {school.name}</Link></p>
      <h1 className="mt-3 text-3xl font-bold">{school.name} handbook</h1>
      <p className="mt-2 text-sm text-muted">Sample handbook for this demo. Not a real course, and not safety advice.</p>
      <Sections sections={body} />
    </article>
  );
}
