import type { Metadata } from "next";
import { ReviewApplication } from "@/components/event-actions";
import { NotForYou } from "@/components/not-for-you";
import { ageOn, CATEGORIES, dollars, feeLines, type Application } from "@/lib/membership";
import { formatDay, pacificParts } from "@/lib/pacific";
import { listApplications } from "@/lib/queries";
import { getViewer, isOfficer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Membership applications" };

/** What a person still has to check by hand. The rules a computer can check were enforced when it was sent. */
function toCheck(a: Application): string | null {
  if (a.category === "student") return "Ask to see a current college ID.";
  if (a.category === "military") return "Ask to see an active military ID.";
  if (a.category === "household") return `Check that ${a.householdMember} is a current member at the same address.`;
  if (a.category === "associate") return `Check that ${a.city}, ${a.state.toUpperCase()} is 90 miles or more from Spokane.`;
  if (a.category === "junior") return `Confirm permission with ${a.guardianName}.`;
  return null;
}

export default async function Applications() {
  if (!isOfficer(await getViewer())) return <NotForYou who="Officers" what="review applications" />;
  const rows = await listApplications();
  const waiting = rows.filter((r) => r.status === "submitted");
  const done = rows.filter((r) => r.status !== "submitted");
  const today = pacificParts(new Date().getTime()).date;
  return (
    <>
      <h1 className="text-3xl font-bold">Membership applications</h1>
      <p className="mt-2 text-ink-soft">{waiting.length === 0 ? "Nothing waiting." : `${waiting.length} waiting for a decision.`} Approving someone adds them to the member list.</p>
      <ul className="mt-6 space-y-4">
        {waiting.map(({ id, data: a, totalCents, submittedAt }) => (
          <li key={id} className="card p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-xl font-bold">{a.firstName} {a.lastName}</h2><p className="text-muted">Sent {formatDay(submittedAt)}</p></div>
            <p className="mt-1">{a.category && CATEGORIES[a.category].label}, {a.isNew ? "new member" : "returning member"}{a.birthDate && `, age ${ageOn(a.birthDate, today)}`}. <b>{dollars(totalCents)}</b> due.</p>
            {toCheck(a) && <p className="mt-3 rounded-lg bg-ice p-3 font-medium text-ice-ink">{toCheck(a)}</p>}
            {a.interests.length > 0 && <p className="mt-3 text-ink-soft">Interested in {a.interests.join(", ").toLowerCase()}.</p>}
            <details className="mt-3"><summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-brand-strong underline">Contact, fees and signatures</summary>
              <div className="mt-1 grid gap-4 sm:grid-cols-3">
                <p className="break-words">{a.email}<br />{a.phone}<br />{a.street}{a.unit && `, ${a.unit}`}<br />{a.city}, {a.state.toUpperCase()} {a.zip}{a.hideFromDirectory && <><br />Not listed in the directory</>}</p>
                <p>{feeLines(a).map((l, i) => <span key={i} className="block">{l.label}: {dollars(l.cents)}</span>)}</p>
                <p>Signed: {a.signature}{a.category === "junior" && <><br />Guardian: {a.guardianSignature}</>}{a.committees && <><br />Committees: {a.committees}</>}{a.familyActivities && <><br />Family activities: {a.familyActivities}</>}</p>
              </div>
            </details>
            <ReviewApplication id={id} />
          </li>
        ))}
      </ul>
      {done.length > 0 && <section className="mt-10"><h2 className="text-2xl font-bold">Decided</h2><ul className="mt-3 divide-y divide-line border-y border-line">{done.map((r) => <li key={r.id} className="py-3"><b>{r.data.firstName} {r.data.lastName}</b>: {r.status === "approved" ? "approved" : `sent back. ${r.note}`}</li>)}</ul></section>}
    </>
  );
}
