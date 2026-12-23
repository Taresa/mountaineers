import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Resources", description: "About the club: its mission, the Chalet, leadership and useful links." };

const ITEMS: [string, string, string][] = [
  ["/resources/leadership", "Club leadership", "Officers, the Board, committees and group leaders."],
  ["/resources/mission", "Our mission", "What the club is for."],
  ["/resources/benefits", "Member benefits", "What joining gets you."],
  ["/resources/newsletter", "Kinnikinnick", "Newsletters. Members only."],
  ["/resources/chalet", "Our Chalet", "Booking, parking and rules."],
  ["/resources/documents", "Member resources", "Documents, forms and policies. Members only."],
  ["/resources/discounts", "Member discounts", "Offers from local businesses. Members only."],
  ["/resources/history", "History", "Since 1915."],
  ["/resources/logo-gear", "Club logo gear", "Custom apparel."],
  ["/resources/links", "Online resources", "Maps, public lands, avalanche forecasts and other organizations."],
  ["/goals", "Big hairy audacious goals", "Where the club wants to be in five years. Members only."],
];

export default function Resources() {
  return (
    <>
      <h1 className="text-3xl font-bold">Resources</h1>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map(([href, title, about]) => (
          <li key={href} className="card relative p-5 hover:border-brand">
            <h2 className="text-lg font-bold"><Link href={href} className="after:absolute after:inset-0 after:rounded-card">{title}</Link></h2>
            <p className="mt-1 text-ink-soft">{about}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
