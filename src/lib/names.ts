// Which name to show. The display name is what a member asked to be called; the full name is what's on record.
type Named = { firstName: string; lastName: string; displayName?: string | null };

export const fullName = (m: Named) => `${m.firstName} ${m.lastName}`;
export const nameOf = (m: Named) => m.displayName?.trim() || fullName(m);
