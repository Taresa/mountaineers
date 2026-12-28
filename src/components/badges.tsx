import Link from "next/link";
import type { ReactNode } from "react";
import { hiddenItems } from "@/lib/profiles";
import { ShowToggle } from "./show-toggle";
import { BADGES } from "@/content/badges";
import { SCHOOLS } from "@/content/schools";

type Kind = "backpack" | "mountain" | "rock" | "ice" | "scramble" | "rescue" | "firstaid" | "leader" | "ski" | "mtb";

/** Per school: the name stitched along the top (short enough to fit) and which picture it gets. */
const PATCHES: Record<string, [label: string, kind: Kind]> = {
  "backpack-school": ["Backpack", "backpack"],
  "mountain-school": ["Mountain", "mountain"],
  "rock-school": ["Rock", "rock"],
  "sport-lead-school": ["Sport Lead", "rock"],
  "multipitch-sport-school": ["Multipitch", "rock"],
  "trad-lead-school": ["Trad Lead", "rock"],
  "alpine-climbing-school": ["Alpine", "mountain"],
  "ice-climbing-seminar": ["Ice Climbing", "ice"],
  "aid-climbing-seminar": ["Aid Climbing", "rock"],
  "high-angle-rescue": ["High Angle", "rescue"],
  "scramble-school": ["Scramble", "scramble"],
  "wilderness-first-aid": ["First Aid", "firstaid"],
  "leadership-seminar": ["Leadership", "leader"],
  "backcountry-skiing-101": ["Ski 101", "ski"],
  "backcountry-ski-school": ["Backcountry Ski", "ski"],
  "mtb-fundamentals": ["MTB Basics", "mtb"],
  "mtb-intermediate": ["MTB Intermed.", "mtb"],
};

/** Each picture: rim colour, sky from top to bottom, and the drawing inside a circle of radius 32 at the centre. */
const ART: Record<Kind, { rim: string; sky: [string, string]; art: ReactNode }> = {
  backpack: { rim: "#14532d", sky: ["#fde68a", "#fb923c"], art: <>
    <path d="M10 70 Q30 56 50 68 T90 66 V90 H10 Z" fill="#16a34a" />
    <path d="M43 36 q7 -10 14 0" fill="none" stroke="#1e293b" strokeWidth="3" />
    <rect x="36" y="35" width="28" height="36" rx="10" fill="#0d9488" />
    <rect x="36" y="35" width="28" height="13" rx="6" fill="#115e59" />
    <rect x="41" y="54" width="18" height="13" rx="4" fill="#fbbf24" />
    <path d="M45 46 v8 M55 46 v8" stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" />
  </> },
  mountain: { rim: "#1e3a8a", sky: ["#38bdf8", "#e0f2fe"], art: <>
    <circle cx="68" cy="33" r="6" fill="#facc15" />
    <path d="M10 78 L34 44 L58 78 Z" fill="#6366f1" />
    <path d="M28 82 L54 30 L86 82 Z" fill="#312e81" />
    <path d="M46 46 L54 30 L63 45 L57 42 L53 48 L50 43 Z" fill="#fff" />
    <path d="M54 30 V21" stroke="#1e293b" strokeWidth="1.5" />
    <path d="M54 21 l10 3 -10 3 Z" fill="#ef4444" />
  </> },
  rock: { rim: "#7c2d12", sky: ["#7dd3fc", "#fef3c7"], art: <>
    <path d="M50 90 L46 66 L56 54 L50 40 L62 18 L90 18 V90 Z" fill="#ea580c" />
    <path d="M66 90 L62 68 L72 56 L66 38 L76 18 L90 18 V90 Z" fill="#c2410c" />
    <path d="M58 18 Q52 40 43 47 Q32 58 36 90" fill="none" stroke="#7c3aed" strokeWidth="1.8" />
    <circle cx="41" cy="39" r="4" fill="#1e293b" />
    <path d="M42 43 L45 52 L40 60 M45 52 L52 57 M42 45 L52 40 M43 46 L35 49" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
  </> },
  ice: { rim: "#155e75", sky: ["#0ea5e9", "#cffafe"], art: <>
    <path d="M18 18 H82 L76 40 L71 24 L65 48 L58 22 L50 36 L43 20 L36 44 L30 24 L24 38 Z" fill="#ecfeff" />
    <path d="M10 80 L30 62 L46 74 L64 58 L90 80 V90 H10 Z" fill="#a5f3fc" />
    <path d="M38 76 L58 44" stroke="#f97316" strokeWidth="5" strokeLinecap="round" />
    <path d="M45 40 Q60 36 72 52 L63 47 L53 48 Z" fill="#334155" />
  </> },
  scramble: { rim: "#713f12", sky: ["#f9a8d4", "#fed7aa"], art: <>
    <circle cx="35" cy="36" r="7" fill="#fff7ed" />
    <path d="M10 84 L22 62 L40 58 L48 72 L44 90 H10 Z" fill="#92400e" />
    <path d="M36 90 L42 60 L56 46 L74 52 L80 72 L74 90 Z" fill="#b45309" />
    <path d="M64 90 L68 66 L80 60 L90 70 V90 Z" fill="#78350f" />
    <path d="M42 60 L56 46 L62 62 Z M22 62 L40 58 L30 72 Z" fill="#f59e0b" />
  </> },
  rescue: { rim: "#831843", sky: ["#4338ca", "#c084fc"], art: <>
    <path d="M50 18 V36" stroke="#fde047" strokeWidth="4" strokeDasharray="4 2" />
    <path d="M50 34 C68 34 68 48 66 58 C64 72 56 76 48 74 C36 72 34 62 36 50 C37 40 41 34 50 34 Z" fill="none" stroke="#f8fafc" strokeWidth="6" />
    <path d="M36.5 46 L35.5 60" stroke="#fb7185" strokeWidth="6.5" />
    <path d="M50 58 C62 66 64 76 58 90" fill="none" stroke="#fde047" strokeWidth="4" strokeDasharray="4 2" />
  </> },
  firstaid: { rim: "#991b1b", sky: ["#f8fafc", "#fecaca"], art: <>
    <circle cx="50" cy="50" r="21" fill="#dc2626" />
    <path d="M44 37 H56 V44 H63 V56 H56 V63 H44 V56 H37 V44 H44 Z" fill="#fff" />
    <path d="M20 74 H36 L40 68 L45 80 L50 72 L54 74 H80" fill="none" stroke="#0f766e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </> },
  leader: { rim: "#4c1d95", sky: ["#8b5cf6", "#f0abfc"], art: <>
    <circle cx="50" cy="50" r="23" fill="#fff" />
    <circle cx="50" cy="50" r="18" fill="#1e1b4b" />
    <path d="M50 31 V35 M50 65 V69 M31 50 H35 M65 50 H69" stroke="#facc15" strokeWidth="2" />
    <path d="M62 38 L54 54 L46 46 Z" fill="#f43f5e" />
    <path d="M38 62 L46 46 L54 54 Z" fill="#e2e8f0" />
    <circle cx="50" cy="50" r="2.5" fill="#facc15" />
  </> },
  ski: { rim: "#0c4a6e", sky: ["#2563eb", "#bae6fd"], art: <>
    <path d="M10 56 L34 40 L52 58 L70 46 L90 60 V90 H10 Z" fill="#e0f2fe" />
    <path d="M10 66 Q45 62 90 84 V90 H10 Z" fill="#fff" />
    <path d="M32 74 L66 28 q3 -4 6 -3" fill="none" stroke="#f43f5e" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M68 74 L34 28 q-3 -4 -6 -3" fill="none" stroke="#facc15" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M22 34 h6 M25 31 v6 M74 40 h6 M77 37 v6" stroke="#fff" strokeWidth="1.5" />
  </> },
  mtb: { rim: "#365314", sky: ["#fef08a", "#4ade80"], art: <>
    <path d="M10 74 Q40 62 90 72 V90 H10 Z" fill="#a16207" />
    <g fill="none" stroke="#1e293b" strokeWidth="3.5">
      <circle cx="34" cy="60" r="11" />
      <circle cx="66" cy="60" r="11" />
    </g>
    <path d="M34 60 L45 44 L58 44 L50 60 Z M58 44 L66 60 M45 44 L50 60 M41 39 h9 M58 44 L56 37 h7" fill="none" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </> },
};

export async function Badges({ memberId, owner = false }: { memberId: number; owner?: boolean }) {
  const hidden = (await hiddenItems()).get(memberId) ?? new Set<string>();
  const earned = (BADGES[memberId] ?? []).flatMap(([slug, year]) => {
    const school = SCHOOLS.find((s) => s.slug === slug);
    return school ? [{ school, year, patch: PATCHES[slug] }] : [];
  }).filter((b) => owner || !hidden.has(`badge:${b.school.slug}`)).sort((a, b) => a.year - b.year);
  if (!earned.length) return null;
  return (
    <section className="mt-6">
      <h2 className="text-2xl font-bold">School badges</h2>
      <ul className="mt-3 flex flex-wrap gap-3">
        {earned.map(({ school, year, patch: [label, kind] }) => {
          const { rim, sky, art } = ART[kind];
          const id = school.slug;
          return (
            <li key={id} className="flex flex-col items-center gap-1">
              <Link href={`/schools/${id}`} title={`${school.name}, ${year}`} className="block rounded-full">
                {/* 96 CSS pixels is one inch. */}
                <svg viewBox="0 0 100 100" width="96" height="96" role="img" aria-label={`${school.name}, ${year}`} className="transition-transform hover:scale-110 motion-reduce:transform-none">
                  <defs>
                    <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0.15" stopColor={sky[0]} />
                      <stop offset="0.85" stopColor={sky[1]} />
                    </linearGradient>
                    <clipPath id={`in-${id}`}><circle cx="50" cy="50" r="32" /></clipPath>
                  </defs>
                  <circle cx="50" cy="50" r="49.5" fill={rim} />
                  <g clipPath={`url(#in-${id})`}>
                    <rect x="18" y="18" width="64" height="64" fill={`url(#sky-${id})`} />
                    {art}
                  </g>
                  <circle cx="50" cy="50" r="32.5" fill="none" stroke="#fff" strokeWidth="1.5" />
                  <path id={`top-${id}`} d="M 13 50 A 37 37 0 0 1 87 50" fill="none" />
                  <path id={`bottom-${id}`} d="M 7 50 A 43 43 0 0 0 93 50" fill="none" />
                  <g fill="#fff" fontSize="9" fontWeight="800" letterSpacing="0.3" textAnchor="middle" style={{ textTransform: "uppercase" }}>
                    <text><textPath href={`#top-${id}`} startOffset="50%">{label}</textPath></text>
                    <text><textPath href={`#bottom-${id}`} startOffset="50%">School {year}</textPath></text>
                  </g>
                </svg>
              </Link>
              {owner && <ShowToggle item={`badge:${id}`} hidden={hidden.has(`badge:${id}`)} what={`the ${school.name} badge`} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
