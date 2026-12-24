/**
 * Who gets the free spots: the waitlist in the order given (longest wait first), skipping anyone just moved onto it.
 * A plus-one only moves up when their host is going, or moves up ahead of them in the same pass.
 */
export function nextFromWaitlist<T extends { id: number; memberId?: number; hostId?: number | null }>(waiting: T[], free: number, skipId?: number, going: ReadonlySet<number> = new Set()): T[] {
  const here = new Set(going);
  const next: T[] = [];
  for (const r of waiting) {
    if (next.length >= free) break;
    if (r.id === skipId || (r.hostId && !here.has(r.hostId))) continue;
    next.push(r);
    if (r.memberId) here.add(r.memberId);
  }
  return next;
}

/**
 * Moves one person a place up or down. The line is ordered by sign-up time, so the times are handed out again in the new
 * order. Returns only the rows that change.
 */
export function moveInLine<T extends { id: number; signedUpAt: number }>(line: T[], id: number, direction: "up" | "down"): { id: number; signedUpAt: number }[] {
  const from = line.findIndex((r) => r.id === id);
  const to = from + (direction === "up" ? -1 : 1);
  if (from < 0 || to < 0 || to >= line.length) return [];
  const order = [...line];
  [order[from], order[to]] = [order[to], order[from]];
  // Two people can share a time, so push each one past the person before.
  let last = -Infinity;
  const times = line.map((r) => (last = Math.max(r.signedUpAt, last + 1)));
  return order.map((r, i) => ({ id: r.id, signedUpAt: times[i] })).filter((r) => line.find((o) => o.id === r.id)!.signedUpAt !== r.signedUpAt);
}
