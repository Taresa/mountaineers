import type { Metadata } from "next";
import { NotForYou } from "@/components/not-for-you";
import { Person } from "@/components/person";
import { ProfileForm } from "@/components/profile-form";
import { CATEGORIES } from "@/lib/membership";
import { formatLongDay } from "@/lib/pacific";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Profile" };
const day = (d: string) => formatLongDay(Date.parse(`${d}T20:00:00Z`)).replace(/^\w+, /, "");

export default async function Profile() {
  const { member } = await getViewer();
  if (!member) return <NotForYou who="Members" what="set up a profile" />;
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl"><Person member={member} interests /></h1>
      <p className="mt-2 mb-6 text-ink-soft">{CATEGORIES[member.category].label} member since {day(member.joinedOn)}. Renews on {day(member.renewsOn)}.</p>
      {/* Keyed so that switching roles loads the new person's answers. */}
      <ProfileForm key={member.id} member={{ bio: member.bio, emergencyName: member.emergencyName, emergencyPhone: member.emergencyPhone, hidden: member.hidden, interests: member.interests, levels: member.levels }} />
    </div>
  );
}
