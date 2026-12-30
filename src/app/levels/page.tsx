import type { Metadata } from "next";
import { LEVEL_GUIDE, type LevelTable } from "@/content/levels";
import { ACTIVITIES, ACTIVITY_KEYS, type ActivityKey } from "@/lib/activities";

export const metadata: Metadata = { title: "Difficulty levels", description: "What easy, moderate and strenuous, or beginner to advanced, mean for each activity." };

/** A table on wide screens. On a phone each measure stacks, with the level named beside each value, so nothing scrolls sideways. */
function Levels({ activity, table }: { activity: ActivityKey; table: LevelTable }) {
  const names = ACTIVITIES[activity].levels!;
  return (
    <div className="card mt-3 p-4">
      <table className="block w-full text-left sm:table sm:table-fixed">
        <caption className="sr-only">{table.title ?? ACTIVITIES[activity].label} levels</caption>
        <thead className="hidden sm:table-header-group">
          <tr><th scope="col" className="py-2 pr-3">Measure</th>{names.map((n) => <th key={n} scope="col" className="py-2 pr-3">{n}</th>)}</tr>
        </thead>
        <tbody className="block divide-y divide-line sm:table-row-group">
          {table.rows.map(([measure, ...values]) => (
            <tr key={measure} className="block py-2.5 sm:table-row">
              <th scope="row" className="block font-bold sm:table-cell sm:py-2.5 sm:pr-3 sm:align-top">{measure}</th>
              {values.map((v, i) => <td key={i} className="block sm:table-cell sm:py-2.5 sm:pr-3 sm:align-top"><span className="font-semibold text-muted sm:hidden">{names[i]}: </span>{v}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-sm text-muted">{table.note}{table.source && <> <a href={table.source.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-strong underline">{table.source.label}<span className="sr-only"> (opens in a new tab)</span></a></>}</p>
    </div>
  );
}

export default function DifficultyLevels() {
  const rated = ACTIVITY_KEYS.filter((k) => LEVEL_GUIDE[k]);
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold">Difficulty levels</h1>
      <p className="mt-2 max-w-prose text-lg text-ink-soft">A trip takes the highest level that any one measure reaches. A level is advice: it never stops you from signing up.</p>
      <p role="note" className="mt-3 max-w-prose rounded-lg bg-glow-soft p-3 font-medium text-glow-ink">These are drafts that activity chairs haven&apos;t reviewed. This is a demo, so don&apos;t plan a real trip from them.</p>
      <nav aria-label="Activities" className="mt-4">
        <ul className="flex flex-wrap gap-1.5">{rated.map((k) => <li key={k}><a href={`#${k}`} className="choice"><span aria-hidden>{ACTIVITIES[k].emoji}</span>{ACTIVITIES[k].label}</a></li>)}</ul>
      </nav>
      {rated.map((k) => (
        <section key={k} id={k} className="mt-8 scroll-mt-4">
          <h2 className="text-2xl font-bold"><span aria-hidden>{ACTIVITIES[k].emoji}</span> {ACTIVITIES[k].label}</h2>
          {LEVEL_GUIDE[k]!.map((t) => (
            <div key={t.title ?? k} className="mt-4">
              {t.title && <h3 className="text-lg font-bold">{t.title}</h3>}
              <p className="text-ink-soft">{t.about}</p>
              <Levels activity={k} table={t} />
            </div>
          ))}
        </section>
      ))}
      <p className="mt-8 max-w-prose text-ink-soft">Cabin, social, service, meeting and conservation events have no difficulty level.</p>
    </div>
  );
}
