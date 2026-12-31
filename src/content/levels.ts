import type { ActivityKey } from "../lib/activities";

/**
 * What each difficulty level means, activity by activity. Drafts: activity chairs haven't reviewed them.
 * Each row is a measure followed by its three levels, in the same order as the activity's level names.
 */
export type LevelTable = {
  title?: string;
  about: string;
  rows: readonly (readonly [string, string, string, string])[];
  note: string;
  source?: { label: string; href: string };
};

const yds = { label: "Yosemite Decimal System", href: "https://en.wikipedia.org/wiki/Yosemite_Decimal_System" };

export const LEVEL_GUIDE: Partial<Record<ActivityKey, readonly LevelTable[]>> = {
  hiking: [{
    about: "Distance and elevation gain set the level. Pace and trail conditions can raise it.",
    rows: [
      ["Round-trip miles", "Up to 8", "Over 8, up to 12", "Over 12"],
      ["Elevation gain (ft)", "Up to 1,200", "Over 1,200, up to 2,500", "Over 2,500"],
      ["Trail", "Maintained and easy to follow", "Some rough, steep or muddy stretches", "Off trail, exposed or route-finding"],
      ["Moving pace (mph)", "About 1.5", "About 2", "2 or faster"],
      ["A participant should", "Be able to walk a few hours", "Hike regularly", "Hike strenuous terrain often and carry a full day's gear"],
    ],
    note: "Miles and elevation gain are adapted from The Mountaineers.",
    source: { label: "The Mountaineers difficulty ratings", href: "https://www.mountaineers.org/activities/difficulties" },
  }],
  snowshoe: [{
    about: "Snow slows travel, so the distance and gain limits are lower than for hiking.",
    rows: [
      ["Round-trip miles", "Up to 4", "Over 4, up to 7", "Over 7"],
      ["Elevation gain (ft)", "Up to 800", "Over 800, up to 1,800", "Over 1,800"],
      ["Snow and terrain", "Packed, marked route, gentle slopes", "Some unbroken snow or steep stretches", "Deep unbroken snow, route-finding or avalanche terrain nearby"],
      ["A participant should", "Be able to walk a few hours", "Have snowshoed or hiked regularly", "Break trail for a full day and know the avalanche plan"],
    ],
    note: "All values are proposals.",
  }],
  backpacking: [{
    about: "Daily effort and load set the level.",
    rows: [
      ["Miles per day", "Up to 5", "Over 5, up to 10", "Over 10"],
      ["Elevation gain per day (ft)", "Up to 1,000", "Over 1,000, up to 2,500", "Over 2,500"],
      ["Pack weight (lb)", "Up to 30", "Over 30, up to 40", "Over 40"],
      ["Camp and water", "Set campsite, water nearby", "Basic sites, water must be treated", "Off trail or dry camp, water carried"],
      ["A participant should", "Have day-hiked and be willing to carry a pack", "Have camped out and hiked with a loaded pack", "Have several backpacking trips behind them"],
    ],
    note: "All values are proposals.",
  }],
  scrambling: [{
    about: "The hardest move and the exposure set the level.",
    rows: [
      ["Scramble class", "Class 2: hands used now and then", "Class 3: hands used often, a rope may be carried", "Class 4: simple climbing, a rope often used"],
      ["Exposure (how far a fall would go)", "Little", "Some, a fall could injure", "High, a fall could be fatal"],
      ["Round-trip miles", "Up to 8", "Over 8, up to 12", "Over 12"],
      ["Elevation gain (ft)", "Up to 2,000", "Over 2,000, up to 3,500", "Over 3,500"],
      ["A participant should", "Be a regular hiker", "Be comfortable on steep rock and loose ground", "Have scrambled often and be at ease with exposure"],
    ],
    note: "Class meanings follow the Yosemite Decimal System. Other values are proposals.",
    source: yds,
  }],
  climbing: [{
    title: "Rock climbing",
    about: "The climbing grade and rope style set the level.",
    rows: [
      ["Grade", "5.0 to 5.7", "5.8 to 5.9", "5.10 and harder"],
      ["Rope style", "Top rope", "Sport lead, or following longer routes", "Traditional or multi-pitch lead"],
      ["A participant should", "Be new or returning; belay with coaching", "Belay on their own and lead or follow 5.8", "Place gear, build anchors and manage a rappel"],
    ],
    note: "All values are proposals. Grades come from the Yosemite Decimal System.",
    source: yds,
  }, {
    title: "Ice climbing",
    about: "The water ice (WI) grade and rope style set the level.",
    rows: [
      ["Grade", "WI2: steady ice near 60 degrees", "WI3: sustained ice near 70 degrees", "WI4 and harder: 80 degrees or steeper"],
      ["Rope style", "Top rope", "Top rope or following", "Lead"],
      ["A participant should", "Have climbed rock and belayed", "Have climbed ice before", "Place ice screws and build anchors"],
    ],
    note: "Grade descriptions follow the water ice scale. Other values are proposals.",
    source: { label: "Ice climbing grades", href: "https://en.wikipedia.org/wiki/Ice_climbing" },
  }, {
    title: "Alpine climbing",
    about: "Length, commitment and glacier travel set the level.",
    rows: [
      ["Commitment grade", "I to II: a few hours of technical climbing", "III: most of a day", "IV and higher: a full day or longer"],
      ["Rock or ice difficulty", "Up to Class 4", "Up to 5.6 or WI2", "Harder than 5.6 or WI2"],
      ["Glacier and snow", "Snow travel with an ice axe", "Roped glacier travel", "Crevassed or steep glaciers"],
      ["A participant should", "Hike strenuous terrain with a full pack", "Self-arrest and travel on a rope team", "Do crevasse rescue and climb efficiently all day"],
    ],
    note: "All values are proposals.",
  }],
  biking: [{
    title: "Road biking",
    about: "Pace, distance and climbing set the level.",
    rows: [
      ["Pace on flat ground (mph)", "10 to 12", "Over 12, up to 16", "Over 16"],
      ["Miles", "Up to 25", "Over 25, up to 50", "Over 50"],
      ["Elevation gain (ft)", "Up to 1,000", "Over 1,000, up to 3,000", "Over 3,000"],
      ["Group", "Waits for everyone", "Regroups at turns and hilltops", "Riders may be left to ride alone"],
      ["A participant should", "Ride safely beside traffic", "Ride in a group and fix a flat", "Hold a pace line for hours"],
    ],
    note: "All values are proposals.",
  }, {
    title: "Gravel biking",
    about: "Surface matters as much as distance.",
    rows: [
      ["Pace on flat ground (mph)", "8 to 10", "Over 10, up to 13", "Over 13"],
      ["Miles", "Up to 20", "Over 20, up to 40", "Over 40"],
      ["Elevation gain (ft)", "Up to 1,000", "Over 1,000, up to 2,500", "Over 2,500"],
      ["Surface", "Firm, smooth gravel", "Loose or washboard stretches", "Rough, steep or loose for long stretches"],
      ["A participant should", "Ride comfortably off pavement", "Handle loose descents and fix a flat", "Be self-sufficient far from help"],
    ],
    note: "All values are proposals.",
  }],
  mtb: [{
    about: "Trail difficulty and effort both count.",
    rows: [
      ["Trail rating", "Green or easier: wide and smooth", "Blue: narrower, with roots and rocks", "Black: steep, technical, larger obstacles"],
      ["Miles", "Up to 10", "Over 10, up to 20", "Over 20"],
      ["Elevation gain (ft)", "Up to 1,000", "Over 1,000, up to 2,500", "Over 2,500"],
      ["A participant should", "Shift, brake and ride gravel paths", "Climb and descend singletrack", "Ride drops and rock sections with control"],
    ],
    note: "Color names follow the International Mountain Bicycling Association, which rates technical challenge only. Descriptions and numbers are proposals.",
    source: { label: "IMBA trail difficulty rating", href: "https://imbacanada.com/trail-difficulty-rating-system/" },
  }],
  paddling: [{
    title: "Flatwater paddling",
    about: "Wind, waves and distance set the level on lakes and slow water.",
    rows: [
      ["Wind (knots)", "Under 10", "10 to 15", "Over 15"],
      ["Waves (ft)", "Under 1.5", "1.5 to 3", "Over 3"],
      ["Distance from shore (miles)", "Under 1", "Up to 3", "Over 3"],
      ["Trip length (miles)", "Up to 7", "Over 7, up to 13", "Over 13"],
      ["A participant should", "Wear a life jacket and steer", "Get back into the boat after a capsize", "Rescue others in wind and waves"],
    ],
    note: "Numbers are adapted from sea kayak trip levels. Skills are proposals.",
    source: { label: "AMC Boston Paddlers trip levels", href: "https://amcbostonpaddlers.org/?p=141" },
  }, {
    title: "Whitewater paddling",
    about: "The hardest rapid sets the level.",
    rows: [
      ["River class", "I to II: riffles and straightforward rapids", "III: irregular waves, complex moves", "IV and higher: powerful rapids, precise handling"],
      ["Swim risk", "Low, easy to rescue yourself", "Moderate, scouting advised", "Moderate to high"],
      ["A participant should", "Paddle and steer in moving water", "Catch eddies and recover from a capsize", "Have a reliable roll (kayak) and rescue skills"],
    ],
    note: "Classes follow the International Scale of River Difficulty. Skills are proposals.",
    source: { label: "International Scale of River Difficulty", href: "https://en.wikipedia.org/wiki/International_scale_of_river_difficulty" },
  }],
  skiing: [{
    title: "Resort skiing and snowboarding",
    about: "The hardest run on the plan sets the level.",
    rows: [
      ["Run color", "Green", "Blue", "Black and double black"],
      ["Terrain", "Groomed, gentle", "Steeper, mostly groomed", "Steep, moguls, trees or ungroomed"],
      ["A participant should", "Ride the lift, turn and stop", "Link turns with control on any blue run", "Ski any marked run in changing snow"],
    ],
    note: "Run colors differ between resorts. Descriptions are proposals.",
  }, {
    title: "Backcountry skiing",
    about: "Avalanche terrain and training set the level. The day's avalanche forecast is checked separately.",
    rows: [
      ["Avalanche terrain", "Simple: mostly under 30 degrees, treed", "Challenging: some slopes over 35 degrees", "Complex: large steep areas, few safe options"],
      ["Avalanche training", "Awareness class", "Level 1 course", "Level 1 course or higher, with recent rescue practice"],
      ["Required gear", "Beacon, shovel, probe", "Beacon, shovel, probe", "Beacon, shovel, probe"],
      ["A participant should", "Ski ungroomed snow", "Climb on skins and ski variable snow", "Ski steep terrain and help plan the route"],
    ],
    note: "Terrain classes follow the Parks Canada avalanche terrain scale. Training, gear and skills are proposals.",
    source: { label: "Parks Canada avalanche terrain scale", href: "https://parks.canada.ca/pn-np/bc/glacier/visit/hiver-winter/ski/ates" },
  }],
};
