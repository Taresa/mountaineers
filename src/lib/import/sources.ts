// The linked organizations whose events can be listed here. "feed" is a calendar they publish for programs to read;
// "page" needs the AI to read it. Left out on purpose: sites that refuse automated requests (The Mountaineers in
// Seattle, Trust for Public Land, Land Trust Alliance, Utah Avalanche Center) and links that aren't event organizers.
export type Source = { key: string; name: string; home: string; events: string; kind: "feed" | "page" };
const s = (key: string, name: string, home: string, path: string, kind: "feed" | "page"): Source => ({ key, name, home, events: new URL(path, home).href, kind });
const FEED = "/wp-json/tribe/events/v1/events?per_page=20";

export const SOURCES: Source[] = [
  s("ipac", "Idaho Panhandle Avalanche Center", "https://www.idahopanhandleavalanche.org", FEED, "feed"),
  s("cnw", "Conservation Northwest", "https://conservationnw.org", FEED, "feed"),
  s("missoula", "West Central Montana Avalanche Center", "https://missoulaavalanche.org", FEED, "feed"),
  s("aac", "American Alpine Club", "https://americanalpineclub.org", FEED, "feed"),
  s("wawild", "Washington Wild", "https://wawild.org", FEED, "feed"),
  s("sckc", "Spokane Canoe and Kayak Club", "https://www.sckc.club", "/events", "page"),
  s("rowing", "Spokane River Rowing Association", "https://www.spokanerowing.org", "/calendar", "page"),
  s("dishman", "Dishman Hills Conservancy", "https://dishmanhills.org", "/events/", "page"),
  s("inlc", "Inland Northwest Land Conservancy", "https://inlandnwland.org", "/events/", "page"),
  s("lands", "The Lands Council", "https://landscouncil.org", "/events/", "page"),
  s("wta", "Washington Trails Association", "https://www.wta.org", "/news/events", "page"),
  s("kmc", "Kootenay Mountaineering Club", "https://kootenaymountaineeringclub.ca", "/events/", "page"),
  s("mazamas", "Mazamas", "https://mazamas.org", "/events/", "page"),
  s("aldha", "American Long Distance Hiking Association West", "https://www.aldhawest.org", "/events", "page"),
  s("nwac", "Northwest Avalanche Center", "https://nwac.us", "/events/", "page"),
];
