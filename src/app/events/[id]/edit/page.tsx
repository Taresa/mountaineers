import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventForm } from "@/components/event-form";
import { NotForYou } from "@/components/not-for-you";
import { activitiesFor } from "@/lib/activities";
import { draftOf } from "@/lib/draft";
import { getEvent } from "@/lib/queries";
import { canManage, getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Edit event" };

export default async function EditEvent({ params }: PageProps<"/events/[id]/edit">) {
  const [row, viewer] = await Promise.all([getEvent(Number((await params).id)), getViewer()]);
  if (!row || row.event.status === "cancelled") notFound();
  if (!viewer.member || !canManage(viewer, row.event)) return <NotForYou who="This event's leaders" what="edit it" />;
  const activities = [...new Set([row.event.activity, ...activitiesFor(viewer.member)])];
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Edit “{row.event.title}”</h1>
      <EventForm draft={{ ...draftOf(row.event), id: row.event.id }} activities={activities} phone={row.event.leaderId === viewer.member.id ? viewer.member.phone : undefined} submitLabel={row.event.status === "returned" ? "Send for review again" : "Save changes"} />
    </>
  );
}
