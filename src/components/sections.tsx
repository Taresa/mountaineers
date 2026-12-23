import Link from "next/link";
import type { Section } from "@/content/types";

export function Sections({ sections }: { sections: Section[] }) {
  return (
    <div className="mt-6 space-y-6">
      {sections.map((s, i) => (
        <section key={i}>
          {s.heading && <h2 className="text-xl font-bold">{s.heading}</h2>}
          {s.text?.map((t, n) => <p key={n} className="mt-2 max-w-prose leading-relaxed">{t}</p>)}
          {s.list && <ul className="mt-2 max-w-prose list-disc space-y-1 pl-5">{s.list.map((t, n) => <li key={n}>{t}</li>)}</ul>}
          {!!s.fields?.length && s.fields.map((f) => <p key={f} className="mt-5 flex items-end gap-3"><span className="shrink-0 font-medium">{f}</span><span aria-hidden className="min-h-6 flex-1 border-b border-line-strong" /></p>)}
          {!!s.links?.length && <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2">{s.links.map((l, n) => l.href.startsWith("/") ? <Link key={n} href={l.href} className="font-semibold text-brand-strong underline">{l.label}</Link> : <a key={n} href={l.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-strong underline">{l.label}<span className="sr-only"> (opens in a new tab)</span></a>)}</p>}
        </section>
      ))}
    </div>
  );
}

export function OnlineResources({ groups }: { groups: { title: string; links: [string, string][] }[] }) {
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      {groups.map((g) => (
        <section key={g.title} className="card p-5">
          <h3 className="font-bold">{g.title}</h3>
          <ul className="mt-2 space-y-1">{g.links.map(([label, href]) => <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" className="text-brand-strong underline">{label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}</ul>
        </section>
      ))}
    </div>
  );
}
