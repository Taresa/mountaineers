import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTICLES } from "@/content/help";

const find = async (params: Promise<{ slug: string }>) => { const { slug } = await params; return ARTICLES.find((a) => a.slug === slug); };

export async function generateMetadata({ params }: PageProps<"/help/[slug]">): Promise<Metadata> {
  const a = await find(params);
  return a ? { title: a.title, description: a.summary } : { title: "Not found" };
}

export default async function HelpArticle({ params }: PageProps<"/help/[slug]">) {
  const a = await find(params);
  if (!a) notFound();
  return (
    <article className="max-w-3xl">
      <p><Link href="/help" className="font-semibold text-brand-strong underline">← Help</Link></p>
      <h1 className="mt-3 text-3xl font-bold">{a.title}</h1>
      <p className="mt-2 text-lg text-ink-soft">{a.summary}</p>
      <ol className="mt-5 max-w-prose list-decimal space-y-2 pl-6">{a.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      {a.note && <p className="card mt-5 p-4 text-ink-soft">{a.note}</p>}
    </article>
  );
}
