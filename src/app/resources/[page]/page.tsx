import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NotForYou } from "@/components/not-for-you";
import { Sections } from "@/components/sections";
import { getPage } from "@/lib/content";
import { getViewer, isOfficer } from "@/lib/viewer";

const find = async (params: Promise<{ page: string }>) => getPage((await params).page);

export async function generateMetadata({ params }: PageProps<"/resources/[page]">): Promise<Metadata> {
  const page = await find(params);
  // A members-only page's introduction stays out of search results and link previews.
  return page ? { title: page.title, ...(page.membersOnly ? { robots: { index: false } } : { description: page.intro }) } : { title: "Not found" };
}

export default async function ResourcePage({ params }: PageProps<"/resources/[page]">) {
  const page = await find(params);
  if (!page) notFound();
  const viewer = await getViewer();
  if (page.membersOnly && !viewer.member) return <NotForYou who="Members" what={`see ${page.title.toLowerCase()}`} />;
  return (
    <article className="max-w-3xl">
      <h1 className="text-3xl font-bold">{page.title}</h1>
      <p className="mt-2 text-lg text-ink-soft">{page.intro}</p>
      {isOfficer(viewer) && <p className="mt-3"><Link href={`/edit/page/${(await params).page}`} className="btn btn-outline">Edit this page</Link></p>}
      <Sections sections={page.sections} />
    </article>
  );
}
