"use client";

import { renewMembership } from "@/app/actions";
import { useAction } from "./action-form";

export function RenewButton({ label }: { label: string }) {
  const { pending, run, message } = useAction();
  return <div className="flex flex-wrap items-center gap-3"><button type="button" disabled={pending} onClick={() => run(() => renewMembership())} className="btn btn-primary">{pending ? "Renewing…" : label}</button>{message}</div>;
}
