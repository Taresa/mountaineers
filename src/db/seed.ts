import { db, schema } from "./index";
import { ACTIVITIES, type ActivityKey, type GroupKey, type Registration } from "@/lib/activities";
import { isAutomatic } from "@/lib/groups";
import { EMPTY_APPLICATION, totalCents, type Application } from "@/lib/membership";
import { addDays, pacificParts, pacificToMs, weekday } from "@/lib/pacific";

// Every person here is invented. Places are real public areas, but distances, dates and conditions are made up.
const today = pacificParts(Date.now()).date;
const monday = addDays(today, -((weekday(today) + 6) % 7));
/** Week 1 is next week, so nothing in the seed starts in the past. Days run 0 (Monday) to 6 (Sunday). */
const at = (week: number, day: number, time: string) => pacificToMs(addDays(monday, week * 7 + day), time)!;

type NewMember = typeof schema.members.$inferInsert;
const m = (id: number, firstName: string, lastName: string, o: Partial<NewMember>): NewMember => ({
  id, firstName, lastName, category: "regular", joinedOn: addDays(today, -300 - id * 97), renewsOn: addDays(today, 20 + ((id * 41) % 330)),
  interests: [], levels: {}, headsGroups: [], leads: [], emergencyName: `Sample contact for ${firstName}`, emergencyPhone: `509-555-01${String(id).padStart(2, "0")}`, phone: `509-555-01${50 + id}`, ...o,
});

// The first four are who the role switcher signs you in as (see lib/viewer.ts).
const members: NewMember[] = [
  m(1, "Robin", "Vale", { interests: ["hiking", "snowshoe", "paddling"], levels: { hiking: 2, snowshoe: 1, paddling: 1 }, bio: "New to snow, happy on any trail with a view." }),
  m(2, "Marisol", "Quint", { interests: ["hiking", "snowshoe", "backpacking"], levels: { hiking: 3, snowshoe: 3, backpacking: 3 }, leads: ["hiking", "snowshoe", "backpacking"], bio: "Leads slow starts and strong finishes. Brings cocoa." }),
  m(3, "Theo", "Lindqvist", { interests: ["hiking", "scrambling", "skiing"], levels: { hiking: 3, scrambling: 3, skiing: 2 }, headsGroups: ["hike"], leads: ["hiking", "scrambling"], bio: "Looks after the hiking group's calendar." }),
  m(4, "June", "Okafor", { interests: ["climbing", "social", "service", "meetings"], levels: { climbing: 2, hiking: 2 }, officerTitle: "Secretary", headsGroups: ["club"], bio: "Keeps the records straight." }),
  m(5, "Dana", "Whitlock", { interests: ["climbing", "scrambling"], levels: { climbing: 3, scrambling: 3, hiking: 3 }, headsGroups: ["climb"], leads: ["climbing"] }),
  m(6, "Ellis", "Moreau", { interests: ["biking", "mtb"], levels: { biking: 3, mtb: 2 }, headsGroups: ["road", "mtb"], leads: ["biking", "mtb"] }),
  m(7, "Priya", "Sandoval", { interests: ["paddling", "hiking"], levels: { paddling: 3, hiking: 2 }, headsGroups: ["paddle"], leads: ["paddling"] }),
  m(8, "Casey", "Brandt", { interests: ["skiing", "snowshoe"], levels: { skiing: 3, snowshoe: 3 }, headsGroups: ["ski"], leads: ["skiing", "snowshoe"] }),
  m(9, "Noor", "Haddad", { interests: ["social", "hiking"], levels: { hiking: 1 }, officerTitle: "President", headsGroups: ["club"], leads: ["social", "service", "meetings"] }),
  m(10, "Wes", "Tanaka", { interests: ["hiking", "backpacking"], levels: { hiking: 2, backpacking: 1 }, headsGroups: ["conservation"], leads: ["conservation"] }),
  m(11, "Imani", "Fletcher", { interests: ["snowshoe", "skiing", "hiking", "social"], levels: { snowshoe: 2, skiing: 1, hiking: 2 }, category: "student" }),
  m(12, "Gus", "Petrakis", { interests: ["hiking"], levels: { hiking: 1 }, category: "senior", headsGroups: ["chalet"], leads: ["chalet"] }),
  m(13, "Lena", "Osei", { interests: ["climbing", "mtb"], levels: { climbing: 1, mtb: 2 } }),
  m(14, "Mateo", "Rusk", { interests: ["backpacking", "scrambling"], levels: { backpacking: 3, scrambling: 2, hiking: 3 }, category: "military" }),
  m(15, "Hollis", "Greer", { interests: ["paddling"], levels: { paddling: 2 }, hidden: true }),
  m(16, "Anneke", "Doyle", { interests: ["skiing", "hiking"], levels: { skiing: 2, hiking: 3 }, category: "household" }),
];

type NewEvent = typeof schema.events.$inferInsert;
type Extra = Partial<NewEvent>;
let nextId = 0;
const e = (title: string, activity: ActivityKey, level: number | null, week: number, day: number, start: string, end: string, area: string, location: string, capacity: number, leaderId: number, description: string, o: Extra & { nights?: number } = {}): NewEvent => {
  const { nights = 0, ...rest } = o;
  return {
    id: ++nextId, title, activity, level, kind: "day", startsAt: at(week, day, start), endsAt: at(week, day + nights, end), area, location, capacity, leaderId, description,
    mode: "open", isPublic: false, gear: [], status: "approved", ...rest,
  };
};

const SNO = { parking: "The lot fills by 9:30 on weekends. Carpool if you can.", permit: "Sno-Park permit, one per car" };
const DISCOVER = { permit: "Discover Pass, one per car" };

const events: NewEvent[] = [
  e("Quartz Mountain lookout snowshoe", "snowshoe", 1, 1, 5, "09:30", "14:00", "Mount Spokane", "Selkirk trailhead", 12, 2, "A gentle loop through snowy forest to the lookout, with a long cocoa stop. Good first snowshoe.", { showPhone: true, miles: 45, gainFt: 600, isPublic: true, gear: ["Snowshoes (ask if you need to borrow)", "Poles", "Warm drink"], ...SNO }),
  e("Iller Creek winter loop", "hiking", 2, 1, 6, "10:00", "13:30", "Dishman Hills", "Iller Creek trailhead", 14, 3, "Steady climb to the Rocks of Sharon and back by the ridge. Expect packed snow in the shade.", { miles: 50, gainFt: 1100, isPublic: true, parking: "Street parking only. Don't block driveways.", gear: ["Traction devices"] }),
  e("Tuesday river walk", "hiking", 1, 1, 1, "10:00", "12:00", "Riverside State Park", "Bowl and Pitcher", 20, 2, "Easy pace, lots of talking. We go in most weather.", { miles: 35, gainFt: 200, isPublic: true, ...DISCOVER }),
  e("Tuesday river walk", "hiking", 1, 2, 1, "10:00", "12:00", "Riverside State Park", "Bowl and Pitcher", 20, 2, "Easy pace, lots of talking. We go in most weather.", { miles: 35, gainFt: 200, isPublic: true, ...DISCOVER }),
  e("Indoor climbing night", "climbing", 1, 1, 3, "18:00", "20:30", "Spokane", "Climbing gym, downtown", 10, 5, "Top-rope evening with patient belayers. Harnesses to borrow.", { kind: "evening", isPublic: true, essentials: false, gear: ["Harness", "Climbing shoes"] }),
  e("Backcountry touring day", "skiing", 3, 1, 5, "07:00", "16:00", "Mount Spokane", "Lower Sno-Park", 6, 8, "Full day of climbing and turns. You need avalanche training and your own rescue gear. Plans change with the forecast.", { mode: "approval", gainFt: 3200, gear: ["Beacon, shovel and probe", "Skins", "Helmet"], ...SNO }),
  e("Winter potluck and photo night", "social", null, 1, 4, "18:30", "21:00", "Spokane", "Community hall", 60, 9, "Bring a dish and up to ten photos from this year. New faces especially welcome.", { kind: "evening", isPublic: true, essentials: false, gear: ["A dish to share"] }),
  e("Liberty Lake cedar grove hike", "hiking", 2, 2, 5, "09:00", "14:00", "Liberty Lake", "Regional park entrance", 12, 3, "Through the cedars to the waterfall, turning around at the footbridge if it's icy.", { miles: 80, gainFt: 1300, isPublic: true, gear: ["Traction devices", "Lunch"] }),
  e("Moonlight snowshoe", "snowshoe", 2, 2, 5, "17:00", "20:30", "Mount Spokane", "Selkirk trailhead", 8, 8, "Rolling terrain by headlamp and moonlight. We keep a steady pace to stay warm.", { kind: "evening", miles: 40, gainFt: 800, gear: ["Snowshoes", "Headlamp with fresh batteries"], ...SNO }),
  e("Learn to wax and glide", "skiing", 1, 2, 6, "10:00", "13:00", "Mount Spokane", "Nordic area", 10, 8, "Cross-country basics on groomed tracks, then a short tour.", { kind: "clinic", isPublic: true, gear: ["Cross-country skis or rentals"], ...SNO }),
  e("Palouse gravel ramble", "biking", 2, 3, 5, "10:00", "14:00", "Palouse", "Rosalia park", 15, 6, "Rolling gravel at a social pace. No one gets dropped.", { miles: 320, gainFt: 1700, isPublic: true, gear: ["Helmet", "Spare tube", "Lights"] }),
  e("Deep Creek canyon exploration", "hiking", 2, 3, 6, "09:30", "14:00", "Riverside State Park", "Deep Creek overlook", 12, 2, "Lava walls and a dry canyon floor, with some rock hopping.", { miles: 60, gainFt: 900, ...DISCOVER }),
  e("Lead climbing refresher", "climbing", 2, 3, 2, "18:00", "20:30", "Spokane", "Climbing gym, downtown", 6, 5, "Clipping, falling and catching practice for people who already lead.", { kind: "clinic", mode: "approval", essentials: false, gear: ["Harness", "Belay device"] }),
  e("Three-lookout traverse", "hiking", 3, 3, 5, "07:30", "16:30", "Mount Spokane", "Bald Knob", 8, 3, "A long ridge day with real climbing. Turnaround time is firm.", { mode: "approval", miles: 135, gainFt: 3300, gear: ["Traction devices", "Headlamp"], ...SNO }),
  e("Trail work party: brush and drains", "service", null, 4, 5, "09:00", "13:00", "Dishman Hills", "Camp Caro", 25, 9, "Clear drains and cut back brush. Tools and doughnuts provided.", { isPublic: true, gear: ["Work gloves", "Eye protection"] }),
  e("Beginner snowshoe and map reading", "snowshoe", 1, 4, 6, "10:00", "14:00", "Mount Spokane", "Selkirk trailhead", 10, 2, "Short walk, many stops. We practice finding ourselves on a paper map.", { kind: "clinic", miles: 30, gainFt: 400, isPublic: true, gear: ["Snowshoes", "Compass if you have one"], ...SNO }),
  e("Snow camping overnight", "backpacking", 3, 4, 5, "09:00", "14:00", "Mount Spokane", "Selkirk trailhead", 6, 2, "One night out in winter tents. We meet the week before to check gear.", { kind: "overnight", nights: 1, mode: "approval", miles: 60, gainFt: 1100, gear: ["Winter sleeping bag", "Insulated pad", "Stove (shared)"], ...SNO }),
  e("Pool session: wet exits and braces", "paddling", 1, 4, 3, "19:00", "21:00", "Spokane", "Community pool", 8, 7, "Practice tipping over somewhere warm. Boats provided.", { kind: "evening", isPublic: true, essentials: false, gear: ["Swimsuit", "Towel", "Nose plug"] }),
  e("Tuesday river walk", "hiking", 1, 3, 1, "10:00", "12:00", "Riverside State Park", "Bowl and Pitcher", 20, 2, "Easy pace, lots of talking. We go in most weather.", { miles: 35, gainFt: 200, isPublic: true, ...DISCOVER }),
  e("Beacon Hill mud-free laps", "mtb", 2, 5, 5, "10:00", "13:00", "Beacon Hill", "Camp Sekani", 10, 6, "Flowy trails and a few optional rock rolls. Cancelled if the trails are soft.", { miles: 110, gainFt: 1500, gear: ["Helmet", "Knee pads"] }),
  e("Steptoe Butte sunrise walk", "hiking", 1, 5, 6, "06:00", "09:30", "Palouse", "Steptoe Butte lower gate", 16, 3, "Up the road in the dark, breakfast at the top.", { miles: 60, gainFt: 1000, isPublic: true, gear: ["Headlamp", "Windproof layer"], ...DISCOVER }),
  e("Little Spokane River float", "paddling", 2, 6, 5, "10:00", "14:00", "Riverside State Park", "St. George's put-in", 10, 7, "Slow, clear water and plenty of herons. Cold water, so dress for a swim.", { miles: 70, gear: ["Life jacket", "Drysuit or wetsuit", "Dry bag"], ...DISCOVER }),
  e("Rocks of Sharon scramble", "scrambling", 2, 6, 6, "09:00", "14:00", "Dishman Hills", "Stevens Creek trailhead", 6, 3, "Hands-on movement over big boulders, with one exposed step.", { mode: "approval", miles: 45, gainFt: 1200, gear: ["Helmet", "Sturdy boots"] }),
  e("New member welcome hike", "hiking", 1, 2, 6, "11:00", "13:00", "Spokane", "High Drive bluffs", 25, 9, "Meet people, ask anything, and hear how the club works.", { miles: 30, gainFt: 350, isPublic: true }),
  // Waiting for the hiking group leader to review.
  e("Kit Carson summit snowshoe", "snowshoe", 3, 5, 5, "08:00", "15:30", "Mount Spokane", "Lower loop road", 8, 2, "Two summits if the weather holds. Steep in places.", { status: "pending", mode: "approval", miles: 90, gainFt: 2400, gear: ["Snowshoes with heel lifts", "Poles"], ...SNO }),
  e("Hike and sketch", "hiking", 1, 4, 2, "13:00", "15:30", "Spokane", "Finch Arboretum", 12, 2, "Short walk with long stops to draw. No talent needed.", { status: "pending", miles: 15, gainFt: 100, isPublic: true, essentials: false, gear: ["Sketchbook", "Something to sit on"] }),
  // Added after the ones above so their ids, which the sign-ups below use, don't change.
  e("Trivia night", "social", null, 3, 3, "18:30", "20:30", "Spokane", "Taproom, north side", 30, 9, "Teams of five. Outdoor questions, mostly.", { kind: "evening", isPublic: true, essentials: false }),
  e("Gear library repair evening", "service", null, 2, 2, "18:00", "20:30", "Spokane", "Community hall", 12, 9, "Patch tents, check straps and label snowshoes. No experience needed.", { kind: "evening", isPublic: true, essentials: false }),
  e("Scramble basics clinic", "scrambling", 1, 3, 6, "10:00", "13:00", "Dishman Hills", "Camp Caro", 8, 3, "Footing, handholds and downclimbing on small rock.", { kind: "clinic", miles: 20, gainFt: 300, isPublic: true, gear: ["Helmet", "Sturdy boots"] }),
  e("Pack and camp skills evening", "backpacking", 1, 3, 3, "18:30", "20:30", "Spokane", "Community hall", 20, 2, "What to carry, how to pack it and how to stay warm overnight.", { kind: "clinic", isPublic: true, essentials: false, gear: ["Your backpack, if you have one"] }),
  e("Centennial Trail spin", "biking", 1, 6, 6, "10:00", "12:30", "Spokane", "Mirabeau trailhead", 15, 6, "Flat paved miles at an easy pace.", { miles: 180, gainFt: 300, isPublic: true, gear: ["Helmet", "Spare tube"] }),
  e("Mountain bike skills session", "mtb", 1, 6, 3, "16:00", "18:00", "Beacon Hill", "Camp Sekani", 8, 6, "Braking, body position and small features.", { kind: "clinic", miles: 30, gainFt: 300, isPublic: true, gear: ["Helmet", "Gloves"] }),
  e("Monthly board meeting", "meetings", null, 2, 2, "18:00", "19:30", "Spokane", "Community hall", 30, 9, "Budget, trip reports and new business. Any member can sit in.", { kind: "evening", essentials: false }),
  e("Annual meeting and elections", "meetings", null, 5, 3, "18:30", "20:30", "Spokane", "Community hall", 80, 9, "The year in review, then a vote for new officers.", { kind: "evening", essentials: false }),
  e("Weed pull on the river trail", "conservation", null, 3, 5, "09:00", "12:00", "Riverside State Park", "Bowl and Pitcher", 20, 10, "Pull knapweed along the trail and learn what to leave alone. Gloves provided.", { isPublic: true, essentials: false, gear: ["Long sleeves", "Water"], ...DISCOVER }),
  e("Cabin opening weekend", "chalet", null, 5, 5, "10:00", "16:00", "Mount Spokane", "Club cabin", 10, 12, "Stack wood, air out the bunks and share lunch. Ten people at most.", { essentials: false, gear: ["Work gloves", "Something for lunch"], ...SNO }),
];

// History for the profiles. Ids below zero mark it, so it stays put when upcoming events roll forward.
let pastId = 0;
const past = (title: string, activity: ActivityKey, level: number | null, weeksAgo: number, day: number, area: string, location: string, leaderId: number, went: number[], o: Extra = {}) => ({
  event: e(title, activity, level, -weeksAgo, day, "09:00", "13:00", area, location, 20, leaderId, "A past event, made up for this demo.", { ...o, id: --pastId }),
  went,
});
const history = [
  past("First snow walk", "snowshoe", 1, 1, 5, "Mount Spokane", "Selkirk trailhead", 2, [1, 11, 12, 16]),
  past("Solstice social", "social", null, 1, 4, "Spokane", "Community hall", 9, [1, 4, 5, 6, 7, 8, 13, 15]),
  past("Early season ski tour", "skiing", 2, 2, 6, "Mount Spokane", "Lower Sno-Park", 8, [3, 11, 16]),
  past("Gym climbing night", "climbing", 1, 3, 3, "Spokane", "Climbing gym, downtown", 5, [1, 4, 13]),
  past("Pool roll practice", "paddling", 2, 4, 3, "Spokane", "Community pool", 7, [1, 15]),
  past("Larch season ridge hike", "hiking", 3, 8, 5, "Mount Spokane", "Bald Knob", 3, [2, 14, 16, 10]),
  past("Cabin woodcutting day", "chalet", null, 9, 6, "Mount Spokane", "Club cabin", 12, [4, 6, 9, 13]),
  past("Fall trail repair", "service", null, 10, 5, "Dishman Hills", "Camp Caro", 9, [1, 10, 12, 14]),
  past("Lakeshore cleanup", "conservation", null, 11, 5, "Liberty Lake", "Regional park entrance", 10, [7, 11, 15, 16]),
  past("Gravel loop through the wheat", "biking", 2, 13, 5, "Palouse", "Rosalia park", 6, [3, 5, 13]),
  past("Singletrack evening ride", "mtb", 2, 14, 2, "Beacon Hill", "Camp Sekani", 6, [8, 13]),
  past("Lake overnight", "backpacking", 2, 15, 5, "Liberty Lake", "Regional park entrance", 2, [3, 5, 14]),
  past("Boulder field scramble", "scrambling", 3, 16, 6, "Dishman Hills", "Stevens Creek trailhead", 3, [5, 8, 14]),
  past("Sunset river paddle", "paddling", 1, 18, 4, "Riverside State Park", "St. George's put-in", 7, [1, 2, 15]),
];

const reg = (eventId: number, memberId: number, status: Registration = "attending", note = "") => ({ eventId, memberId, status, note, signedUpAt: Date.now() - (30 - memberId) * 3_600_000 });
const registrations = [
  reg(1, 10), reg(1, 11), reg(1, 12), reg(1, 16), reg(2, 1), reg(2, 10), reg(2, 14), reg(2, 16), reg(3, 12), reg(3, 4), reg(4, 12),
  reg(5, 13), reg(5, 4), reg(5, 1), reg(6, 16), reg(6, 11, "requested", "I finished my avalanche course last month."), reg(7, 4), reg(7, 9), reg(7, 11), reg(7, 12), reg(7, 13), reg(7, 1),
  reg(8, 10), reg(8, 14), reg(8, 16),
  // Moonlight snowshoe is full, so sign-ups go to the waitlist.
  ...[2, 3, 10, 11, 14, 16, 7, 5].map((x) => reg(9, x)), reg(9, 13, "waitlist"),
  reg(11, 13), reg(12, 11), reg(12, 14), reg(14, 14), reg(14, 10, "requested", "Longest I've done is 10 miles, but I've been training."),
  // Requests on Marisol's overnight, for the Leader role to answer.
  reg(17, 14), reg(17, 10, "requested", "First winter trip. I have a 0 degree bag."), reg(17, 16, "requested"), reg(17, 11, "requested", "Can I share a tent?"),
  reg(15, 4), reg(15, 10), reg(15, 11), reg(16, 12), reg(16, 11), reg(24, 12), reg(24, 13), reg(24, 11),
  ...history.flatMap((h) => h.went.map((memberId) => reg(h.event.id!, memberId))),
];

const app = (o: Partial<Application>): Application => ({
  ...EMPTY_APPLICATION, phone: "509-555-0142", street: "100 Example Ave", city: "Spokane", zip: "99201", adultConfirmed: true, acceptRelease: true, acceptTerms: true,
  acceptElectronic: true, signature: `${o.firstName} ${o.lastName}`, ...o,
});
const applications = [
  app({ firstName: "Quincy", lastName: "Abara", email: "quincy@example.com", category: "regular", interests: ["Day hiking", "Snowshoeing", "Trail building"], conservation: "10" }),
  app({ firstName: "Tess", lastName: "Kowalski", email: "tess@example.com", category: "junior", birthDate: addDays(today, -365 * 16 - 90), adultConfirmed: false, guardianName: "Joan Kowalski", guardianSignature: "Joan Kowalski", interests: ["Rock climbing"] }),
  app({ firstName: "Arlo", lastName: "Fenn", email: "arlo@example.com", category: "associate", city: "Missoula", state: "MT", zip: "59801", proofConfirmed: true, isNew: false, interests: ["Backpacking", "Schools and clinics"] }),
];

// "Open to go" requests. The first is one short of five, so adding your name fills it; the second is ready to send.
const openTo = (activity: ActivityKey, week: number, day: number, slot: "morning" | "afternoon" | "evening" | "day", ids: number[]) =>
  ids.map((memberId) => ({ memberId, activity, date: addDays(monday, week * 7 + day), slot, seeded: true }));
const openings = [
  ...openTo("hiking", 2, 4, "morning", [10, 11, 12, 16]),
  ...openTo("snowshoe", 2, 6, "day", [10, 11, 12, 14, 16]),
  ...openTo("paddling", 3, 4, "evening", [13, 15]),
];

// Members join the groups for what they enjoy or lead. Robin starts out in Hiking and Paddling.
const joinedGroups = members.flatMap((x) =>
  [...new Set<GroupKey>([...(x.interests ?? []), ...(x.leads ?? [])].map((a) => ACTIVITIES[a].group))]
    .filter((group) => !isAutomatic(group) && !(x.id === 1 && group !== "hike" && group !== "paddle"))
    .map((group) => ({ group, memberId: x.id! })),
);

// Schools whose application date has passed, opened by the officer.
const openedSchools = ["backcountry-skiing-101", "backcountry-ski-school", "ice-climbing-seminar"].map((target) => ({ memberId: 4, kind: "applications" as const, target }));
const schoolApps = [
  { school: "backcountry-skiing-101", memberId: 1, note: "I ski groomed runs and want to learn touring.", seeded: true, submittedAt: Date.now() - 40 * 3_600_000 },
  { school: "backcountry-ski-school", memberId: 16, note: "Avalanche Level 1 done last winter.", seeded: true, submittedAt: Date.now() - 30 * 3_600_000 },
];

const followed = [{ memberId: 1, kind: "activity" as const, target: "hiking" }, { memberId: 1, kind: "activity" as const, target: "snowshoe" }];
const notice = (memberId: number, hoursAgo: number, body: string, path: string) => ({ memberId, body, path, createdAt: Date.now() - hoursAgo * 3_600_000, seeded: true });
const notices = [
  notice(1, 5, "New hiking event: Iller Creek winter loop.", "/events/2"),
  notice(2, 3, "Wes Tanaka asked to join Snow camping overnight.", "/events/17"),
  notice(3, 8, "Kit Carson summit snowshoe is waiting for your review.", "/events/25"),
];

const posted = (space: string, memberId: number, hoursAgo: number, body: string) => ({ space, memberId, body, createdAt: Date.now() - hoursAgo * 3_600_000, seeded: true });
const posts = [
  posted("group:hike", 3, 20, "Snow is down low this week. Bring traction on every hike."),
  posted("group:paddle", 7, 40, "Pool session sign-ups are open."),
  posted("school:backpack-school", 10, 50, "Does anyone have a 60 litre pack I could try before I buy one?"),
  posted("school:backpack-school", 2, 47, "I have a spare. Bring it back with all its straps."),
  posted("school:mountain-school", 14, 30, "Anyone up for stair laps on Tuesdays before the fitness test?"),
];

const offered = (goal: string, memberId: number, role: string) => ({ goal, memberId, role, seeded: true, createdAt: Date.now() });
const volunteers = [offered("chalet", 14, "Work parties"), offered("chalet", 6, "Carpentry"), offered("leaders", 2, "Mentoring"), offered("library", 12, "Cataloging"), offered("stewardship", 7, "Trail work")];

// Visitors can register for these as guests.
const OPEN_TO_PUBLIC = ["Tuesday river walk", "New member welcome hike", "Trail work party: brush and drains", "Trivia night"];
for (const ev of events) if (OPEN_TO_PUBLIC.includes(ev.title)) ev.openSignup = ev.isPublic = true;

// At least five events that visitors can see in each of the next sixteen weeks. These come last so the ids above don't change.
type Template = [title: string, activity: ActivityKey, level: number | null, day: number, start: string, end: string, area: string, location: string, leader: number, description: string];
const TEMPLATES: Template[] = [
  ["Riverside morning hike", "hiking", 1, 0, "09:30", "12:00", "Riverside State Park", "Bowl and Pitcher", 2, "An easy loop along the river."],
  ["Dishman Hills ridge hike", "hiking", 2, 5, "09:00", "13:00", "Dishman Hills", "Camp Caro", 3, "Up to the ridge and back through the pines."],
  ["Forest snowshoe loop", "snowshoe", 1, 6, "10:00", "13:00", "Mount Spokane", "Selkirk trailhead", 8, "A quiet loop for new snowshoers."],
  ["Gym climbing evening", "climbing", 1, 2, "18:00", "20:30", "Spokane", "Climbing gym, downtown", 5, "Top-rope climbing with patient belayers."],
  ["Gravel social ride", "biking", 1, 6, "11:00", "13:30", "Spokane", "Mirabeau trailhead", 6, "Easy miles and a coffee stop."],
  ["Pool practice night", "paddling", 1, 3, "19:00", "21:00", "Spokane", "Community pool", 7, "Braces and rescues in warm water."],
  ["Cross-country ski tour", "skiing", 2, 5, "09:30", "13:30", "Mount Spokane", "Nordic area", 8, "Groomed trails at a steady pace."],
  ["Club social and map night", "social", null, 3, "18:30", "20:30", "Spokane", "Taproom, north side", 9, "Trade trip ideas over maps."],
  ["Trail work morning", "service", null, 5, "09:00", "12:00", "Dishman Hills", "Camp Caro", 9, "Brush, drains and doughnuts."],
  ["Invasive weed patrol", "conservation", null, 6, "09:00", "11:30", "Riverside State Park", "Bowl and Pitcher", 10, "Pull weeds and pick up litter."],
  ["Scrambling practice", "scrambling", 2, 6, "09:00", "13:00", "Dishman Hills", "Stevens Creek trailhead", 3, "Boulders, footing and downclimbing."],
  ["Overnight gear shakedown", "backpacking", 1, 1, "18:00", "20:00", "Spokane", "Community hall", 2, "Bring your pack and get advice."],
  ["Trail skills ride", "mtb", 1, 5, "10:00", "12:30", "Beacon Hill", "Camp Sekani", 6, "Flowy trails and a few skills stops."],
  ["Cabin work day", "chalet", null, 6, "10:00", "15:00", "Mount Spokane", "Club cabin", 12, "Split wood and tidy the bunks."],
];
let template = 0;
for (let week = 1; week <= 16; week++) {
  const from = at(week, 0, "00:00");
  const to = at(week + 1, 0, "00:00");
  for (let have = events.filter((x) => x.status === "approved" && x.isPublic && x.startsAt >= from && x.startsAt < to).length; have < 5; have++) {
    const [title, activity, level, day, start, end, area, location, leader, description] = TEMPLATES[template++ % TEMPLATES.length];
    events.push(e(title, activity, level, week, day, start, end, area, location, 12, leader, description, { isPublic: true }));
  }
}

async function seed() {
  for (const t of [schema.phoneReveals, schema.schoolApplications, schema.pageVersions, schema.notifications, schema.follows, schema.groupMembers, schema.aiCalls, schema.posts, schema.uploads, schema.goalVolunteers, schema.leaderCalls, schema.openings, schema.registrations, schema.applications, schema.events, schema.members]) await db.delete(t);
  await db.insert(schema.members).values(members);
  await db.insert(schema.events).values([...events, ...history.map((h) => h.event)]);
  await db.insert(schema.registrations).values(registrations);
  await db.insert(schema.openings).values(openings);
  await db.insert(schema.posts).values(posts);
  await db.insert(schema.groupMembers).values(joinedGroups);
  await db.insert(schema.follows).values([...followed, ...openedSchools]);
  await db.insert(schema.schoolApplications).values(schoolApps);
  await db.insert(schema.notifications).values(notices);
  await db.insert(schema.goalVolunteers).values(volunteers);
  await db.insert(schema.applications).values(applications.map((data, i) => ({ data, totalCents: totalCents(data), seeded: true, submittedAt: Date.now() - (i + 1) * 7 * 3_600_000 })));
  console.log(`Seeded ${members.length} members, ${events.length} upcoming events, ${history.length} past events, ${registrations.length} sign-ups, ${applications.length} applications, ${openings.length} open-to-go names.`);
}

seed().then(() => process.exit(0), (err) => {
  console.error(err);
  process.exit(1);
});
