import type { Metadata } from "next";
import { NotForYou } from "@/components/not-for-you";
import { RenewButton } from "@/components/renew-button";
import { CATEGORIES, membershipStatus } from "@/lib/membership";
import { formatFullDate, pacificParts } from "@/lib/pacific";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Renew membership" };

export default async function Renew() {
  const { member } = await getViewer();
  if (!member) return <NotForYou who="Members" what="renew a membership" />;
  const current = membershipStatus(member.renewsOn, pacificParts(new Date().getTime()).date) === "current";
  const { label, dues } = CATEGORIES[member.category];
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold">Renew membership</h1>
      <section className="card mt-4 space-y-3 p-5">
        <p className="flex flex-wrap items-center gap-2"><span className={`pill ${current ? "bg-brand-soft text-brand-strong" : "bg-glow-soft text-glow-ink"}`}>{current ? "Current" : "Lapsed"}</span>{current ? "Renews on" : "Expired on"} {formatFullDate(member.renewsOn)}.</p>
        <p>{label} dues are ${dues} for 12 months.</p>
        <p className="text-muted">This is a demo, so the button adds a year and takes no payment.</p>
        <RenewButton key={member.id} label="Add a year" />
      </section>
    </div>
  );
}
