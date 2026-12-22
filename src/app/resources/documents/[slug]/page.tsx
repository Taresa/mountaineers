import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NotForYou } from "@/components/not-for-you";
import { Sections } from "@/components/sections";
import { DOCUMENTS } from "@/content/documents";
import { getViewer } from "@/lib/viewer";

const find = async (params: Promise<{ slug: string }>) => { const { slug } = await params; return DOCUMENTS.find((d) => d.slug === slug); };

export async function generateMetadata({ params }: PageProps<"/resources/documents/[slug]">): Promise<Metadata> {
  return { title: (await find(params))?.title ?? "Not found" };
}

export default async function Document({ params }: PageProps<"/resources/documents/[slug]">) {
  const doc = await find(params);
  if (!doc) notFound();
  if (!(await getViewer()).member) return <NotForYou who="Members" what="see member documents" />;
  return (
    <article className="max-w-3xl">
      <p className="print:hidden"><Link href="/resources/documents" className="font-semibold text-brand-strong underline">← Member resources</Link></p>
      <h1 className="mt-3 text-3xl font-bold">{doc.title}</h1>
      <p className="mt-2 text-ink-soft">{doc.summary}</p>
      <p className="mt-2 text-sm text-muted">Sample wording for this demo. Not the club&apos;s document, and not legal advice.{doc.form && " To fill it in on paper, print this page from your browser."}</p>
      <Sections sections={doc.body} />
    </article>
  );
}
