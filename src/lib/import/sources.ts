// The linked organizations whose events can be listed here, limited to the Spokane area. "feed" is a calendar they
// publish for programs to read; "page" needs the AI to read it. "wide" organizations also work farther away, so only
// their listings that name a nearby place are kept. Left out on purpose: sites that refuse automated requests (The
// Mountaineers in Seattle, Trust for Public Land, Land Trust Alliance, Utah Avalanche Center), links that aren't event
// organizers, and organizations outside the area.
export type Source = { key: string; name: string; home: string; events: string; kind: "feed" | "page"; wide?: boolean };
const s = (key: string, name: string, home: string, path: string, kind: "feed" | "page", wide?: boolean): Source => ({ key, name, home, events: new URL(path, home).href, kind, wide });
const FEED = "/wp-json/tribe/events/v1/events?per_page=20";

export const SOURCES: Source[] = [
  s("ipac", "Idaho Panhandle Avalanche Center", "https://www.idahopanhandleavalanche.org", FEED, "feed"),
  s("cnw", "Conservation Northwest", "https://conservationnw.org", FEED, "feed", true),
  s("wawild", "Washington Wild", "https://wawild.org", FEED, "feed", true),
  s("sckc", "Spokane Canoe and Kayak Club", "https://www.sckc.club", "/events", "page"),
  s("rowing", "Spokane River Rowing Association", "https://www.spokanerowing.org", "/calendar", "page"),
  s("dishman", "Dishman Hills Conservancy", "https://dishmanhills.org", "/events/", "page"),
  s("inlc", "Inland Northwest Land Conservancy", "https://inlandnwland.org", "/events/", "page"),
  s("lands", "The Lands Council", "https://landscouncil.org", "/events/", "page"),
  s("wta", "Washington Trails Association", "https://www.wta.org", "/news/events", "page", true),
];
