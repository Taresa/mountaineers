import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import type { ActivityKey, GroupKey, KindKey, Levels, Registration } from "@/lib/activities";
import type { Application, CategoryKey } from "@/lib/membership";
import type { SignedWaiver } from "@/lib/waiver";

const ms = (name: string) => integer(name);
const bool = (name: string) => integer(name, { mode: "boolean" });
const json = <T>(name: string) => text(name, { mode: "json" }).$type<T>();

export const members = sqliteTable("members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  category: text("category").$type<CategoryKey>().notNull(),
  joinedOn: text("joined_on").notNull(),
  renewsOn: text("renews_on").notNull(),
  hidden: bool("hidden").notNull().default(false),
  bio: text("bio").notNull().default(""),
  interests: json<ActivityKey[]>("interests").notNull(),
  levels: json<Levels>("levels").notNull(),
  /** "President", "Secretary" ... or null. */
  officerTitle: text("officer_title"),
  /** Activity groups this person heads. */
  headsGroups: json<GroupKey[]>("heads_groups").notNull(),
  /** Activities this person leads trips for. */
  leads: json<ActivityKey[]>("leads").notNull(),
  /** Set only for guests: a non-member who registered for a public event. */
  guestContact: text("guest_contact"),
});

export type EventStatus = "pending" | "approved" | "returned" | "cancelled";

export const events = sqliteTable(
  "events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    activity: text("activity").$type<ActivityKey>().notNull(),
    kind: text("kind").$type<KindKey>().notNull(),
    level: integer("level"),
    startsAt: ms("starts_at").notNull(),
    endsAt: ms("ends_at").notNull(),
    area: text("area").notNull(),
    location: text("location").notNull(),
    miles: integer("miles_x10"),
    gainFt: integer("gain_ft"),
    capacity: integer("capacity").notNull(),
    mode: text("mode").$type<"open" | "approval">().notNull(),
    /** Visitors can see the details. */
    isPublic: bool("is_public").notNull(),
    /** Visitors can register as guests. Only ever true when isPublic is. */
    openSignup: bool("open_signup").notNull().default(false),
    description: text("description").notNull(),
    parking: text("parking").notNull().default(""),
    permit: text("permit").notNull().default(""),
    essentials: bool("essentials").notNull().default(true),
    gear: json<string[]>("gear").notNull(),
    leaderId: integer("leader_id").notNull().references(() => members.id),
    status: text("status").$type<EventStatus>().notNull(),
    reviewNote: text("review_note").notNull().default(""),
    duplicatedFrom: integer("duplicated_from"),
  },
  (t) => [index("events_status_start").on(t.status, t.startsAt)],
);

export const registrations = sqliteTable(
  "registrations",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    eventId: integer("event_id").notNull().references(() => events.id),
    memberId: integer("member_id").notNull().references(() => members.id),
    status: text("status").$type<Registration>().notNull(),
    note: text("note").notNull().default(""),
    /** When they (last) signed up. The waitlist runs in this order. */
    signedUpAt: ms("signed_up_at").notNull(),
    /** Set when the trip waiver was signed online. Otherwise it's signed on paper at the meeting spot. */
    waiver: json<SignedWaiver>("waiver"),
  },
  (t) => [uniqueIndex("registrations_event_member").on(t.eventId, t.memberId)],
);

export const applications = sqliteTable("applications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  data: json<Application>("data").notNull(),
  totalCents: integer("total_cents").notNull(),
  status: text("status").$type<"submitted" | "approved" | "returned">().notNull().default("submitted"),
  note: text("note").notNull().default(""),
  seeded: bool("seeded").notNull().default(false),
  submittedAt: ms("submitted_at").notNull(),
});

/** One row per real AI call, for the daily cap. The person's words are not stored. */
export const aiCalls = sqliteTable("ai_calls", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind").notNull(),
  at: ms("at").notNull(),
});

export type Member = typeof members.$inferSelect;
export type ClubEvent = typeof events.$inferSelect;
