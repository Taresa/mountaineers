// Invented course facts. This demo doesn't take applications.
export type School = { slug: string; name: string; emoji: string; tuition: string; size: string; minAge: string; needs: string; about: string };
const s = (slug: string, name: string, emoji: string, tuition: string, size: string, minAge: string, needs: string, about: string): School => ({ slug, name, emoji, tuition, size, minAge, needs, about });

export const SCHOOLS: School[] = [
  s("backpack-school", "Backpack School", "🎒", "$85", "40", "15", "Club membership", "Eight weeks of classes and hikes, ending with a two-night trip."),
  s("mountain-school", "Mountain School", "🏔️", "$370", "24", "15", "Membership, backpacking basics and a fitness test", "Over 120 hours of snow, rock and glacier skills, ending with a graduation climb."),
  s("rock-school", "Rock School", "🧗", "$130", "14", "15", "Club membership", "Outdoor top-rope climbing."),
  s("sport-lead-school", "Sport Lead School", "🧗", "$130", "12", "18", "Comfortable top-roping 5.8", "Lead climbing on bolted routes."),
  s("multipitch-sport-school", "Multipitch Sport School", "🧗", "$120", "8", "18", "Sport lead 5.8 and listed knots", "Longer bolted routes, in pitches."),
  s("trad-lead-school", "Trad Lead School", "🧗", "$180", "10", "18", "Rock or Mountain School and recent sport leading", "Placing your own protection."),
  s("alpine-climbing-school", "Alpine Climbing School", "⛰️", "$295", "2 to 4", "18", "Mountain School, the ice seminar and Trad Lead", "A year of mentorship."),
  s("ice-climbing-seminar", "Ice Climbing Seminar", "🧊", "$155", "12", "18", "Climbing and belay experience", "A weekend on ice, at two levels."),
  s("aid-climbing-seminar", "Aid Climbing Seminar", "🪜", "$170", "4", "Not listed", "Mountain School and trad leading", "Aid technique on bigger walls."),
  s("high-angle-rescue", "High Angle Rescue Seminar", "🪢", "$130", "10", "18", "Trad Lead School or the director's approval", "Getting a partner out of trouble on steep ground."),
  s("scramble-school", "Scramble School", "⛰️", "$70", "12", "18", "Fit for several miles and 2,000 feet of gain", "Moving on steep, rough ground, with a graduation scramble."),
  s("wilderness-first-aid", "Wilderness First Aid", "⛑️", "$246 members, $296 others", "30", "Not listed", "None", "A weekend course with an outside provider. Good for two years."),
  s("leadership-seminar", "Leadership Development Seminar", "🧭", "Free for members", "10", "Not listed", "Club membership", "Three hours on leading a trip."),
  s("backcountry-skiing-101", "Backcountry Skiing 101", "⛷️", "$20", "10 to 12", "18", "Comfortable off groomed runs", "A first look at touring."),
  s("backcountry-ski-school", "Backcountry Ski School", "⛷️", "$170", "9", "18", "Strong skier; Level 1 avalanche course before touring", "Eight peer-led sessions."),
  s("mtb-fundamentals", "Mountain Bike Fundamentals", "🚵", "Not listed", "Not listed", "Not listed", "Not offered right now", "Core trail skills."),
  s("mtb-intermediate", "Mountain Bike Intermediate", "🚵", "Not listed", "Not listed", "Not listed", "Not offered right now", "Next-step trail skills."),
];
