import Link from "next/link";
import { BADGES } from "@/content/badges";
import { SCHOOLS } from "@/content/schools";

/** Per patch: the name stitched along the top (short enough to fit), the edge colour and the sky colour. */
const PATCHES: Record<string, [label: string, edge: string, sky: string]> = {
  "backpack-school": ["Backpack", "#9fd8a8", "#e6f7e4"],
  "mountain-school": ["Mountain", "#a9c4f5", "#e8efff"],
  "rock-school": ["Rock", "#ffbfa3", "#fff0e6"],
  "sport-lead-school": ["Sport Lead", "#ffbfa3", "#fff0e6"],
  "multipitch-sport-school": ["Multipitch", "#ffbfa3", "#fff0e6"],
  "trad-lead-school": ["Trad Lead", "#f7b29a", "#ffece4"],
  "alpine-climbing-school": ["Alpine", "#a9c4f5", "#e8efff"],
  "ice-climbing-seminar": ["Ice Climbing", "#9fdcea", "#e4f8fc"],
  "aid-climbing-seminar": ["Aid Climbing", "#f7b29a", "#ffece4"],
  "high-angle-rescue": ["High Angle", "#f7a8bc", "#ffeaf0"],
  "scramble-school": ["Scramble", "#e3cc9a", "#faf3df"],
  "wilderness-first-aid": ["First Aid", "#ff9fa8", "#ffecee"],
  "leadership-seminar": ["Leadership", "#cdb4f2", "#f3ecff"],
  "backcountry-skiing-101": ["Ski 101", "#9fdcea", "#e4f8fc"],
  "backcountry-ski-school": ["Backcountry Ski", "#a5cfee", "#e9f5ff"],
  "mtb-fundamentals": ["MTB Basics", "#f8d77a", "#fff6d8"],
  "mtb-intermediate": ["MTB Intermed.", "#f8d77a", "#fff6d8"],
};

const INK = "#3d3350";
/** Sixteen bumps round the rim. */
const SCALLOPS = Array.from({ length: 16 }, (_, i) => [+(50 + 43 * Math.cos((i * Math.PI) / 8)).toFixed(2), +(50 + 43 * Math.sin((i * Math.PI) / 8)).toFixed(2)]);

export function Badges({ memberId }: { memberId: number }) {
  const earned = (BADGES[memberId] ?? []).flatMap(([slug, year]) => {
    const school = SCHOOLS.find((s) => s.slug === slug);
    return school ? [{ school, year, patch: PATCHES[slug] }] : [];
  }).sort((a, b) => a.year - b.year);
  if (!earned.length) return null;
  return (
    <section className="mt-6">
      <h2 className="text-2xl font-bold">School badges</h2>
      <ul className="mt-3 flex flex-wrap gap-3">
        {earned.map(({ school, year, patch: [label, edge, sky] }) => (
          <li key={school.slug}>
            <Link href={`/schools/${school.slug}`} title={`${school.name}, ${year}`} className="block rounded-full">
              {/* 96 CSS pixels is one inch. */}
              <svg viewBox="0 0 100 100" width="96" height="96" role="img" aria-label={`${school.name}, ${year}`} className="transition-transform hover:-rotate-6 hover:scale-110 motion-reduce:transform-none">
                {SCALLOPS.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="6.5" fill={edge} />)}
                <circle cx="50" cy="50" r="45" fill={edge} />
                <circle cx="50" cy="50" r="41.5" fill={sky} />
                <circle cx="50" cy="50" r="43.2" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="2.5 3" />
                {/* A sleepy-happy mountain with a snow cap and rosy cheeks. */}
                <path d="M24 68 L44 38 Q50 30 56 38 L76 68 Q50 76 24 68 Z" fill={edge} />
                <path d="M41 43 L44 38 Q50 30 56 38 L59 43 L54.5 41 L50 45 L45.5 41 Z" fill="#fff" />
                <path d="M41.5 53 q2.5 -3 5 0 M53.5 53 q2.5 -3 5 0 M46.5 56.5 q3.5 4 7 0" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
                <circle cx="39" cy="57" r="2.8" fill="#ff8fab" />
                <circle cx="61" cy="57" r="2.8" fill="#ff8fab" />
                <text x="27" y="44" fontSize="15" textAnchor="middle">{school.emoji}</text>
                <path d="M74 34 l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6 Z" fill="#ffd166" />
                <rect x="33" y="63" width="34" height="13" rx="6.5" fill="#fff" stroke={INK} strokeWidth="1" />
                <text x="50" y="73" fill={INK} fontSize="10" fontWeight="800" textAnchor="middle">{year}</text>
                <path id={`top-${school.slug}`} d="M 17 50 A 33 33 0 0 1 83 50" fill="none" />
                <path id={`bottom-${school.slug}`} d="M 11 50 A 39 39 0 0 0 89 50" fill="none" />
                <g fill={INK} fontSize="9" fontWeight="800" textAnchor="middle" style={{ textTransform: "uppercase" }}>
                  <text><textPath href={`#top-${school.slug}`} startOffset="50%">{label}</textPath></text>
                  <text><textPath href={`#bottom-${school.slug}`} startOffset="50%">School</textPath></text>
                </g>
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
