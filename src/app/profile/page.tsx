import { PhoneAsks } from "@/components/phone-asks";
import { fullName, nameOf } from "@/lib/names";
import type { Metadata } from "next";
import { NotForYou } from "@/components/not-for-you";
import { Avatar } from "@/components/avatar";
import { Badges } from "@/components/badges";
import { AvatarForm } from "@/components/avatar-form";
import { PastEvents } from "@/components/past-events";
import { Person } from "@/components/person";
import { avatars } from "@/lib/avatars";
import { ProfileForm } from "@/components/profile-form";
import { ShowToggle } from "@/components/show-toggle";
import Link from "next/link";
import { CATEGORIES, membershipStatus } from "@/lib/membership";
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
      {nameOf(member) !== fullName(member) && <p className="mt-2 text-muted">Name on record: {fullName(member)}.</p>}
      {member.hidden && <p className="mt-2 font-medium">Only you can see your profile, because you left the member directory.</p>}
      <p className="mt-2 text-ink-soft">{CATEGORIES[member.category].label} member since {day(member.joinedOn)}.</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Avatar id={member.id} first={member.firstName} last={member.lastName} size="lg" />
        <AvatarForm key={member.id} has={(await avatars()).has(member.id)} />
      </div>
      <p className="mt-2"><Link href={`/members/${member.id}`} className="font-semibold text-brand-strong underline">See what others see</Link></p>
      <section aria-label="What others see" className="card mt-4 p-4">
        <h2 className="text-xl font-bold">What others see</h2>
        <p className="mt-1 text-ink-soft">Hide anything you don&apos;t want on your profile. Your name and club roles always show. You can also hide single badges and past events below.</p>
        <ul className="mt-2">{([["photo", "Photo"], ["phone", "Phone number"], ["bio", "Introduction"], ["interests", "What I enjoy"]] as const).map(([key, label]) => <li key={key} className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{label}</span><ShowToggle item={key} hidden={member.hiddenItems.includes(key)} what={key === "interests" ? "what I enjoy" : label.toLowerCase()} /></li>)}</ul>
      </section>
      {member.phone && <PhoneAsks memberId={member.id} />}
      <Badges memberId={member.id} owner />
      <section aria-label="Membership" className="card mt-4 mb-6 p-4">
        <p className="flex flex-wrap items-center gap-2"><span className={`pill ${current ? "bg-brand-soft text-brand-strong" : "bg-glow-soft text-glow-ink"}`}>{current ? "Current" : "Lapsed"}</span>{current ? "Renews on" : "Expired on"} {day(member.renewsOn)}.</p>
        <p className="mt-2"><Link href="/renew" className="font-semibold text-brand-strong underline">Renew membership</Link></p>
      </section>
      {/* Keyed so that switching roles loads the new person's answers. */}
      <ProfileForm key={member.id} member={{ phone: member.phone, displayName: member.displayName, bio: member.bio, emergencyName: member.emergencyName, emergencyPhone: member.emergencyPhone, hidden: member.hidden, interests: member.interests, levels: member.levels }} />
      <PastEvents memberId={member.id} owner />
    </div>
  );
}
