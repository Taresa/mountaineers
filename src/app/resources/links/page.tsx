import type { Metadata } from "next";
import { OnlineResources } from "@/components/sections";
import { LINK_GROUPS } from "@/content/links";

export const metadata: Metadata = { title: "Online resources", description: "Outside sites for trip conditions, safety and conservation." };

export default function Links() {
  return (
    <>
      <h1 className="text-3xl font-bold">Online resources</h1>
      <p className="mt-2 text-ink-soft">These go to other organizations&apos; sites.</p>
      <OnlineResources groups={LINK_GROUPS} />
    </>
  );
}
