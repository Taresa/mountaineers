"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { askSearch, type AskResult } from "@/app/actions";

const EXAMPLES = ["Easy snowshoe with spots left", "Hikes next weekend that fit my level", "Climbing on a weekday"];
const WHY = { off: "AI is off, so simple rules read this.", limit: "Today's AI limit is used up, so simple rules read this.", unavailable: "The AI didn't answer, so simple rules read this." };

/** The home page and the results each have their own search box, so the last answer is kept here to survive the move. */
const last: { text: string; result: AskResult | null } = { text: "", result: null };
const same = (a: string, b: string) => new URLSearchParams(a).toString() === new URLSearchParams(b).toString();

/** Plain-language search. It only sets the ordinary filters, which then show as chips to check and change. */
export function AskBar({ examples = false }: { examples?: boolean }) {
  const router = useRouter();
  const here = useSearchParams().toString();
  const path = usePathname();
  const [carried] = useState(() => !examples && last.result?.ok && same(last.result.query, here));
  const [text, setText] = useState(carried ? last.text : "");
  const [result, setResult] = useState<AskResult | null>(carried ? last.result : null);
  const [pending, start] = useTransition();
  const ask = (words: string) => start(async () => {
    setText(words);
    const r = await askSearch(words);
    setResult(r);
    Object.assign(last, { text: words, result: r });
    if (r.ok && r.query) router.push(`/events?${r.query}`);
    // Nothing to filter by: don't leave the last search's filters looking like the answer to this one.
    else if (r.ok && path === "/events" && here) router.push(path);
  });
  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="ask" className="sr-only">Describe the kind of event you want</label>
        <input id="ask" value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Describe your ideal outing" className="field flex-1" autoComplete="off" />
        <button type="submit" disabled={pending || text.trim().length < 3} className="btn btn-glow">{pending ? "Reading…" : "Find events"}</button>
      </form>
      {examples && (
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((x) => <button key={x} type="button" disabled={pending} onClick={() => ask(x)} className="min-h-9 cursor-pointer rounded-full border border-spruce/35 bg-white px-3 text-sm font-medium text-spruce-deep hover:border-spruce">{x}</button>)}
        </div>
      )}
      <div role="status" className="text-sm">
        {result && !pending && (!result.ok || !result.query || same(result.query, here)) && (
          <p className="mt-2">
            {!result.ok ? result.error : (
              <>
                {result.by === "ai" ? "Read by AI." : WHY[result.why ?? "off"]}{" "}
                {result.query ? "The filters it chose are shown with the results." : "It didn't find anything to filter by. Try naming an activity, a day or a difficulty."}
                {result.notUsed.length > 0 && ` Not used: ${result.notUsed.join(", ")}.`}
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
