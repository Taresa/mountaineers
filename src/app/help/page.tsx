import type { Metadata } from "next";
import Link from "next/link";
import { HelpAsk } from "@/components/help-ask";
import { ARTICLES } from "@/content/help";

export const metadata: Metadata = { title: "Help", description: "Step-by-step help for signing up, waivers, groups and posting events." };

export default function Help() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">Help</h1>
      <HelpAsk titles={Object.fromEntries(ARTICLES.map((a) => [a.slug, a.title]))} />
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {ARTICLES.map((a) => (
          <li key={a.slug} className="card relative p-4 hover:border-brand">
            <h2 className="font-bold"><Link href={`/help/${a.slug}`} className="after:absolute after:inset-0 after:rounded-card">{a.title}</Link></h2>
            <p className="mt-1 text-ink-soft">{a.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
