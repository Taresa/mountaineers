import type { Metadata } from "next";
import { GROUP_ABOUT } from "@/content/groups";
import Link from "next/link";
import { JoinButton } from "@/components/follow-buttons";
import { NotForYou } from "@/components/not-for-you";
import { ACTIVITIES, GROUPS } from "@/lib/activities";
import { activitiesIn, GROUP_KEYS, inGroup, isAutomatic } from "@/lib/groups";
import { joinedGroups } from "@/lib/spaces";
import { getViewer, isOfficer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Activity groups" };

export default async function Groups() {
  const viewer = await getViewer();
  const me = viewer.member;
  if (!me) return <NotForYou who="Members" what="join activity groups" />;
  const joined = await joinedGroups(me.id);
  return (
    <>
      <h1 className="text-3xl font-bold">Activity groups</h1>
      <p className="mt-2 text-ink-soft">Join a group to read and post in its discussion and share files.</p>
      {(isOfficer(viewer) || me.headsGroups.length > 0) && <p className="mt-3"><Link href="/groups/manage" className="btn btn-outline">Manage leaders</Link></p>}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {GROUP_KEYS.map((g) => (
          <li key={g} className="card flex flex-col gap-3 p-5">
            <div>
              <h2 className="text-lg font-bold"><Link href={`/groups/${g}`} className="text-brand-strong underline">{GROUPS[g]}</Link></h2>
              <p className="mt-1 text-ink-soft">{GROUP_ABOUT[g]}</p>
              <p className="mt-2 text-sm text-muted">{activitiesIn(g).map((a) => ACTIVITIES[a].label).join(", ")}</p>
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-2">
              {inGroup(g, joined) && <span className="pill bg-brand-soft text-brand-strong">You&apos;re in</span>}
              {!isAutomatic(g) && <JoinButton group={g} joined={joined.includes(g)} name={GROUPS[g]} />}
              {isAutomatic(g) && <span className="text-sm text-muted">Every member</span>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
