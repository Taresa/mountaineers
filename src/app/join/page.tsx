import type { Metadata } from "next";
import { JoinForm } from "@/components/join-form";
import { pacificParts } from "@/lib/pacific";

export const metadata: Metadata = { title: "Join the club", description: "How to apply for membership, and the membership types." };

export default function Join() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold sm:text-4xl">Join the club</h1>
      <p className="mt-2 max-w-prose text-lg text-ink-soft">One application per person. Each membership runs 12 months from the day you join.</p>
      <JoinForm today={pacificParts(new Date().getTime()).date} />
    </div>
  );
}
