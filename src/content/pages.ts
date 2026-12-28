import type { Section } from "./types";

export type Page = { title: string; intro: string; membersOnly?: boolean; sections: Section[] };

export const PAGES: Record<string, Page> = {
  mission: { title: "Our mission", intro: "Getting people outside, safely, and looking after the places we go.", sections: [
    { list: ["Build friendship among people who love the outdoors.", "Run trips, from hiking and climbing to skiing and cycling, with capable leaders.", "Teach the skills of mountain travel.", "Practice mountain safety, and help accident victims when called on.", "Grow public appreciation for wilderness, forests and water.", "Protect natural places, including through legislation."] },
  ] },
  benefits: { title: "Member benefits", intro: "What you get for joining.", sections: [
    { heading: "Get outside", text: ["Volunteer-led trips for every level, all year."] },
    { heading: "Learn", text: ["Schools and clinics taught by volunteers, at close to cost."], links: [{ label: "See the schools", href: "/schools" }] },
    { heading: "Local knowledge", text: ["Experienced members, a library of guidebooks and maps, and a newsletter."] },
    { heading: "A place on the mountain", text: ["Members can use the club cabin in the foothills."], links: [{ label: "About the cabin", href: "/resources/cabin" }] },
    { heading: "Keep wild places wild", text: ["Part of your dues supports conservation, and there's trail work to join."] },
    { heading: "Good company and discounts", text: ["Social events through the year, and offers from local businesses."], links: [{ label: "Member discounts", href: "/resources/discounts" }] },
  ] },
  cabin: { title: "Our cabin", intro: "A rustic cabin in the foothills, for members and their guests.", sections: [
    { heading: "Book a night", list: ["At least a week ahead, check the calendar, then post an event called “Cabin overnight”.", "The cabin chair sends entry details.", "No more than 10 people overnight.", "A member must be with any guests, and an adult with anyone under 18."] },
    { heading: "Parking", list: ["Space at the cabin is limited, so share rides.", "In winter, park in the lot the cabin chair names.", "The driveway isn't plowed."] },
    { heading: "What to expect", list: ["No running water: bring it, melt snow in winter or boil creek water.", "Bring your own bedding. Turn heaters off when you leave.", "No pets or smoking indoors.", "Everyone helps clean up and restock wood."] },
    { text: ["Questions: cabin@mountaineers.example (a made-up address)."] },
  ] },
  history: { title: "How the club began", intro: "An invented history for the demo.", sections: [{ list: [
    "1958: Six neighbors start a Sunday walking group.", "1963: The group becomes a club and elects its first officers.", "1971: The first climbing class.", "1979: Members build the cabin.",
    "1998: The club adopts a stretch of local trail.", "2012: Youth climbing days begin.",
  ] }] },
  discounts: { title: "Member discounts", intro: "Sample offers. These businesses are invented.", membersOnly: true, sections: [
    { heading: "Ridgeline Gear", text: ["Member pricing online with a member code, which this demo doesn't show."] },
    { heading: "Second Season Exchange", text: ["A voucher for members on used gear."] },
    { heading: "Granite Climbing Gym", text: ["Money off a membership with no joining fee."] },
  ] },
  "logo-gear": { title: "Club logo gear", intro: "There's no club shop at the moment.", sections: [{ text: ["For jackets, hats and caps, email leadership@mountaineers.example (a made-up address)."] }] },
  newsletter: { title: "Trail Log", intro: "The club newsletter. These are sample issues written for the demo.", membersOnly: true, sections: [
    { heading: "Winter", text: ["From the President: a full winter calendar, and a plea for more snowshoe leaders.", "Trip report: seven of us, one thermos of cocoa and a very cold lookout."] },
    { heading: "Fall", text: ["Larch season, trail work on the brushy mile, and what's new at the cabin."] },
    { heading: "Summer", text: ["The summer outing, first overnights from Backpack School, and a paddle that found the only headwind on the lake."] },
    { heading: "Spring", text: ["School applications open. Graduates on what they wish they'd packed."] },
    { heading: "Monthly news", list: ["December: holiday hikes and the New Year's snowshoe.", "November: the banquet and a cabin overnight.", "October: election results and climbing night."] },
  ] },
};
