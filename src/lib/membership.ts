/**
 * Membership application rules. The form and the server both call validateApplication, so a rule can't be
 * enforced in one place and forgotten in the other. Fees and categories follow the club's paper form.
 */
export const CATEGORIES = {
  regular: { label: "Regular", dues: 50, rule: "Adults 18 and older" },
  student: { label: "College student", dues: 35, rule: "With a current college ID" },
  military: { label: "Active military", dues: 35, rule: "With an active military ID" },
  senior: { label: "Senior", dues: 35, rule: "67 or older" },
  junior: { label: "Junior", dues: 25, rule: "Ages 15 to 17, with a parent or guardian" },
  associate: { label: "Associate", dues: 35, rule: "Living 90 miles or more from Spokane" },
  household: { label: "Additional household member", dues: 25, rule: "Same address as a current member" },
} as const;
export type CategoryKey = keyof typeof CATEGORIES;
export const NEW_MEMBER_FEE = 5;

export const INTERESTS = {
  "On the trail": ["Day hiking", "Backpacking", "Through-hiking", "Snowshoeing"],
  "On rock, ice and snow": ["Rock climbing", "Ice climbing", "Alpine climbing", "Mountaineering"],
  "On wheels and water": ["Road biking", "Mountain biking", "Canoeing and kayaking", "Rafting"],
  "On skis": ["Downhill skiing", "Backcountry skiing", "Cross-country skiing"],
  Together: ["Social events", "Summer outing", "Annual banquet", "Schools and clinics", "Family activities", "Photography"],
  "Helping out": ["Conservation", "Trail building", "Trip planning", "Hosting at the lodge", "Lodge upkeep", "Newsletter", "Website", "Membership", "Club leadership"],
} as const;
export const ALL_INTERESTS: readonly string[] = Object.values(INTERESTS).flat();

/** Written for this demo in plain words. It is not a legal document and not any club's actual text. */
export const RELEASE_POINTS = [
  "Outdoor activities carry real risks, including weather, terrain, remote places far from medical help, and other people's mistakes. I choose to take those risks.",
  "I won't hold the club, its leaders or its members responsible for injury, loss or damage from taking part, including to family I bring along.",
  "Getting to and from an activity is my own responsibility.",
  "I'm fit enough for what I sign up for, and I'll tell the leader about anything that might affect my safety.",
  "I'll carry my own first aid kit. Leaders aren't responsible for group first aid.",
] as const;
export const TERMS_POINTS = [
  "Member pages are for current members, and member information isn't to be shared or sold.",
  "I'll treat other members with respect, and I'm responsible for what I post.",
  "The club may show my name and contact details to other members unless I opt out.",
] as const;

export type Application = {
  firstName: string; lastName: string; email: string; phone: string;
  street: string; unit: string; city: string; state: string; zip: string;
  hideFromDirectory: boolean;
  isNew: boolean;
  category: CategoryKey | "";
  birthDate: string;
  adultConfirmed: boolean;
  proofConfirmed: boolean;
  householdMember: string;
  conservation: string; learning: string; other: string; otherPurpose: string;
  interests: string[]; familyActivities: string; committees: string;
  acceptRelease: boolean; acceptTerms: boolean; acceptElectronic: boolean;
  signature: string;
  guardianName: string; guardianSignature: string;
};

export const EMPTY_APPLICATION: Application = {
  firstName: "", lastName: "", email: "", phone: "", street: "", unit: "", city: "", state: "WA", zip: "",
  hideFromDirectory: false, isNew: true, category: "", birthDate: "", adultConfirmed: false, proofConfirmed: false,
  householdMember: "", conservation: "", learning: "", other: "", otherPurpose: "", interests: [], familyActivities: "",
  committees: "", acceptRelease: false, acceptTerms: false, acceptElectronic: false, signature: "", guardianName: "", guardianSignature: "",
};

/** Whole cents for "12" or "12.50"; 0 for blank; null when it isn't an amount. */
export function toCents(v: string): number | null {
  const s = v.trim().replace(/^\$/, "");
  if (!s) return 0;
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(Number(s) * 100);
}

export const dollars = (cents: number) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;

export type Line = { label: string; cents: number };
export function feeLines(a: Application): Line[] {
  const lines: Line[] = [];
  if (a.category) lines.push({ label: `${CATEGORIES[a.category].label} dues, 12 months`, cents: CATEGORIES[a.category].dues * 100 });
  if (a.isNew) lines.push({ label: "New member processing fee", cents: NEW_MEMBER_FEE * 100 });
  for (const [label, v] of [["Conservation projects", a.conservation], ["Learning Center Fund", a.learning], [a.otherPurpose.trim() || "Other contribution", a.other]]) {
    const cents = toCents(v);
    if (cents) lines.push({ label, cents });
  }
  return lines;
}
export const totalCents = (a: Application) => feeLines(a).reduce((n, l) => n + l.cents, 0);

export function ageOn(birth: string, today: string): number {
  const [by, bm, bd] = birth.split("-").map(Number);
  const [y, m, d] = today.split("-").map(Number);
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
}

export type Errors = Partial<Record<keyof Application, string>>;
export const STEPS = ["About you", "Membership", "Interests", "Agreements", "Review"] as const;
/** Which step each field is on, so an error can take the applicant back to it. */
export const STEP_OF: Partial<Record<keyof Application, number>> = {
  firstName: 0, lastName: 0, email: 0, phone: 0, street: 0, city: 0, state: 0, zip: 0,
  category: 1, birthDate: 1, adultConfirmed: 1, proofConfirmed: 1, householdMember: 1, conservation: 1, learning: 1, other: 1, otherPurpose: 1,
  interests: 2, familyActivities: 2, committees: 2,
  acceptRelease: 3, acceptTerms: 3, acceptElectronic: 3, signature: 3, guardianName: 3, guardianSignature: 3,
};

export const same = (a: string, b: string) => a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase();

export function validateApplication(a: Application, today: string): Errors {
  const e: Errors = {};
  const need = (k: "firstName" | "lastName" | "street" | "city", what: string) => {
    if (!a[k].trim()) e[k] = `Enter your ${what}.`;
  };
  need("firstName", "first name");
  need("lastName", "last name");
  need("street", "street address or PO box");
  need("city", "city");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim())) e.email = "Enter an email address, like name@example.com.";
  if (a.phone.replace(/\D/g, "").length < 10) e.phone = "Enter a phone number with area code.";
  if (!/^[A-Za-z]{2}$/.test(a.state.trim())) e.state = "Use two letters.";
  if (!/^\d{5}(-\d{4})?$/.test(a.zip.trim())) e.zip = "Enter a 5-digit ZIP.";

  if (!a.category) e.category = "Choose the membership that fits you.";
  if (a.category === "junior" || a.category === "senior") {
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(a.birthDate) && a.birthDate <= today;
    const age = valid ? ageOn(a.birthDate, today) : null;
    if (age === null) e.birthDate = "Enter your date of birth.";
    else if (a.category === "senior" && age < 67) e.birthDate = `Senior membership starts at 67. Choose Regular for now.`;
    else if (a.category === "junior" && age < 15) e.birthDate = "Junior membership starts at 15. Younger children can come along with a parent who is a member.";
    else if (a.category === "junior" && age > 17) e.birthDate = "Junior membership is for ages 15 to 17. Choose Regular or College student.";
  } else if (a.category && !a.adultConfirmed) e.adultConfirmed = "Confirm you're 18 or older, or choose Junior.";
  if ((a.category === "student" || a.category === "military" || a.category === "associate") && !a.proofConfirmed) e.proofConfirmed = "Confirm this to use this membership.";
  if (a.category === "household" && !a.householdMember.trim()) e.householdMember = "Enter the name or email of the member you live with.";
  for (const k of ["conservation", "learning", "other"] as const) {
    if (toCents(a[k]) === null) e[k] = "Enter an amount, like 10 or 12.50.";
  }
  const conservation = toCents(a.conservation);
  if (conservation && conservation < 500) e.conservation = "Conservation contributions start at $5.";

  if (!a.acceptRelease) e.acceptRelease = "You need to agree to this to join.";
  if (!a.acceptTerms) e.acceptTerms = "You need to agree to this to join.";
  if (!a.acceptElectronic) e.acceptElectronic = "Club notices are sent by email, so this is needed to join.";
  if (!same(a.signature, `${a.firstName} ${a.lastName}`) || !a.signature.trim()) e.signature = "Type your first and last name exactly as you entered them.";
  if (a.category === "junior") {
    if (!a.guardianName.trim()) e.guardianName = "Enter your parent or guardian's name.";
    if (!a.guardianSignature.trim() || !same(a.guardianSignature, a.guardianName)) e.guardianSignature = "Your parent or guardian types their name here to sign.";
  }
  return e;
}

/** The club's public renewal page. Payments happen there, not in this app. */
export const RENEW_URL = "https://donorbox.org/spokane-mountaineers-membership";

/** Membership runs through its renewal date. Both dates are "2027-01-31" in Pacific time. */
export const membershipStatus = (renewsOn: string, today: string): "current" | "lapsed" => (renewsOn >= today ? "current" : "lapsed");
