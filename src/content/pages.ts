import type { Section } from "./types";

export type Page = { title: string; intro: string; membersOnly?: boolean; sections: Section[] };

export const PAGES: Record<string, Page> = {
  mission: { title: "Our mission", intro: "Adventure, education and conservation in the Inland Northwest.", sections: [
    { list: ["Build friendship among people who love the outdoors.", "Run trips, from hiking and climbing to skiing and cycling, with capable leaders.", "Teach the skills of mountain travel.", "Practice mountain safety, and help accident victims when called on.", "Grow public appreciation for wilderness, forests and water.", "Protect natural places, including through legislation."] },
  ] },
  benefits: { title: "Member benefits", intro: "What you get for joining.", sections: [
    { heading: "Get outside", text: ["Volunteer-led trips for every level, all year."] },
    { heading: "Learn", text: ["Schools and clinics taught by volunteers, at close to cost."], links: [{ label: "See the schools", href: "/schools" }] },
    { heading: "A century of local knowledge", text: ["Experienced members, a library of guidebooks and maps, and a newsletter."] },
    { heading: "A place on the mountain", text: ["Members can use the Chalet on Mount Spokane."], links: [{ label: "About the Chalet", href: "/resources/chalet" }] },
    { heading: "Keep wild places wild", text: ["Part of your dues supports conservation, and there's trail work to join."] },
    { heading: "Good company and discounts", text: ["Social events through the year, and offers from local businesses."], links: [{ label: "Member discounts", href: "/resources/discounts" }] },
  ] },
  chalet: { title: "Our Chalet", intro: "A rustic cabin on 40 acres inside Mount Spokane State Park, for members and their guests.", sections: [
    { heading: "Book a night", list: ["At least a week ahead, check the calendar, then post an event called “Chalet overnight”.", "The Chalet chair sends entry details.", "No more than 10 people overnight. This fire limit has no exceptions.", "A member must be with any guests, and an adult with anyone under 18."] },
    { heading: "Parking", list: ["Summer: Discover Pass in state park lots; limited space at the Chalet.", "Winter: SnoPark permit. Overnight visitors need the chair's parking pass and the designated lot.", "The driveway isn't plowed."] },
    { heading: "What to expect", list: ["No running water: bring it, melt snow in winter or boil creek water.", "Bring your own bedding. Electric heat; turn heaters and their breakers off when you leave.", "No pets or smoking indoors.", "Everyone helps clean the outhouse, clear snow from the deck and restock wood."] },
    { text: ["Questions: chalet@mountaineers.example (a made-up address)."] },
  ] },
  history: { title: "A century of adventure", intro: "From a walking club to a mountaineering club.", sections: [{ list: [
    "1915: A few library staff found the Spokane Walking Club.", "1916: Men are allowed to join, after a disputed vote.", "1921: It becomes the Spokane Mountaineers Club.", "1935: The club incorporates and starts a bulletin named Kinnikinnick.",
    "1937: A six-session climbing class, the start of Mountain School.", "1939: The club buys 40 acres on Mount Spokane and builds a ski cabin.", "1950: The Chalet replaces the cabin.", "1967: Members and friends make bold first ascents in the region.",
    "1980: A club team reaches the summit of Makalu in the Himalaya.", "1996: The club adopts a mile of the Centennial Trail.", "2007: Youth rock school begins.", "2015: A year of centennial events and a book, Peaks and Valleys.",
  ] }] },
  discounts: { title: "Member discounts", intro: "Offers for members from outdoor businesses. Check the details with the business before you rely on them.", membersOnly: true, sections: [
    { heading: "Outdoorly", text: ["Online gear shop with member pricing. It uses a member code, which this demo doesn't show."], links: [{ label: "outdoorly.com", href: "https://www.outdoorly.com/" }] },
    { heading: "Evergreen Gear Exchange", text: ["A voucher for members, and consignment sales can be donated to the club. East Trent Avenue, Spokane."], links: [{ label: "evergreengearexchange.com", href: "https://www.evergreengearexchange.com/" }] },
    { heading: "Coeur Climbing Company", text: ["Money off a gym membership with no initiation fee. Post Falls."], links: [{ label: "coeurclimbing.com", href: "https://coeurclimbing.com/" }] },
    { heading: "Solnix", text: ["A percentage off one full-price item in store, with exclusions. North Division Street, Spokane."], links: [{ label: "solnix.com", href: "https://www.solnix.com/" }] },
  ] },
  "logo-gear": { title: "Club logo gear", intro: "There's no club shop at the moment.", sections: [{ text: ["BSI Apparel in Spokane takes custom orders for jackets, hats and caps. For anything else, email leadership@mountaineers.example (a made-up address)."] }] },
  newsletter: { title: "Kinnikinnick", intro: "The club newsletter. These are sample issues written for the demo.", membersOnly: true, sections: [
    { heading: "Winter", text: ["From the President: a full winter calendar, and a plea for more snowshoe leaders.", "Trip report: seven of us, one thermos of cocoa and a very cold lookout."] },
    { heading: "Fall", text: ["Larch season, trail work on the brushy mile, and what's new at the Chalet."] },
    { heading: "Summer", text: ["The summer outing, first overnights from Backpack School, and a paddle that found the only headwind on the lake."] },
    { heading: "Spring", text: ["School applications open. Graduates on what they wish they'd packed."] },
    { heading: "Monthly news", list: ["December: holiday hikes and the New Year's snowshoe.", "November: the banquet and a Chalet overnight.", "October: election results and climbing night."] },
  ] },
};
