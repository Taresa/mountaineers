import type { GroupKey } from "@/lib/activities";

/** What each group does. */
export const GROUP_ABOUT: Record<GroupKey, string> = {
  hike: "Day hikes, weekend backpacks and snowshoe outings through the year.",
  climb: "Climbing trips and teaching, from a first top rope to alpine routes.",
  mtb: "Regular trail rides for building skill, at beginner and faster paces.",
  road: "Social rides on pavement and gravel, with nobody left behind.",
  paddle: "Calm-water trips on lakes and rivers, with the odd overnight.",
  ski: "Downhill, cross-country and backcountry days once the snow arrives.",
  conservation: "Work days and talks about looking after the places we visit.",
  chalet: "The club's cabin in the foothills: work parties, overnights and open weekends.",
  club: "Whole-club events: camping trips, speakers, seminars and news.",
};
