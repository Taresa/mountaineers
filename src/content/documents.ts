// Replacement pages for the club's documents. All wording here is sample text written for this demo, not the club's.
import { RELEASE_POINTS } from "@/lib/membership";
import type { Section } from "./types";

export type DocGroup = "members" | "leaders-before" | "leaders-hurt" | "guides";
export type ClubDoc = { slug: string; title: string; group: DocGroup; summary: string; mostUsed?: boolean; form?: boolean; body: Section[] };

const sign: Section = { heading: "Signatures", fields: ["Signature", "Printed name", "Date"] };

export const DOCUMENTS: ClubDoc[] = [
  { slug: "bylaws", title: "Bylaws", group: "members", mostUsed: true, summary: "How the club is governed.", body: [
    { heading: "Purpose", text: ["The club brings together people who love the outdoors, runs trips with capable leaders, teaches mountain skills and safety, and works to protect wild places."] },
    { heading: "Members", list: ["Categories: adult, household, junior (15 to 17), collegiate or military, senior (67 and older), associate, honorary and corporate.", "Membership renews each year on the date you joined.", "Junior and associate members can't hold office or chair a committee."] },
    { heading: "Board and officers", list: ["A Board of up to 15 directors serving two-year terms.", "Officers: President, Vice President, Secretary and Treasurer.", "The President and Vice President serve one year; the Secretary and Treasurer serve two."] },
    { heading: "Meetings and elections", list: ["The annual meeting is on the first Monday in October, with a quorum of 25 voting members.", "Elections are held online."] },
  ] },
  { slug: "membership-form", title: "Form 1: Membership application and release", group: "members", summary: "Join online, or print this.", form: true, body: [
    { links: [{ label: "Apply online instead", href: "/join" }] }, { heading: "About you", fields: ["Name", "Address", "Email", "Phone", "Membership category", "Activities that interest you"] },
    { heading: "Release", list: [...RELEASE_POINTS] }, sign,
  ] },
  { slug: "membership-terms", title: "Membership terms and conditions", group: "members", summary: "What every member agrees to.", body: [
    { list: [...RELEASE_POINTS, "I'll keep my email address current, and accept club notices by email.", "I'll use member information only for club business.", "I'll follow the code of conduct."] },
  ] },
  { slug: "welcome-guide", title: "Guide to the club", group: "members", summary: "A short introduction for new members.", body: [
    { heading: "Your first month", list: ["Set up your profile and interests.", "Find an easy trip on the calendar and sign up.", "Come to a monthly membership meeting.", "Add your name under Open to go if the date you want is empty."] },
    { heading: "How trips work", text: ["Volunteers lead every trip. The leader decides whether a trip suits you, so ask early. Bring the essentials, arrive on time and tell the leader if you turn back."] },
  ] },
  { slug: "retreat-notes", title: "Leadership retreat notes", group: "members", summary: "Sample themes from a leadership retreat.", body: [
    { heading: "Working well", list: ["Schools that turn beginners into confident partners.", "A chalet that gives the club a home on the mountain."] },
    { heading: "To improve", list: ["Keep school graduates coming on trips.", "Share the leading so the same few don't carry it.", "Tell members what's happening without flooding them."] },
  ] },
  { slug: "benefits-summary", title: "Member benefits summary", group: "members", summary: "What membership gets you.", body: [{ links: [{ label: "See member benefits", href: "/resources/benefits" }, { label: "See member discounts", href: "/resources/discounts" }] }] },
  { slug: "five-year-goals", title: "Big hairy audacious goals", group: "members", summary: "The five-year plan, with progress.", body: [{ links: [{ label: "See the goals and offer to help", href: "/goals" }] }] },
  { slug: "reimbursement", title: "Reimbursement request", group: "members", mostUsed: true, summary: "Claim back what you spent on a club activity.", form: true, body: [
    { fields: ["Your name", "Activity or committee", "Date of purchase", "What you bought", "Amount", "Who approved it"] }, { text: ["Attach receipts and send this to the Treasurer."] }, sign,
  ] },
  { slug: "trip-waiver", title: "Trip waiver", group: "leaders-before", mostUsed: true, summary: "Everyone signs before an activity. You can sign online from the event page.", form: true, body: [
    { heading: "I agree that", list: [...RELEASE_POINTS] }, { heading: "In an emergency, contact", fields: ["Name", "Phone"] }, sign,
  ] },
  { slug: "activity-information", title: "Form 2: Activity information", group: "leaders-before", summary: "Describe a trip for approval. Posting an event does this.", form: true, body: [
    { links: [{ label: "Post an event instead", href: "/events/new" }] }, { fields: ["Activity group", "Event", "Meeting place, date and time", "Round-trip drive", "Leader and phone", "Assistant leader and phone", "Cost", "Description", "Approved by"] },
  ] },
  { slug: "minor-consent", title: "Form 4: Consent to treat a minor", group: "leaders-before", summary: "So a minor can get emergency care on a trip.", form: true, body: [
    { text: ["I am the parent or guardian of the child named below and consent to emergency medical care if I can't be reached."] }, { fields: ["Child's name", "Date of birth", "Allergies and medicines", "Doctor", "Insurance", "My phone numbers"] }, sign,
  ] },
  { slug: "dog-permission", title: "Form 9: Dog permission and release", group: "leaders-before", summary: "For anyone bringing a dog.", form: true, body: [
    { list: ["The leader has said dogs are welcome on this trip.", "My dog is under control, vaccinated and licensed.", "I'm responsible for anything my dog does, and I'll pack out its waste."] }, { fields: ["Dog's name", "Trip"] }, sign,
  ] },
  { slug: "accident-report", title: "Form 5: Accident or incident report", group: "leaders-hurt", mostUsed: true, summary: "Fill in after any accident or incident.", form: true, body: [
    { fields: ["Date, time and place", "Trip and leader", "People involved", "What happened", "Injuries", "Care given and by whom", "Who was notified"] }, { text: ["Send to the President within 48 hours."] }, sign,
  ] },
  { slug: "witness-statement", title: "Form 6: Witness statement", group: "leaders-hurt", summary: "For anyone who saw what happened.", form: true, body: [{ fields: ["Your name and phone", "Where you were", "What you saw, in order"] }, sign] },
  { slug: "first-aid-report", title: "Form 8a: First aid report", group: "leaders-hurt", summary: "Record the scene and the care given.", form: true, body: [
    { heading: "Patient", fields: ["Name and age", "Chief complaint", "What happened", "Allergies", "Medicines", "History", "Last food and water"] }, { heading: "Exam and care", fields: ["Findings, head to toe", "Care given", "Plan and time sent for help"] },
  ] },
  { slug: "vital-signs", title: "Form 8b: Vital signs record", group: "leaders-hurt", summary: "Track vital signs over time.", form: true, body: [
    { fields: ["Time", "Responsiveness", "Heart rate", "Breathing rate", "Skin", "Pupils"] }, { heading: "Send with whoever goes for help", fields: ["Exact location", "Number injured", "Condition", "Help needed"] },
  ] },
  { slug: "leader-guide", title: "Leader and activity guide", group: "guides", summary: "How to lead a club trip.", body: [
    { heading: "Plan", list: ["Pick the trip and check permits, road and weather.", "Post it and wait for the group leader's approval.", "Choose participants whose experience fits.", "File a trip plan with someone who isn't going."] },
    { heading: "On the day", list: ["Collect waivers and check the essentials.", "Introduce everyone and name a sweep.", "Travel at the pace of the slowest and keep the group together.", "Turn around when conditions or time say so."] },
    { heading: "Afterwards", list: ["Report any incident.", "Thank your co-leaders and write a short trip report."] },
    { heading: "Leave No Trace", list: ["Plan ahead.", "Stick to durable surfaces.", "Pack out waste.", "Leave what you find.", "Keep fires small.", "Respect wildlife and other visitors."] },
  ] },
  { slug: "leader-forms", title: "Leader forms packet", group: "guides", summary: "The waiver and first aid forms, to print.", body: [{ links: [{ label: "Trip waiver", href: "/resources/documents/trip-waiver" }, { label: "First aid report", href: "/resources/documents/first-aid-report" }, { label: "Vital signs record", href: "/resources/documents/vital-signs" }] }] },
  { slug: "respectful-trips", title: "An appropriate environment on club activities", group: "guides", summary: "For leaders and instructors.", body: [{ list: ["Encourage, don't pressure. Anyone may turn back or sit out.", "Keep jokes and comments to what everyone present would welcome.", "Teach without belittling.", "Ask before touching someone, including to check a harness.", "Speak up, or tell a group leader or officer."] }] },
  { slug: "dog-policy", title: "Dog policy", group: "guides", summary: "When dogs may come.", body: [{ list: ["Dogs come only when the event says so.", "The owner fills in Form 9.", "Leash near people, wildlife and roads.", "Never inside the Chalet."] }, { links: [{ label: "Form 9", href: "/resources/documents/dog-permission" }] }] },
  { slug: "code-of-conduct", title: "Code of conduct and ethics", group: "guides", summary: "How members and leaders behave.", body: [{ list: ["Put the group's safety first.", "Treat people with respect.", "Be honest about your experience and fitness.", "Look after public land and private property.", "Declare conflicts of interest when acting for the club."] }] },
  { slug: "non-discrimination", title: "Non-discrimination and anti-harassment", group: "guides", summary: "How to raise a concern.", body: [
    { text: ["Everyone who meets the membership requirements is welcome, whatever their race, religion, sex, national origin, sexual orientation, gender identity, age or disability. Harassment isn't tolerated."] },
    { heading: "Raising a concern", list: ["Tell any officer or group leader, in person or in writing.", "They'll listen, keep it as private as they can and say what happens next.", "Nobody may retaliate against someone for raising a concern.", "Email concerns@mountaineers.example (a made-up address)."] },
  ] },
];
