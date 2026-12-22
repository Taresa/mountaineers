import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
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
import { eq } from "drizzle-orm";
import "./globals.css";

const head = Bricolage_Grotesque({ variable: "--font-head", subsets: ["latin"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: "Trips, sign-ups and membership for an outdoor club. A portfolio demo with made-up people and events.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const viewer = await getViewer();
  const m = viewer.member;
  const links: { href: string; label: string; count?: number }[] = [{ href: "/schools", label: "Schools" }];
  if (m) {
    const ready = (await openSlots()).filter((s) => canCall(m, { activity: s.activity, count: s.rows.length, called: !!s.calledAt, covered: !!s.event }));
    links.push({ href: "/open", label: "Open to go", count: ready.length }, { href: "/members", label: "Members" });
  }
  if (m && (canLead(viewer) || (await eventsLedBy(m.id)).length)) links.push({ href: "/lead", label: "My trips", count: (await callsFor(m)).length });
  if (m?.headsGroups.length) links.push({ href: "/review", label: "Review", count: (await pendingEvents(ACTIVITY_KEYS.filter((k) => m.headsGroups.includes(ACTIVITIES[k].group)))).length });
  if (m && (isOfficer(viewer) || m.headsGroups.length)) links.push({ href: "/groups", label: "Groups" });
  if (isOfficer(viewer)) links.push({ href: "/applications", label: "Applications", count: await db.$count(schema.applications, eq(schema.applications.status, "submitted")) });
  links.push({ href: "/resources", label: "Resources" });
  links.push(m ? { href: "/profile", label: "Profile" } : { href: "/join", label: "Join" });
  return (
    <html lang="en" className={`${head.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-canvas text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-surface focus:p-3">Skip to content</a>
        <header>
          <RoleSwitcher role={viewer.role} />
          <div className="topo text-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-1 px-4 py-2.5 sm:px-6">
              <Link href="/" className="flex min-h-11 items-center gap-2.5 font-display text-2xl font-bold tracking-tight">
                <svg viewBox="4 4 24 25" aria-hidden className="h-8 w-7"><path d="M7 26h16l-13-7h12l-8-6h6l-4-6" fill="none" stroke="var(--color-glow)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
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
          <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-muted sm:px-6">Portfolio demo, not affiliated with any club. The people, events, distances and conditions are made up, so don&apos;t use them to plan a real trip.</p>
        </footer>
      </body>
    </html>
  );
}
