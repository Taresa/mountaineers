// Everyone named here is invented, and the addresses don't receive mail.
const mail = (name: string) => `${name}@mountaineers.example`;

export const OFFICERS = [
  { title: "President", name: "Noor Haddad", email: mail("president") }, { title: "Vice President", name: "Sasha Imbert", email: mail("vicepresident") },
  { title: "Secretary", name: "June Okafor", email: mail("secretary") }, { title: "Treasurer", name: "Bram Oyelaran", email: mail("treasurer") },
];

export const BOARD = [
  ["Ada Fennimore", "2025–2027"], ["Ruben Castellano", "2026–2028"], ["Mei Sorensen", "2025–2027"], ["Otto Blanchard", "2026–2028"], ["Farah Nadim", "2025–2027"],
  ["Kit Ashworth", "2026–2028"], ["Dmitri Vasko", "2026–2028"], ["Lupe Arriaga", "2025–2027"], ["Sol Whitfield", "2026–2028"], ["Ines Marlowe", "2025–2027"],
];

export const BOARD_EMAIL = mail("board");

export const COMMITTEES: { area: string; list: { name: string; does: string; chair: string; email: string }[] }[] = [
  { area: "Activities", list: [["Climbing", "Technical climbing and the climbing schools.", "Dana Whitlock"], ["Hiking", "Hikes, backpacks, snowshoes and Backpack School.", "Theo Lindqvist"], ["Mountain biking", "Rides and clinics.", "Ellis Moreau"], ["Paddling", "Lake and river trips.", "Priya Sandoval"], ["Road biking", "Road and gravel rides.", "Rowan Pike"], ["Skiing", "Nordic, backcountry and downhill, plus winter skills.", "Casey Brandt"]] },
  { area: "Community service", list: [["Trail crew", "Looks after the club's adopted stretch of trail.", "Ari Fontaine"], ["Conservation", "Follows access and land issues and funds local projects.", "Neve Calder"]] },
  { area: "Running the club", list: [["Cabin", "Use and upkeep of the cabin.", "Hank Verhoeven"], ["Club events", "Meetings, the summer outing and the banquet.", "Pia Delacroix"], ["Editorial", "The quarterly and monthly newsletters.", "Jory Anand"], ["Elections", "The yearly online election.", "Cleo Barranco"], ["Electronic communications", "The website and member tools.", "Uma Trevisan"], ["Finance", "Money and investments.", "Bram Oyelaran"], ["Historian", "The club archive.", "Edith Roane"], ["Leadership", "Leader and first aid training.", "Marisol Quint"], ["Librarian", "Books and maps.", "Gil Ostrowski"], ["Membership", "Member records, reports and membership drives.", "Tamsin Reyes"]] },
].map((g) => ({ area: g.area, list: g.list.map(([name, does, chair]) => ({ name, does, chair, email: mail(name.toLowerCase().replace(/[^a-z]+/g, "-")) })) }));

export const PATH = [
  ["Finish a school", "Graduate, then come back to help teach it."], ["Learn to lead safely", "Take Wilderness First Aid and the leadership seminar."],
  ["Lead trips", "Lead for the activity groups you belong to."], ["Help run the club", "Develop a course, join a committee, or stand for the Board or an office."],
];
