/** Each person once, never the one who did it, and only members: guests have nowhere to read it. */
export function recipients(ids: (number | null | undefined)[], actorId: number | null | undefined, guests: ReadonlySet<number> = new Set()): number[] {
  return [...new Set(ids)].filter((id): id is number => typeof id === "number" && id !== actorId && !guests.has(id));
}
