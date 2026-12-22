// Who may do what in one event's space. Plain rules, no database.

export type SpaceRules = { chat: boolean; upload: boolean; /** False: only the pictures added by whoever posted the event. */ allFiles: boolean };
type SpaceEvent = { status: string; isPublic: boolean; openSignup: boolean; externalUrl: string | null; leaderId: number };

/** Null when this person has no business in the space. memberId is undefined for visitors. */
export function eventSpaceRules(e: SpaceEvent, memberId: number | undefined, manage: boolean): SpaceRules | null {
  if (e.externalUrl || e.status === "cancelled") return null;
  if (memberId === undefined) return e.status === "approved" && e.isPublic ? { chat: e.openSignup, upload: false, allFiles: false } : null;
  if (e.status === "approved") return { chat: true, upload: true, allFiles: true };
  // Not published yet: whoever posted it can get pictures ready, and those who run it can look.
  return manage ? { chat: false, upload: memberId === e.leaderId, allFiles: true } : null;
}
