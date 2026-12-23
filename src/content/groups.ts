import type { GroupKey } from "@/lib/activities";

/** What each group does, rewritten from the club's public Activity Groups page. */
export const GROUP_ABOUT: Record<GroupKey, string> = {
  hike: "Trips all year: day hikes, weekends, multi-day and long-mileage backpacks, and snowshoe outings, including winter overnights.",
  climb: "Trips and instruction for newcomers through experienced climbers: top rope, sport, trad, ice, mountaineering, alpine and big wall.",
  mtb: "Weekly rides that build skill, from cautious beginners to fast technical riders, leading up to longer rides and weekend trips.",
  road: "Gravel and paved rides on gravel, road, mountain or hybrid bikes. Everyone is welcome, and no rider is left behind.",
  paddle: "Flat-water trips on local and regional lakes and rivers, with some weekend overnights.",
  ski: "Chances to sharpen skills all season: downhill, cross-country, backcountry and ski mountaineering.",
  conservation: "Programs and events that build public awareness of the outdoors and encourage people to protect it.",
  chalet: "Our historic chalet, built in the 1950s at the base of Mount Spokane. See what's happening there through the year.",
  club: "Events for the whole club: camping trips, guest speakers, seminars and announcements.",
};
