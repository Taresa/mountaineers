"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";

/**
 * Remembers the last event search in this tab, so leaving the results and coming back by any route brings back the
 * same filters and sort. The URL is still what decides the results; this only supplies the link.
 */
const HREF = "events:last";
const OPENED = "events:opened";
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
const read = (key: string) => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null; // storage can be blocked; the plain link still works
  }
};
function write(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {}
  listeners.forEach((fn) => fn());
}

export const rememberSearch = (href: string) => read(HREF) !== href && write(HREF, href);
export const rememberOpened = (path: string | null) => write(OPENED, path);

const useLastSearch = () => useSyncExternalStore(subscribe, () => read(HREF) ?? "/events", () => "/events");

export function EventsLink({ children, ...rest }: { children: ReactNode; className?: string; "aria-current"?: "page" }) {
  return <Link href={useLastSearch()} {...rest}>{children}</Link>;
}

/** Goes back through history when the event was opened from the results, which also restores the scroll position. */
export function BackToResults({ path }: { path: string }) {
  const router = useRouter();
  const href = useLastSearch();
  return (
    <Link
      href={href}
      onClick={(e) => {
        if (read(OPENED) !== path || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        router.back();
      }}
      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-strong underline-offset-4 hover:underline"
    >
      <span aria-hidden>←</span> Back to events
    </Link>
  );
}
