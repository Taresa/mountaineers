import type { Metadata } from "next";
import { Lato } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { AiStatus } from "@/components/ai-status";
import { Alerts } from "@/components/alerts";
import { MainNav, RoleSwitcher } from "@/components/site-nav";
import { db, schema } from "@/db";
import { ACTIVITIES, ACTIVITY_KEYS } from "@/lib/activities";
import { APP_NAME } from "@/lib/brand";
import { canCall } from "@/lib/openings";
import { pushAppId } from "@/lib/push";
import { callsFor, eventsLedBy, openSlots, pendingEvents } from "@/lib/queries";
import { canLead, getViewer, isOfficer } from "@/lib/viewer";
import { and, eq } from "drizzle-orm";
import "./globals.css";

const lato = Lato({ variable: "--font-lato", subsets: ["latin"], weight: ["400", "700", "900"] });

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: "Trips, sign-ups and membership for the Spokane Mountaineers. A test version with made-up people and events.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const viewer = await getViewer();
  const m = viewer.member;
  const links: { href: string; label: string; count?: number }[] = [{ href: "/schools", label: "Schools" }];
  if (m) {
    const ready = (await openSlots()).filter((s) => canCall(m, { activity: s.activity, count: s.rows.length, asked: s.asked, called: !!s.calledAt, covered: !!s.event }));
    links.push({ href: "/open", label: "Open to go", count: ready.length }, { href: "/members", label: "Members" });
  }
  if (m && (canLead(viewer) || (await eventsLedBy(m.id)).length)) links.push({ href: "/lead", label: "My trips", count: (await callsFor(m)).length });
  if (m?.headsGroups.length) links.push({ href: "/review", label: "Review", count: (await pendingEvents(ACTIVITY_KEYS.filter((k) => m.headsGroups.includes(ACTIVITIES[k].group)))).length });
  if (isOfficer(viewer)) links.push({ href: "/applications", label: "Applications", count: await db.$count(schema.applications, eq(schema.applications.status, "submitted")) });
  links.push({ href: "/resources", label: "Resources" });
  if (m) links.push({ href: "/groups", label: "Groups" }, { href: "/notifications", label: "Notifications", count: await db.$count(schema.notifications, and(eq(schema.notifications.memberId, m.id), eq(schema.notifications.read, false))) });
  links.push({ href: "/help", label: "Help" });
  links.push(m ? { href: "/profile", label: "Profile" } : { href: "/join", label: "Join" });
  return (
    <html lang="en" className={`${lato.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-canvas text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-surface focus:p-3">Skip to content</a>
        <header>
          <RoleSwitcher role={viewer.role} />
          <div className="bg-spruce text-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 md:gap-x-8 md:gap-y-1 sm:px-6">
              <Link href="/" className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 font-display text-lg leading-tight font-black tracking-tight sm:text-2xl md:flex-none">
                {/* Stands in for the club badge until we have the logo file. */}
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full border-4 border-glow bg-white text-[0.625rem] font-bold tracking-normal text-spruce">logo</span>
                {APP_NAME}
              </Link>
              <MainNav links={links} />
            </div>
          </div>
          <AiStatus />
          {pushAppId() && <Alerts appId={pushAppId()!} memberId={m?.id ?? null} />}
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
        <footer className="border-t border-line bg-surface">
          <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-muted sm:px-6">A test version, not yet the club&apos;s official site. The people, events, distances and conditions are made up, so don&apos;t use them to plan a real trip.</p>
        </footer>
      </body>
    </html>
  );
}
