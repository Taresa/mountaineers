"use client";

import { setProfileItem } from "@/app/actions";
import { useAction } from "./action-form";

/** Keeps one thing on your profile, or takes it off. Hidden things stay visible to you. */
export function ShowToggle({ item, hidden, what }: { item: string; hidden: boolean; what: string }) {
  const { pending, run, message } = useAction();
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-sm">
      {hidden && <span className="pill bg-sunken text-ink-soft">Hidden from others</span>}
      <button type="button" disabled={pending} onClick={() => run(() => setProfileItem(item, !hidden))} className="min-h-9 cursor-pointer font-semibold text-brand-strong underline">
        {hidden ? "Show" : "Hide"}<span className="sr-only"> {what}</span>
      </button>
      {message}
    </span>
  );
}
