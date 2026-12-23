"use client";

import { useState } from "react";
import { restoreVersion, savePage } from "@/app/edit-actions";
import type { EditableContent, EditableSection, EditKind } from "@/lib/editable";
import { useAction } from "./action-form";

type Draft = { key: number; heading: string; text: string; list: string; links: string; fields?: string[] };
const toDraft = (s: EditableSection, key: number): Draft => ({ key, heading: s.heading, text: s.text.join("\n\n"), list: s.list.join("\n"), links: s.links.map((l) => `${l.label} | ${l.href}`).join("\n"), fields: s.fields });
const lines = (v: string, by: RegExp) => v.split(by).map((s) => s.trim()).filter(Boolean);
const fromDraft = ({ heading, text, list, links, fields }: Draft): EditableSection => ({
  heading, text: lines(text, /\n\s*\n/), list: lines(list, /\n/), fields,
  links: lines(links, /\n/).map((l) => { const at = l.lastIndexOf("|"); return at < 0 ? { label: l, href: l } : { label: l.slice(0, at).trim(), href: l.slice(at + 1).trim() }; }),
});

const FIELDS: Record<EditKind, [string, string, boolean][]> = {
  page: [["title", "Title", false], ["intro", "Introduction", true]],
  school: [["name", "Name", false], ["about", "About the course", true], ["tuition", "Tuition", false], ["size", "Class size", false], ["minAge", "Minimum age", false], ["needs", "You need", false]],
};

export function PageEditor({ kind, slug, content }: { kind: EditKind; slug: string; content: EditableContent }) {
  const { pending, run, message } = useAction();
  const values = content as unknown as Record<string, string>;
  const [top, setTop] = useState(() => Object.fromEntries(FIELDS[kind].map(([k]) => [k, values[k]])));
  const [sections, setSections] = useState(() => content.sections.map(toDraft));
  const change = (key: number, patch: Partial<Draft>) => setSections((all) => all.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  const move = (i: number, by: number) => setSections((all) => { const next = [...all]; [next[i], next[i + by]] = [next[i + by], next[i]]; return next; });
  const area = (label: string, value: string, set: (v: string) => void, rows: number) => <label className="block text-sm font-semibold">{label}<textarea value={value} onChange={(e) => set(e.target.value)} rows={rows} className="field mt-1" /></label>;
  return (
    <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); run(() => savePage(kind, slug, { ...top, sections: sections.map(fromDraft) })); }}>
      {FIELDS[kind].map(([k, label, long]) => <div key={k}>{long ? area(label, top[k], (v) => setTop({ ...top, [k]: v }), 3) : <label className="block text-sm font-semibold">{label}<input value={top[k]} onChange={(e) => setTop({ ...top, [k]: e.target.value })} className="field mt-1" /></label>}</div>)}
      {sections.map((s, i) => (
        <fieldset key={s.key} className="card space-y-3 p-4">
          <legend className="px-1 font-bold">Section {i + 1}</legend>
          <label className="block text-sm font-semibold">Heading<input value={s.heading} onChange={(e) => change(s.key, { heading: e.target.value })} className="field mt-1" /></label>
          {area("Paragraphs (leave a blank line between them)", s.text, (v) => change(s.key, { text: v }), 4)}
          {area("Bullet points (one per line)", s.list, (v) => change(s.key, { list: v }), 3)}
          {area("Links (one per line: name | address)", s.links, (v) => change(s.key, { links: v }), 2)}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="btn btn-outline">Move up<span className="sr-only"> section {i + 1}</span></button>
            <button type="button" disabled={i === sections.length - 1} onClick={() => move(i, 1)} className="btn btn-outline">Move down<span className="sr-only"> section {i + 1}</span></button>
            <button type="button" onClick={() => setSections((all) => all.filter((x) => x.key !== s.key))} className="btn btn-outline">Delete section<span className="sr-only"> {i + 1}</span></button>
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setSections((all) => [...all, { key: all.reduce((n, s) => Math.max(n, s.key), 0) + 1, heading: "", text: "", list: "", links: "" }])} className="btn btn-outline">Add a section</button>
        <button type="submit" disabled={pending} className="btn btn-primary">{pending ? "Saving…" : "Save and publish"}</button>
        {message}
      </div>
    </form>
  );
}

export function RestoreButton({ kind, slug, id, when }: { kind: EditKind; slug: string; id: number; when: string }) {
  const { pending, run, message } = useAction();
  return (
    <>
      {/* The page reloads so the form shows the restored text. */}
      <button type="button" disabled={pending} onClick={() => run(async () => { const r = await restoreVersion(kind, slug, id); if (r.ok) window.location.reload(); return r; })} className="btn btn-outline">Restore<span className="sr-only"> the version from {when}</span></button>
      {message}
    </>
  );
}
