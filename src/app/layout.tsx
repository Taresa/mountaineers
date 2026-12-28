import { nameOf } from "@/lib/names";
import type { Metadata } from "next";
import { Nunito_Sans } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { AiStatus } from "@/components/ai-status";
import { Alerts } from "@/components/alerts";
import { Avatar } from "@/components/avatar";
import { MainNav, ProfileMenu, RoleSwitcher } from "@/components/site-nav";
import { db, schema } from "@/db";
import { ACTIVITIES, ACTIVITY_KEYS } from "@/lib/activities";
import { APP_NAME } from "@/lib/brand";
import { SLOTS, slotKey } from "@/lib/openings";
import { formatDate } from "@/lib/pacific";
import { pushAppId } from "@/lib/push";
import { callsFor, eventsLedBy, openSlots, pendingEvents, readyToCall } from "@/lib/queries";
import { canLead, getViewer, isOfficer } from "@/lib/viewer";
import { and, eq } from "drizzle-orm";
import "./globals.css";

const body = Nunito_Sans({ variable: "--font-body", subsets: ["latin"], weight: ["400", "700", "800"] });

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: "Trips, sign-ups and membership for an outdoor club. A demo with made-up people and events.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const viewer = await getViewer();
  const m = viewer.member;
  const links: { href: string; label: string; count?: number }[] = [{ href: "/schools", label: "Schools" }];
  if (m) {
    links.push({ href: "/members", label: "Members" });
  }
  // What is personal, and anything waiting on this person, sits behind their picture.
  const menu: { href: string; label: string; count?: number }[] = [];
  let openings: { href: string; label: string }[] = [];
  if (m) {
    if (canLead(viewer) || (await eventsLedBy(m.id)).length) menu.push({ href: "/lead", label: "My trips", count: (await callsFor(m)).length });
    if (m.headsGroups.length) menu.push({ href: "/review", label: "Review", count: (await pendingEvents(ACTIVITY_KEYS.filter((k) => m.headsGroups.includes(ACTIVITIES[k].group)))).length });
    if (isOfficer(viewer)) menu.push({ href: "/applications", label: "Applications", count: await db.$count(schema.applications, eq(schema.applications.status, "submitted")) });
    menu.push({ href: "/notifications", label: "Notifications", count: await db.$count(schema.notifications, and(eq(schema.notifications.memberId, m.id), eq(schema.notifications.read, false))) });
    openings = (await openSlots()).filter((o) => o.rows.some((r) => r.memberId === m.id))
      .map((o) => ({ href: `/open#${slotKey(o)}`, label: `${ACTIVITIES[o.activity].label}, ${formatDate(o.date)}, ${SLOTS[o.slot].label.toLowerCase()}` }));
  }
  links.push({ href: "/get-involved", label: "Get involved" }, { href: "/resources", label: "Resources" });
  if (m) links.push({ href: "/groups", label: "Groups" });
  links.push({ href: "/help", label: "Help" });
  if (!m) links.push({ href: "/join", label: "Join" });
  return (
    <html lang="en" className={`${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-canvas text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-surface focus:p-3">Skip to content</a>
        <header>
          <RoleSwitcher role={viewer.role} />
          <div className="bg-spruce text-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 md:gap-x-8 md:gap-y-1 sm:px-6">
              <Link href="/" className={`flex min-h-11 min-w-0 flex-1 items-center gap-2.5 font-display text-lg leading-tight font-black tracking-tight sm:text-2xl ${m ? "" : "md:flex-none"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icon.svg" alt="" width={44} height={44} className="size-11 shrink-0" />
                {APP_NAME}
              </Link>
              {m && <ProfileMenu key={m.id} id={m.id} name={nameOf(m)} links={menu} openings={openings}><Avatar id={m.id} first={m.firstName} last={m.lastName} size="md" /></ProfileMenu>}
              <form action="/search" role="search" className="order-last flex w-full gap-2 md:order-none md:w-64">
                <input type="search" name="q" aria-label="Search pages, people and events" placeholder="Search" maxLength={60} className="min-h-11 min-w-0 flex-1 rounded-md border border-white/40 bg-white px-3 text-ink" />
                <button type="submit" className="min-h-11 cursor-pointer rounded-md border border-white/40 px-3 font-bold">Search</button>
              </form>
              <MainNav links={links} full={!!m} eventsWaiting={m ? await readyToCall(m) : 0} />
            </div>
          </div>
          <AiStatus />
          {pushAppId() && <Alerts appId={pushAppId()!} memberId={m?.id ?? null} />}
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
        <footer className="border-t border-line bg-surface">
          <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-muted sm:px-6">A demo for an invented club. The people, events, distances and conditions are made up, so don&apos;t use them to plan a real trip.</p>
        </footer>
      </body>
    </html>
  );
}
