// Invented school records for the sample members, keyed by member id (see db/seed.ts): [school slug, year finished].
// Kept here, not in the database, because nothing in the app records a graduation yet.
export const BADGES: Record<number, [slug: string, year: number][]> = {
  1: [["backpack-school", 2026], ["backcountry-skiing-101", 2026]],
  2: [["backpack-school", 2025], ["leadership-seminar", 2025], ["wilderness-first-aid", 2026], ["mountain-school", 2026]],
  3: [["scramble-school", 2025], ["mountain-school", 2025], ["wilderness-first-aid", 2026]],
  4: [["rock-school", 2025], ["leadership-seminar", 2026]],
  5: [["rock-school", 2024], ["sport-lead-school", 2025], ["trad-lead-school", 2025], ["high-angle-rescue", 2026]],
  6: [["mtb-fundamentals", 2024], ["mtb-intermediate", 2025]],
  7: [["wilderness-first-aid", 2025]],
  8: [["backcountry-ski-school", 2024], ["wilderness-first-aid", 2025]],
  9: [["backpack-school", 2023], ["leadership-seminar", 2024]],
  10: [["backpack-school", 2024]],
  11: [["backcountry-skiing-101", 2025]],
  12: [["wilderness-first-aid", 2023]],
  13: [["rock-school", 2023], ["mtb-fundamentals", 2024]],
  14: [["mountain-school", 2023], ["scramble-school", 2024], ["ice-climbing-seminar", 2025]],
  16: [["backcountry-ski-school", 2022]],
};
