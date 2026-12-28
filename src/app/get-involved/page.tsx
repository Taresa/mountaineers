import type { Metadata } from "next";
import Link from "next/link";
import { BOARD, BOARD_EMAIL, COMMITTEES, OFFICERS, PATH } from "@/content/leadership";
import { nextElection } from "@/lib/announcements";
import { formatDate } from "@/lib/pacific";

export const metadata: Metadata = { title: "Get involved", description: "Ways to help run the club: presenting, committees, the Board, officers, leading and teaching." };

export default async function GetInvolved() {
  const election = await nextElection();
  const link = "font-semibold text-brand-strong underline";
  const mail = (address: string, label: string) => <a href={`mailto:${address}`} className={link}>{label}</a>;
  const secretary = OFFICERS.find((o) => o.title === "Secretary")!;
  const leadership = COMMITTEES.flatMap((g) => g.list).find((c) => c.name === "Leadership")!;
  const events = COMMITTEES.flatMap((g) => g.list).find((c) => c.name === "Club events")!;
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold">Get involved</h1>
      <p className="mt-2 max-w-prose text-lg text-ink-soft">Volunteers run the whole club. You can help with one course, look after the library or serve on the Board. The addresses here don&apos;t receive mail.</p>

      <h2 className="mt-8 text-2xl font-bold">From student to leader</h2>
      <ol className="mt-3 grid gap-3 sm:grid-cols-2">{PATH.map(([t, d], i) => <li key={t} className="card p-4"><p className="font-bold">{i + 1}. {t}</p><p className="text-ink-soft">{d}</p></li>)}</ol>
      <p className="mt-3"><Link href="/schools" className={link}>See the schools</Link>. To find the next leadership seminar, {mail(leadership.email, "email the Leadership chair")}.</p>

      <h2 className="mt-8 text-2xl font-bold">Present at a meeting</h2>
      <p className="mt-2 max-w-prose">Meetings often feature a member&apos;s slideshow: photos and stories from their trips and travels, and what they learned along the way. You don&apos;t need to be a leader or a professional.</p>
      <p className="mt-3">{mail(events.email, "Offer a presentation")}. Say where you went or what you know, and about how long you&apos;d like to talk.</p>

      <h2 className="mt-8 text-2xl font-bold">Join a committee</h2>
      <p className="mt-2 max-w-prose">Committees run the club&apos;s programs. They schedule events and provide leaders, keep the Board informed about community and public lands issues, and bring it proposals. Any member can volunteer for any committee: write to its chair. The President appoints chairs with the Board&apos;s approval.</p>
      {COMMITTEES.map((g) => (
        <section key={g.area} className="mt-4">
          <h3 className="text-lg font-bold">{g.area}</h3>
          <ul className="mt-2 grid gap-3 sm:grid-cols-2">{g.list.map((c) => <li key={c.name} className="card p-4"><p className="font-bold">{c.name}</p><p className="text-ink-soft">{c.does}</p><p className="mt-1 text-sm">{mail(c.email, "Email the chair")}</p></li>)}</ul>
        </section>
      ))}

      <h2 className="mt-8 text-2xl font-bold">Serve as an officer or on the Board</h2>
      <ul className="mt-2 max-w-prose list-disc pl-5">
        <li>Officers: {OFFICERS.map((o) => o.title).join(", ")}. The President and Vice President serve one year, the Secretary and Treasurer two.</li>
        <li>Board of Directors: {BOARD.length} members serve now, on two-year terms. Write to the {mail(BOARD_EMAIL, "whole Board")}.</li>
        <li>Members vote online once a year, and results are announced at the annual meeting each autumn.</li>
        <li>Any current member can be nominated. Junior and associate members can&apos;t hold office or chair a committee.</li>
      </ul>
      {election && <p className="mt-3 font-bold">Next election: {formatDate(election)}.</p>}
      <p className="mt-3">{mail(secretary.email, "Ask the Secretary about running for office")}, or <Link href="/resources/leadership" className={link}>see who serves now</Link>.</p>

      <h2 className="mt-8 text-2xl font-bold">Help with the five-year goals</h2>
      <p className="mt-2 max-w-prose">Each goal lists the help it needs, and members can offer to take on a role. <Link href="/goals" className={link}>See the goals</Link> (members only).</p>
    </div>
  );
}
