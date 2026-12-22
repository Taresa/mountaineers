import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NotForYou } from "@/components/not-for-you";
import { Sections } from "@/components/sections";
import { PAGES } from "@/content/pages";
import { getViewer } from "@/lib/viewer";

const find = async (params: Promise<{ page: string }>) => { const { page } = await params; return Object.hasOwn(PAGES, page) ? PAGES[page] : null; };

export async function generateMetadata({ params }: PageProps<"/resources/[page]">): Promise<Metadata> {
  return { title: (await find(params))?.title ?? "Not found" };
}

export default async function ResourcePage({ params }: PageProps<"/resources/[page]">) {
  const page = await find(params);
  if (!page) notFound();
  if (page.membersOnly && !(await getViewer()).member) return <NotForYou who="Members" what={`see ${page.title.toLowerCase()}`} />;
  return (
    <article className="max-w-3xl">
      <h1 className="text-3xl font-bold">{page.title}</h1>
      <p className="mt-2 text-lg text-ink-soft">{page.intro}</p>
      <Sections sections={page.sections} />
    </article>
  );
}
