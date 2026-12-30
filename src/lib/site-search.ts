// Finds pages of this site by the words someone types. Each viewer is offered only pages they can open.
import { DOCUMENTS } from "@/content/documents";
import { GOALS } from "@/content/goals";
import { ARTICLES } from "@/content/help";
import { PAGES } from "@/content/pages";
import { GROUPS } from "./activities";
import { getPage, listSchools } from "./content";
import { matchPages, type Found } from "./match-pages";
import { canLead, isOfficer, type Viewer } from "./viewer";

export async function searchPages(q: string, viewer: Viewer): Promise<Found[]> {
  const m = viewer.member;
  const list: Found[] = [];
  const add = (href: string, title: string, words: string, about = "") => list.push({ href, title, about, words });

  add("/events", "Events", "calendar trips hikes sign up upcoming");
  add("/schools", "Schools and clinics", "classes courses training apply");
  add("/levels", "Difficulty levels", "difficulty level easy moderate strenuous beginner intermediate advanced rating");
  add("/get-involved", "Get involved", "volunteer committee board officer present slideshow leader help run the club");
  add("/resources", "Resources", "documents club pages");
  add("/resources/leadership", "Club leadership", "officers board directors committees chairs elections");
  add("/resources/links", "Online resources", "maps public lands avalanche forecasts weather organizations");
  add("/help", "Help", "how to questions support");
  for (const slug of Object.keys(PAGES)) {
    const page = await getPage(slug);
    if (page && (m || !page.membersOnly)) add(`/resources/${slug}`, page.title, JSON.stringify(page.sections), page.intro);
  }
  for (const s of await listSchools()) add(`/schools/${s.slug}`, s.name, JSON.stringify(s.sections), s.about);
  for (const a of ARTICLES) add(`/help/${a.slug}`, a.title, `${a.keywords} ${a.steps.join(" ")}`, a.summary);
  if (!m) add("/join", "Apply for membership", "join dues fee");
  if (m) {
    add("/members", "Members", "directory people");
    add("/open", "Open to go", "request trip ask leader partners");
    add("/profile", "My profile", "photo phone display name interests levels emergency contact");
    add("/notifications", "Notifications", "alerts settings turn off");
    add("/renew", "Renew membership", "dues expired lapsed");
    add("/goals", "Five-year goals", "plan volunteer");
    add("/resources/documents", "Member resources", "forms policies bylaws waiver");
    for (const d of DOCUMENTS) add(`/resources/documents/${d.slug}`, d.title, JSON.stringify(d.body), d.summary);
    for (const g of GOALS) add(`/goals/${g.slug}`, g.title, g.needs.join(" "), g.why);
    for (const [key, label] of Object.entries(GROUPS)) add(`/groups/${key}`, `${label} group`, "discussion files members");
    if (canLead(viewer)) { add("/lead", "My trips", "leading roster"); add("/events/new", "Post an event", "create new trip"); }
    if (m.headsGroups.length) add("/review", "Review", "approve events pending");
    if (isOfficer(viewer)) { add("/applications", "Applications", "membership approve"); add("/import", "Events from partners", "import"); }
  }
  return matchPages(q, list);
}
