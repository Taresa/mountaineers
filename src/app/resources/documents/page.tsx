import type { Metadata } from "next";
import Link from "next/link";
import { NotForYou } from "@/components/not-for-you";
import { OnlineResources } from "@/components/sections";
import { DOCUMENTS, type DocGroup } from "@/content/documents";
import { LINK_GROUPS } from "@/content/links";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Member resources" };

const GROUPS: [DocGroup, string][] = [["members", "For members"], ["leaders-before", "Trip leaders: before the trip"], ["leaders-hurt", "If someone gets hurt"], ["guides", "Guides and policies"]];

export default async function Documents({ searchParams }: PageProps<"/resources/documents">) {
  if (!(await getViewer()).member) return <NotForYou who="Members" what="see member resources" />;
  const q = String((await searchParams).q ?? "").trim().toLowerCase().slice(0, 60);
  const found = DOCUMENTS.filter((d) => !q || `${d.title} ${d.summary}`.toLowerCase().includes(q));
  const links = LINK_GROUPS.map((g) => ({ ...g, links: g.links.filter(([label]) => !q || `${g.title} ${label}`.toLowerCase().includes(q)) })).filter((g) => g.links.length);
  const list = (title: string, docs: typeof DOCUMENTS) => docs.length > 0 && (
    <section key={title} className="mt-8">
      <h2 className="text-2xl font-bold">{title}</h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {docs.map((d) => <li key={d.slug} className="py-3"><Link href={`/resources/documents/${d.slug}`} className="font-bold text-brand-strong underline">{d.title}</Link><p className="text-ink-soft">{d.summary}</p></li>)}
      </ul>
    </section>
  );
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold">Member resources</h1>
      <p className="mt-2 text-ink-soft">Documents, forms and links. The documents are sample versions written for this demo.</p>
      <form className="mt-4 flex flex-wrap items-end gap-2" action="/resources/documents">
        <label className="min-w-0 flex-1 font-semibold">Search documents and links<input name="q" defaultValue={q} className="field mt-1" placeholder="Try waiver, bylaws or avalanche" /></label>
        <button type="submit" className="btn btn-primary">Search</button>
      </form>
      {!q && list("Most used", DOCUMENTS.filter((d) => d.mostUsed))}
      {GROUPS.map(([key, title]) => list(title, found.filter((d) => d.group === key)))}
      <section className="mt-8">
        <h2 className="text-2xl font-bold">Nonprofit filings</h2>
        <p className="mt-2 text-ink-soft">None are posted here. A real club would share its IRS letter and annual returns; ask treasurer@mountaineers.example (made up).</p>
      </section>
      {links.length > 0 && <section className="mt-8"><h2 className="text-2xl font-bold">Online resources</h2><OnlineResources groups={links} /></section>}
      {q && !found.length && !links.length && <p className="mt-6 font-medium">Nothing matches “{q}”.</p>}
    </div>
  );
}
