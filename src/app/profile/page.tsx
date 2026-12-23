import type { Metadata } from "next";
import { NotForYou } from "@/components/not-for-you";
import { Avatar } from "@/components/avatar";
import { AvatarForm } from "@/components/avatar-form";
import { Person } from "@/components/person";
import { avatars } from "@/lib/avatars";
import { ProfileForm } from "@/components/profile-form";
import { CATEGORIES, membershipStatus, RENEW_URL } from "@/lib/membership";
import { formatLongDay, pacificParts } from "@/lib/pacific";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Profile" };
const day = (d: string) => formatLongDay(Date.parse(`${d}T20:00:00Z`)).replace(/^\w+, /, "");

export default async function Profile() {
  const { member } = await getViewer();
  if (!member) return <NotForYou who="Members" what="set up a profile" />;
  const current = membershipStatus(member.renewsOn, pacificParts(new Date().getTime()).date) === "current";
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl"><Person member={{ ...member, id: undefined }} interests /></h1>
      <p className="mt-2 text-ink-soft">{CATEGORIES[member.category].label} member since {day(member.joinedOn)}.</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Avatar id={member.id} first={member.firstName} last={member.lastName} size="lg" />
        <AvatarForm key={member.id} has={(await avatars()).has(member.id)} />
      </div>
      <section aria-label="Membership" className="card mt-4 mb-6 p-4">
        <p className="flex flex-wrap items-center gap-2"><span className={`pill ${current ? "bg-brand-soft text-brand-strong" : "bg-glow-soft text-glow-ink"}`}>{current ? "Current" : "Lapsed"}</span>{current ? "Renews on" : "Expired on"} {day(member.renewsOn)}.</p>
        <p className="mt-2"><a href={RENEW_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-strong underline">Renew on the club&apos;s payment page</a></p>
        <p className="mt-1 text-sm text-muted">That is the club&apos;s real DonorBox page and takes real money. This test version has made-up members, so paying there won&apos;t change anything here.</p>
      </section>
      {/* Keyed so that switching roles loads the new person's answers. */}
      <ProfileForm key={member.id} member={{ bio: member.bio, emergencyName: member.emergencyName, emergencyPhone: member.emergencyPhone, hidden: member.hidden, interests: member.interests, levels: member.levels }} />
    </div>
  );
}
