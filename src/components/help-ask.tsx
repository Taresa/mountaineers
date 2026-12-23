"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { askHelp, type HelpResult } from "@/app/help-actions";

export function HelpAsk({ titles }: { titles: Record<string, string> }) {
  const [pending, start] = useTransition();
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<HelpResult | null>(null);
  const links = (slugs: string[]) => <ul className="mt-2 space-y-1">{slugs.map((s) => <li key={s}><Link href={`/help/${s}`} className="font-semibold text-brand-strong underline">{titles[s]}</Link></li>)}</ul>;
  return (
    <div className="card mt-6 p-5">
      <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); start(async () => setResult(await askHelp(question))); }}>
        <label className="min-w-0 flex-1 text-sm font-semibold">Ask a question<input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={200} placeholder="How do I get off a waitlist?" className="field mt-1" /></label>
        <button type="submit" disabled={pending || question.trim().length < 3} className="btn btn-primary">{pending ? "Looking…" : "Ask"}</button>
      </form>
      <div role="status">
        {!pending && result && !result.ok && <p className="mt-3 font-medium text-glow-ink">{result.error}</p>}
        {!pending && result?.ok && result.by === "ai" && (result.answer
          ? <div className="mt-4"><p className="max-w-prose leading-relaxed">{result.answer}</p><p className="mt-3 text-sm font-semibold text-muted">Written by AI from these articles. Check them for the exact steps.</p>{links(result.slugs)}</div>
          : <p className="mt-4">The help articles don&apos;t cover that.</p>)}
        {!pending && result?.ok && result.by === "rules" && (
          <div className="mt-4">
            <p className="text-sm text-muted">{{ off: "AI answers are off, so these are the closest articles.", limit: "The demo's AI limit for today is used up, so these are the closest articles.", unavailable: "The AI didn't respond, so these are the closest articles." }[result.why]}</p>
            {result.slugs.length ? links(result.slugs) : <p className="mt-2">No article matches. Try other words, or browse the list below.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
