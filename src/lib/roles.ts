// The ids match the first four people in db/seed.ts.
export const ROLES = {
  visitor: { label: "Visitor", emoji: "👋", memberId: null, hint: "Not a member yet" },
  member: { label: "Member", emoji: "🥾", memberId: 1, hint: "Robin Vale" },
  leader: { label: "Trip leader", emoji: "🧭", memberId: 2, hint: "Marisol Quint" },
  chair: { label: "Group leader", emoji: "🛡️", memberId: 3, hint: "Theo Lindqvist, Hiking" },
  officer: { label: "Officer", emoji: "🎖️", memberId: 4, hint: "June Okafor, Secretary" },
} as const;
export type Role = keyof typeof ROLES;
export const ROLE_KEYS = Object.keys(ROLES) as Role[];
export const isRole = (v: unknown): v is Role => typeof v === "string" && Object.hasOwn(ROLES, v);
