import Link from "next/link";

/** Events and Open to go share a place. Members only: visitors have nothing under the second tab. */
export function EventsTabs({ current, waiting }: { current: "events" | "open"; waiting: number }) {
  const cls = (on: boolean) => `inline-flex min-h-11 items-center gap-1.5 border-b-4 px-3 font-bold ${on ? "border-spruce" : "border-transparent text-ink-soft hover:border-line-strong"}`;
  return (
    <nav aria-label="Events sections" className="mb-6 flex gap-1 border-b border-line">
      <Link href="/events" className={cls(current === "events")} aria-current={current === "events" ? "page" : undefined}>Events</Link>
      <Link href="/open" className={cls(current === "open")} aria-current={current === "open" ? "page" : undefined}>Open to go{waiting > 0 && <span className="rounded-full bg-spruce px-1.5 text-sm text-white">{waiting}<span className="sr-only"> waiting</span></span>}</Link>
    </nav>
  );
}
