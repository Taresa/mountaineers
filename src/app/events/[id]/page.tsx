import { phoneOnEvent } from "@/lib/phone";
import { RevealPhone } from "@/components/reveal-phone";
import { nameOf } from "@/lib/names";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import NotFound from "@/app/not-found";
import { CancelEvent, GuestSignUp, MemberWaiver, PackingList, PaperWaiverButton, PlusOne, RequestButtons, WaitlistOrder, ReviewEvent, Share, SignUp } from "@/components/event-actions";
import { LevelPill } from "@/components/event-card";
import { LevelsLink } from "@/components/levels-link";
import { BackToResults } from "@/components/last-search";
import { AddPerson, CoLeaderRemove } from "@/components/leader-actions";
import { Person } from "@/components/person";
import { NameLink } from "@/components/name-link";
import { Space } from "@/components/space";
import { FollowButton } from "@/components/follow-buttons";
import { followers } from "@/lib/notify";
import { ACTIVITIES, activitiesFor, essentials, GROUPS, isLeading, KINDS, levelWarning } from "@/lib/activities";
import { formatDay, formatLongDay, formatTime, hasNoTime, pacificParts, startTime } from "@/lib/pacific";
import { getEvent, getRoster, lastEmergencyContact, listMembers } from "@/lib/queries";
import { spaceAccess } from "@/lib/spaces";
import { onPaper, type Waiver } from "@/lib/waiver";
import { canAddLeaders, canManage, canReview, getViewer } from "@/lib/viewer";

function WaiverStatus({ waiver }: { waiver: Waiver | null }) {
  if (!waiver) return <p className="text-sm font-medium text-glow-ink">Waiver missing: sign on paper at the meeting spot</p>;
  if (onPaper(waiver)) return <p className="text-sm font-medium">Waiver signed on paper, recorded {formatDay(waiver.signedAt)}</p>;
  return <p className="text-sm font-medium">Waiver signed online {formatDay(waiver.signedAt)}. Emergency contact: {waiver.emergencyName}, {waiver.emergencyPhone}</p>;
}

/** Only the event's own page for people allowed to see it; anything not published looks like it doesn't exist. */
async function load(params: Promise<{ id: string }>) {
  const [row, viewer] = await Promise.all([getEvent(Number((await params).id)), getViewer()]);
  if (!row) return "missing";
  const manage = canManage(viewer, row.event);
  const seesImport = !!row.event.externalUrl && !!viewer.member?.officerTitle;
  if ((row.event.status === "pending" || row.event.status === "returned") && !manage && !seesImport) return "hidden";
  return { ...row, viewer, manage };
}

export async function generateMetadata({ params }: PageProps<"/events/[id]">): Promise<Metadata> {
  const row = await load(params);
  if (typeof row === "string") return { title: "Event not found" };
  const { event: e } = row;
  // A members-only event tells outsiders nothing, including in a link preview.
  if (!row.viewer.member && !e.isPublic) return { title: "Members-only event", robots: { index: false } };
  // Link previews reach people outside the club, so they carry only title, date and area.
  const description = `${e.title}, ${formatDay(e.startsAt)} in ${e.area}`;
  // The date keeps the titles of a repeating event apart in search results.
  return { title: `${e.title}, ${formatDay(e.startsAt)}`, description, openGraph: { title: e.title, description, type: "website" }, ...(e.isPublic ? {} : { robots: { index: false } }) };
}

export default async function EventPage({ params }: PageProps<"/events/[id]">) {
  const row = await load(params);
  if (row === "missing") notFound();
  // Not notFound(): Next keeps that screen up after a role switch, even for a role that can see the event.
  if (row === "hidden") return <NotFound />;
  const { event: e, leader, viewer, manage } = row;
  const me = viewer.member;
  const activity = ACTIVITIES[e.activity];
  const path = `/events/${e.id}`;

  if (e.externalUrl) {
    if (e.status !== "approved" && !viewer.member?.officerTitle) return <NotFound />;
    return (
      <>
        <BackToResults path={path} />
        <section className="card mt-4 max-w-2xl p-6">
          <h1 className="text-3xl font-bold"><span aria-hidden>{activity.emoji}</span> {e.title}</h1>
          <p className="mt-2 text-lg text-ink-soft">{formatLongDay(e.startsAt)}, {startTime(e)}{e.area && `, ${e.area}`}</p>
          <p className="mt-3 font-medium">Run by {e.sourceName}, not by this club.</p>
          {e.description && <p className="mt-3">{e.description}</p>}
          <p className="mt-3 text-sm text-muted">{hasNoTime(e) ? "No time is listed. Visit their page to learn more or contact the organizer. There are no sign-ups here." : "There are no sign-ups here. Check the date and details on their page."}</p>
          <a href={e.externalUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4">See it at {e.sourceName}<span className="sr-only"> (opens in a new tab)</span></a>
        </section>
      </>
    );
  }
  const sameDay = pacificParts(e.startsAt).date === pacificParts(e.endsAt).date;

  if (!me && !e.isPublic) {
    return (
      <>
        <BackToResults path={path} />
        <section className="card mt-4 max-w-2xl p-6">
          <h1 className="text-3xl font-bold">Members-only event</h1>
          <p className="mt-4">Join the club to see the details and sign up.</p>
          <Link href="/join" className="btn btn-primary mt-4">Apply for membership</Link>
        </section>
      </>
    );
  }

  // Names go only to members, so visitors get counts and nothing else.
  const roster = await getRoster(e.id);
  const space = await spaceAccess(`event:${e.id}`, viewer);
  const going = roster.filter((r) => r.reg.status === "attending");
  const waiting = roster.filter((r) => r.reg.status === "waitlist");
  const requests = roster.filter((r) => r.reg.status === "requested");
  const myReg = roster.find((r) => r.member.id === me?.id)?.reg;
  const mine = myReg?.status ?? null;
  const plusOne = me ? roster.find((r) => r.reg.hostId === me.id) : undefined;
  const guestName = plusOne && `${plusOne.member.firstName} ${plusOne.member.lastName}`;
  // "Guest of Robin" beside a plus-one's name.
  const hostName = (hostId: number | null) => {
    const host = hostId ? roster.find((r) => r.member.id === hostId)?.member : undefined;
    return host && <NameLink id={host.id}>{nameOf(host).split(" ")[0]}</NameLink>;
  };
  const contact = me ? await lastEmergencyContact(me.id) : null;
  const left = Math.max(0, e.capacity - going.length);
  const past = e.startsAt <= new Date().getTime();
  const following = !!me && (await followers("event", String(e.id))).includes(me.id);
  const everyone = await listMembers();
  const coLeaders = e.coLeaders.flatMap((id) => everyone.find((m) => m.id === id) ?? roster.find((r) => r.member.id === id)?.member ?? []);
  const leaders = [leader, ...coLeaders].map((member) => ({ member, waiver: roster.find((r) => r.member.id === member.id)?.reg.waiver ?? null }));
  // Leaders are on the trip too, so they count toward the waivers.
  const signed = going.filter((r) => r.reg.waiver).length + leaders.filter((l) => l.waiver).length;
  const onTrip = going.length + leaders.length;
  const leading = isLeading(me?.id, e);
  const myWaiver = myReg?.waiver ?? null;
  const assigning = canAddLeaders(viewer, e) && !past && e.status !== "cancelled";
  const oneClick = me && me.category !== "junior" && contact?.emergencyName && contact.emergencyPhone ? { name: `${me.firstName} ${me.lastName}`, ...contact } : null;
  const warning = me && !leading ? levelWarning(e.activity, e.level, me.levels) : null;
  const facts = [
    ["When", sameDay ? `${formatLongDay(e.startsAt)}, ${formatTime(e.startsAt)} to ${formatTime(e.endsAt)}` : `${formatDay(e.startsAt)}, ${formatTime(e.startsAt)} to ${formatDay(e.endsAt)}, ${formatTime(e.endsAt)}`],
    ["Meet at", `${e.location}, ${e.area}`],
    e.miles || e.gainFt ? ["Route", [e.miles && `${e.miles / 10} miles`, e.gainFt && `${e.gainFt.toLocaleString("en-US")} ft of climbing`].filter(Boolean).join(", ")] : null,
    e.parking ? ["Parking", e.parking] : null,
    e.permit ? ["Permit", e.permit] : null,
  ].filter((f) => f !== null);
  const gear = [e.gear.length ? { name: "For this event", items: e.gear } : null, e.essentials ? essentials : null].filter((g) => g !== null);

  return (
    <>
      <BackToResults path={path} />
      {e.status !== "approved" && (
        <div role="status" className="card mt-3 border-glow bg-glow-soft p-4 text-glow-ink">
          <p className="font-bold">{{ pending: `Waiting for the ${GROUPS[activity.group]} group leader to review`, returned: "Sent back for changes", cancelled: "This event was cancelled" }[e.status]}</p>
          {e.status === "returned" && <p>{e.reviewNote} Edit it to send it in again.</p>}
        </div>
      )}
      <h1 className="mt-3 text-3xl leading-tight font-bold sm:text-4xl"><span aria-hidden>{activity.emoji}</span> {e.title}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <LevelPill activity={e.activity} level={e.level} />
        <span className="pill bg-sunken text-ink-soft">{activity.label}</span>
        <span className="pill bg-sunken text-ink-soft">{KINDS[e.kind]}</span>
        <span className="pill bg-sunken text-ink-soft">{e.openSignup ? "Open to the public" : e.isPublic ? "Public can view, members register" : "Members only"}</span>
      </div>
      <p className="mt-4">Led by <Person member={leader} />{coLeaders.map((m) => <span key={m.id}>, <Person member={m} /></span>)}</p>
      {phoneOnEvent(me?.id, e, leader, new Date().getTime(), true) && (phoneOnEvent(me?.id, e, leader, new Date().getTime(), leading || mine === "attending")
        ? <p className="mt-2"><RevealPhone key={e.id} of="event" id={e.id} label={`Show ${nameOf(leader).split(" ")[0]}'s phone number`} /></p>
        : <p className="mt-2 text-sm text-muted">{nameOf(leader).split(" ")[0]} shares a phone number with people who have a spot on this one.</p>)}
      {/* The sign-up box comes first so it is near the top on a phone. */}
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <aside className="space-y-4 lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 lg:self-start">
          <div className="card p-5">
            {e.status === "approved" && <p className={`mb-3 font-display text-2xl font-bold ${left ? "" : "text-glow-ink"}`}>{left ? `${left} of ${e.capacity} spots left` : "Full"}</p>}
            {past ? <p>This event has started.</p> : e.status !== "approved" ? <p>Sign-ups open once it&apos;s approved{e.status === "cancelled" && ", and this one is cancelled"}.</p> : !me && e.openSignup ? <GuestSignUp eventId={e.id} full={left === 0} approval={e.mode === "approval"} /> : !me ? (
              <><p>Members can sign up here. You&apos;re welcome to apply first.</p><Link href="/join" className="btn btn-primary mt-3 w-full">Apply for membership</Link></>
            ) : leading ? (
              <>
                <p className="font-medium">You&apos;re leading this one.{requests.length > 0 && <> <a href="#roster" className="text-brand-strong underline">{requests.length} waiting for your answer</a>.</>}</p>
                {contact && <MemberWaiver key={`${me.id}:${e.id}`} eventId={e.id} signedOn={myWaiver ? formatDay(myWaiver.signedAt) : null} paper={!!myWaiver && onPaper(myWaiver)} minor={me.category === "junior"} contact={contact} name={`${me.firstName} ${me.lastName}`} />}
              </>
            ) : (
              <>
                {warning && (!mine || mine === "cancelled") && <p className="mb-3 rounded-lg bg-glow-soft p-3 text-glow-ink">{warning} You can still sign up, and the leader will see this note. <LevelsLink activity={e.activity}>What the levels mean</LevelsLink></p>}
                {e.mode === "approval" && !mine && <p className="mb-3 text-ink-soft">The leader approves each person for this trip.</p>}
                <SignUp eventId={e.id} status={mine} full={left === 0} approval={e.mode === "approval"} oneClick={oneClick} guestName={guestName} />
                {contact && mine && mine !== "cancelled" && mine !== "declined" && <MemberWaiver key={`${me.id}:${e.id}`} eventId={e.id} signedOn={myWaiver ? formatDay(myWaiver.signedAt) : null} paper={!!myWaiver && onPaper(myWaiver)} minor={me.category === "junior"} contact={contact} name={`${me.firstName} ${me.lastName}`} />}
                {me.category !== "junior" && (mine === "attending" || mine === "requested" || mine === "waitlist") && (
                  <PlusOne key={`guest:${me.id}:${e.id}`} eventId={e.id} full={left === 0} guest={plusOne ? { name: guestName!, status: plusOne.reg.status, signed: !!plusOne.reg.waiver, token: plusOne.reg.inviteToken! } : null} />
                )}
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {e.status === "approved" && <Share title={e.title} path={path} />}
            {me && !leading && e.status === "approved" && !past && !["attending", "waitlist", "requested"].includes(mine ?? "") && <FollowButton kind="event" target={String(e.id)} on={following} label="updates" />}
            {manage && e.status !== "cancelled" && <Link href={`${path}/edit`} className="btn btn-outline">Edit</Link>}
            {manage && me && activitiesFor(me).includes(e.activity) && <Link href={`/events/new?from=${e.id}`} className="btn btn-outline">Duplicate</Link>}
            {manage && !past && e.status !== "cancelled" && <CancelEvent eventId={e.id} />}
          </div>
          {assigning && (
            <div className="card p-5">
              <h2 className="font-bold">Co-leaders</h2>
              <ul className="mt-2 space-y-2">{coLeaders.map((m) => <li key={m.id} className="flex flex-wrap items-center justify-between gap-2"><Person member={m} /><CoLeaderRemove eventId={e.id} memberId={m.id} name={nameOf(m)} /></li>)}</ul>
              <AddPerson kind="co-leader" target={String(e.id)} label="Add a co-leader" suggestedLabel={`Leads ${activity.label.toLowerCase()}`}
                people={everyone.filter((m) => m.category !== "junior" && m.id !== leader.id && !e.coLeaders.includes(m.id)).map((m) => ({ id: m.id, name: nameOf(m), suggested: m.leads.includes(e.activity) }))} />
            </div>
          )}
          {e.status === "pending" && canReview(viewer, e) && <div className="card p-5"><h2 className="font-bold">Review this event</h2><ReviewEvent eventId={e.id} /></div>}
        </aside>
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <p className="max-w-prose text-lg leading-relaxed whitespace-pre-line">{e.description}</p>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {facts.map(([k, v]) => <div key={k} className="grid gap-x-4 py-3 sm:grid-cols-[6rem_1fr]"><dt className="font-bold">{k}</dt><dd>{v}</dd></div>)}
          </dl>
          {gear.length > 0 && <section className="mt-8"><h2 className="text-2xl font-bold">What to bring</h2><div className="mt-2"><PackingList eventId={e.id} groups={gear} /></div></section>}
          {space && <Space space={`event:${e.id}`} viewer={viewer} access={space} />}
          {me && (
            <section className="mt-8">
              <h2 className="text-2xl font-bold">Who&apos;s going ({leaders.length + going.length})</h2>
              <ul className="mt-3 flex flex-wrap gap-2">{leaders.map(({ member }) => <li key={member.id} className="card flex items-center gap-2 px-3 py-1.5"><Person member={member} interests /><span className="pill bg-spruce text-white">{member.id === e.leaderId ? "Leader" : "Co-leader"}</span></li>)}{going.map((r) => <li key={r.reg.id} className="card px-3 py-1.5"><Person member={r.member} interests />{hostName(r.reg.hostId) && <span className="ml-2 text-sm text-muted">with {hostName(r.reg.hostId)}</span>}</li>)}</ul>
              {going.length === 0 && <p className="mt-2 text-ink-soft">No one else has signed up yet.</p>}
              {waiting.length > 0 && <p className="mt-3 text-ink-soft">{waiting.length} on the waitlist.</p>}
            </section>
          )}
          {manage && (e.status === "approved" || roster.some((r) => r.reg.status !== "cancelled" && r.reg.status !== "leading")) && (
            <section className="mt-10" id="roster">
              <h2 className="text-2xl font-bold">Leader&apos;s roster</h2>
              <p className="mt-1 text-ink-soft">Only this trip&apos;s leaders and the group leader see this. Level notes are advice; the call is yours.</p>
              <p className="mt-3 font-bold">{going.length} attending, plus {leaders.length === 1 ? "the leader" : `${leaders.length} leaders`}. Waivers: {signed} complete, {onTrip - signed} missing.</p>
              <div className="mt-5">
                <h3 className="text-lg font-bold">{leaders.length === 1 ? "Leader" : "Leaders"}</h3>
                <ul className="mt-2 space-y-2">{leaders.map(({ member, waiver }) => <li key={member.id} className="card p-4"><Person member={member} record /><WaiverStatus waiver={waiver} />{leading && e.status === "approved" && (!waiver || onPaper(waiver)) && <PaperWaiverButton eventId={e.id} memberId={member.id} name={nameOf(member)} received={!!waiver} />}</li>)}</ul>
              </div>
              {[["Requests", requests], ["Waitlist", waiting], ["Going", [...going].sort((a, b) => Number(!!a.reg.waiver) - Number(!!b.reg.waiver))]].map(([label, list]) => {
                const rows = list as typeof roster;
                return rows.length > 0 && (
                  <div key={label as string} className="mt-5">
                    <h3 className="text-lg font-bold">{label as string} ({rows.length})</h3>
                    <ul className="mt-2 space-y-2">
                      {rows.map(({ reg, member }, place) => {
                        const flag = levelWarning(e.activity, e.level, member.levels);
                        return (
                          <li key={reg.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                            <div className="min-w-0"><Person member={member} interests record />{hostName(reg.hostId) && <p className="text-sm font-medium">Guest of {hostName(reg.hostId)}</p>}{member.guestContact && <p className="text-sm break-all text-muted">{member.guestContact}</p>}{reg.note && <p className="text-ink-soft">“{reg.note}”</p>}<WaiverStatus waiver={reg.waiver} />
                              {leading && e.status === "approved" && reg.status === "attending" && (!reg.waiver || onPaper(reg.waiver)) && <PaperWaiverButton eventId={e.id} memberId={member.id} name={nameOf(member)} received={!!reg.waiver} />}{flag && <p className="font-medium text-glow-ink">Level: {flag.replace("Your profile", "Their profile").replace("your profile", "their profile")}</p>}</div>
                            {reg.status === "waitlist" && rows.length > 1 && <><p className="font-bold">Number {place + 1} in line</p><WaitlistOrder id={reg.id} name={nameOf(member)} first={place === 0} last={place === rows.length - 1} /></>}
                            <RequestButtons id={reg.id} name={nameOf(member)} status={reg.status} />
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
