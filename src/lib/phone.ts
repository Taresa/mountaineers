// Who may be given a member's number. The number never goes into a page: it is sent only when someone asks.
export const validPhone = (p: string) => p === "" || (/^[0-9+(). -]+$/.test(p) && p.replace(/\D/g, "").length >= 10);

/** On a profile: the owner always; other members unless it's hidden, the profile is private or the owner is a minor. */
export const phoneOnProfile = (viewerId: number | undefined, m: { id: number; phone: string; hidden: boolean; hiddenItems: string[]; category: string }) =>
  !!viewerId && !!m.phone && (viewerId === m.id || (!m.hidden && m.category !== "junior" && !m.hiddenItems.includes("phone")));

/** On an event: its poster's say-so, for members, until the event ends. */
export const phoneOnEvent = (viewerId: number | undefined, e: { showPhone: boolean; status: string; endsAt: number }, leader: { phone: string; category: string }, now: number) =>
  !!viewerId && e.showPhone && e.status === "approved" && e.endsAt > now && !!leader.phone && leader.category !== "junior";
