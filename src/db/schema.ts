import { blob, index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import type { ActivityKey, GroupKey, KindKey, Levels, Registration } from "@/lib/activities";
import type { Application, CategoryKey } from "@/lib/membership";
import type { SlotKey } from "@/lib/openings";
import type { EditableContent } from "@/lib/editable";
import type { Waiver } from "@/lib/waiver";

const ms = (name: string) => integer(name);
const bool = (name: string) => integer(name, { mode: "boolean" });
const json = <T>(name: string) => text(name, { mode: "json" }).$type<T>();

export const members = sqliteTable("members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  /** Their own number, if they choose to give one. Only signed-in members can ask for it. */
  phone: text("phone").notNull().default(""),
  /** What they asked to be called, if not their full name. */
  displayName: text("display_name").notNull().default(""),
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
  /** Things this person keeps off their profile: "photo", "bio", "interests", "badge:<school>" or "trip:<event id>". */
  hiddenItems: json<string[]>("hidden_items").notNull().default([]),
  /** Used to fill in the trip waiver. Only the member sees it here. */
  emergencyName: text("emergency_name").notNull().default(""),
  emergencyPhone: text("emergency_phone").notNull().default(""),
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
  /** The poster chose to offer their phone number to members on this event. */
  showPhone: bool("show_phone").notNull().default(false),
  /** ...and only to members who have a spot, or who lead it. */
  phoneSignupsOnly: bool("phone_signups_only").notNull().default(false),
    /** Visitors can register as guests. Only ever true when isPublic is. */
    openSignup: bool("open_signup").notNull().default(false),
    description: text("description").notNull(),
    parking: text("parking").notNull().default(""),
    permit: text("permit").notNull().default(""),
    essentials: bool("essentials").notNull().default(true),
    gear: json<string[]>("gear").notNull(),
    leaderId: integer("leader_id").notNull().references(() => members.id),
    /** Extra leaders, as member ids. No limit. They run the trip like the leader and don't take a spot. */
    coLeaders: json<number[]>("co_leaders").notNull().default([]),
    status: text("status").$type<EventStatus>().notNull(),
    /** Set for another organization's event: there are no sign-ups here, only a link to theirs. */
    externalUrl: text("external_url").unique(),
    sourceName: text("source_name"),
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
    /** Set when the trip waiver was signed online, or the leader checked off a paper one. */
    waiver: json<Waiver>("waiver"),
    /** Set for a plus-one: the member who brought them. */
    hostId: integer("host_id"),
    /** The secret in the link a plus-one uses to sign their own waiver. */
    inviteToken: text("invite_token"),
  },
  (t) => [uniqueIndex("registrations_event_member").on(t.eventId, t.memberId), uniqueIndex("registrations_invite").on(t.inviteToken)],
);

/** A member saying they're open to an activity on a date. Rows with the same activity, date and time frame are one request. */
export const openings = sqliteTable(
  "openings",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    memberId: integer("member_id").notNull().references(() => members.id),
    activity: text("activity").$type<ActivityKey>().notNull(),
    /** Pacific "2027-01-02". */
    date: text("date").notNull(),
    slot: text("slot").$type<SlotKey>().notNull(),
    seeded: bool("seeded").notNull().default(false),
    /** What this person is asking for. All optional; level 0 means any. */
    place: text("place").notNull().default(""),
    level: integer("level").notNull().default(0),
    note: text("note").notNull().default(""),
    detailsAt: ms("details_at"),
  },
  (t) => [uniqueIndex("openings_member_slot").on(t.memberId, t.activity, t.date, t.slot)],
);

/** A group leader asking the activity's leaders to take a request. Once per activity, date and time frame. */
export const leaderCalls = sqliteTable(
  "leader_calls",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    activity: text("activity").$type<ActivityKey>().notNull(),
    date: text("date").notNull(),
    slot: text("slot").$type<SlotKey>().notNull(),
    sentBy: integer("sent_by").notNull().references(() => members.id),
    sentAt: ms("sent_at").notNull(),
  },
  (t) => [uniqueIndex("leader_calls_slot").on(t.activity, t.date, t.slot)],
);

/** A message in an event's or school's space. space is "event:12" or "school:rock-school". */
export const posts = sqliteTable("posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  space: text("space").notNull(),
  // A message is from a member, or from a visitor who typed a name.
  memberId: integer("member_id").references(() => members.id),
  guestName: text("guest_name"),
  body: text("body").notNull(),
  createdAt: ms("created_at").notNull(),
  seeded: bool("seeded").notNull().default(false),
}, (t) => [index("posts_space").on(t.space, t.createdAt)]);

export const uploads = sqliteTable("uploads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  space: text("space").notNull(),
  memberId: integer("member_id").notNull().references(() => members.id),
  name: text("name").notNull(),
  type: text("type").notNull(),
  size: integer("size").notNull(),
  data: blob("data", { mode: "buffer" }).notNull(),
  createdAt: ms("created_at").notNull(),
}, (t) => [index("uploads_space").on(t.space)]);

/** A member offering to help with one of the club's long-range goals. */
export const goalVolunteers = sqliteTable(
  "goal_volunteers",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    goal: text("goal").notNull(),
    memberId: integer("member_id").notNull().references(() => members.id),
    role: text("role").notNull(),
    note: text("note").notNull().default(""),
    createdAt: ms("created_at").notNull(),
    seeded: bool("seeded").notNull().default(false),
  },
  (t) => [uniqueIndex("goal_volunteers_one").on(t.goal, t.memberId)],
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

/** Who has joined which activity group. Everyone is in Conservation, so it has no rows. */
export const groupMembers = sqliteTable(
  "group_members",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    group: text("group_key").$type<GroupKey>().notNull(),
    memberId: integer("member_id").notNull().references(() => members.id),
  },
  (t) => [uniqueIndex("group_members_one").on(t.group, t.memberId)],
);

/** What a member asked to hear about: an activity ("hiking") or one event ("12"). */
export const follows = sqliteTable(
  "follows",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    memberId: integer("member_id").notNull().references(() => members.id),
    /** "activity" or "event": following one. "on" or "off": a notification switch. "applications" (a school slug) and
     * "election" (a date): what an officer has announced, under their id. */
    kind: text("kind").$type<"activity" | "event" | "on" | "off" | "applications" | "election">().notNull(),
    target: text("target").notNull(),
  },
  (t) => [uniqueIndex("follows_one").on(t.memberId, t.kind, t.target)],
);

export const notifications = sqliteTable(
  "notifications",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    memberId: integer("member_id").notNull().references(() => members.id),
    body: text("body").notNull(),
    path: text("path").notNull(),
    createdAt: ms("created_at").notNull(),
    read: bool("read").notNull().default(false),
    seeded: bool("seeded").notNull().default(false),
  },
  (t) => [index("notifications_member").on(t.memberId, t.createdAt)],
);

/** Each save of an edited page. The newest one for a key is what people see; with none, the text in src/content shows. */
export const pageVersions = sqliteTable(
  "page_versions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    /** "page:chalet" or "school:rock-school". */
    key: text("key").notNull(),
    content: json<EditableContent>("content").notNull(),
    authorId: integer("author_id").notNull().references(() => members.id),
    createdAt: ms("created_at").notNull(),
  },
  (t) => [index("page_versions_key").on(t.key, t.id)],
);

export type Member = typeof members.$inferSelect;
export type ClubEvent = typeof events.$inferSelect;

/** A member asking for a place in a school. The rest of what the leader sees comes from their profile. */
export const schoolApplications = sqliteTable(
  "school_applications",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    school: text("school").notNull(),
    memberId: integer("member_id").notNull().references(() => members.id),
    note: text("note").notNull().default(""),
    status: text("status").$type<"submitted" | "accepted" | "declined">().notNull().default("submitted"),
    seeded: bool("seeded").notNull().default(false),
    submittedAt: ms("submitted_at").notNull(),
  },
  (t) => [uniqueIndex("school_applications_one").on(t.school, t.memberId)],
);

/** Who asked to see whose phone number. The owner can read it, and it caps how many one account can ask for. */
export const phoneReveals = sqliteTable(
  "phone_reveals",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    viewerId: integer("viewer_id").notNull().references(() => members.id),
    ownerId: integer("owner_id").notNull().references(() => members.id),
    at: ms("at").notNull(),
  },
  (t) => [index("phone_reveals_viewer").on(t.viewerId, t.at)],
);
