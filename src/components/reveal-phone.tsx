"use client";

import { useState, useTransition } from "react";
import { revealEventPhone, revealPhone } from "@/app/actions";

/** A phone number, fetched only when someone asks for it. */
export function RevealPhone({ of, id, label = "Show phone number" }: { of: "member" | "event"; id: number; label?: string }) {
  const [shown, setShown] = useState<{ phone?: string; error?: string }>({});
  const [pending, start] = useTransition();
  if (shown.phone) return <a href={`tel:${shown.phone.replace(/[^0-9+]/g, "")}`} className="font-bold text-brand-strong underline">{shown.phone}</a>;
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" disabled={pending} onClick={() => start(async () => { const r = await (of === "event" ? revealEventPhone(id) : revealPhone(id)); setShown(r.ok ? { phone: r.phone } : { error: r.error }); })} className="btn btn-outline">{pending ? "Fetching…" : label}</button>
      <span role="status" className="text-sm text-muted">{shown.error}</span>
    </span>
  );
}
