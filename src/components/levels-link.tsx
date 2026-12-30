import Link from "next/link";
import { ACTIVITIES, type ActivityKey } from "@/lib/activities";

/**
 * A link to what the levels mean, opened at one activity when we know it. Inside a form, pass newTab so that
 * reading the page doesn't throw away what has been typed.
 */
export function LevelsLink({ activity, newTab, children = "What do these levels mean?" }: { activity?: ActivityKey; newTab?: boolean; children?: string }) {
  const href = activity && ACTIVITIES[activity].levels ? `/levels#${activity}` : "/levels";
  return (
    <Link href={href} {...(newTab ? { target: "_blank", rel: "noopener" } : {})} className="text-sm font-semibold text-brand-strong underline">
      {children}{newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}
