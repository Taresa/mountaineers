import Link from "next/link";
import type { Member } from "@/db/schema";
import { fullName, nameOf } from "@/lib/names";
import { hiddenItems, privatePeople } from "@/lib/profiles";
import { getViewer } from "@/lib/viewer";
import { ACTIVITIES, GROUPS } from "@/lib/activities";
import { Avatar } from "./avatar";

type Named = Pick<Member, "firstName" | "lastName" | "officerTitle" | "headsGroups" | "leads" | "interests"> & { id?: number; guestContact?: string | null; displayName?: string };

/** Every role someone holds, most senior first. Badges come from the club's records, never from the profile form. */
export function rolesOf(m: Named) {
  const out: { emoji: string; label: string }[] = [];
  if (m.officerTitle) out.push({ emoji: "🎖️", label: m.officerTitle });
  if (m.headsGroups.length) out.push({ emoji: "🛡️", label: `Heads ${m.headsGroups.map((g) => GROUPS[g]).join(" and ")}` });
  if (m.leads.length) out.push({ emoji: "🧭", label: `Leads ${m.leads.map((a) => ACTIVITIES[a].label.toLowerCase()).join(", ")}` });
  return out;
}

const MAX_ICONS = 3;

/** With `record`, the full name follows the display name, for trip rosters and applications. */
export async function Person({ member, interests = false, record = false, className = "" }: { member: Named; interests?: boolean; record?: boolean; className?: string }) {
  const roles = rolesOf(member);
  const all = roles.map((r) => r.label).join("; ");
  const linked = member.id !== undefined && !member.guestContact;
  const withheld = member.id !== undefined && ((await hiddenItems()).get(member.id)?.has("interests") || ((await privatePeople()).has(member.id) && (await getViewer()).member?.id !== member.id));
  const enjoys = withheld ? [] : member.interests;
  const extra = enjoys.length - MAX_ICONS;
  const name = <span className="font-semibold">{nameOf(member)}{record && nameOf(member) !== fullName(member) && <span className="font-normal text-muted"> ({fullName(member)})</span>}</span>;
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-1.5 ${className}`}>
      {linked ? (
        <Link href={`/members/${member.id}`} className="relative z-10 inline-flex items-center gap-x-1.5 hover:underline">
          <Avatar id={member.id!} first={member.firstName} last={member.lastName} />{name}
        </Link>
      ) : name}
      {member.guestContact && <span className="text-sm text-muted">(guest)</span>}
      {roles[0] && (
        <span title={all}>
          <span aria-hidden>{roles[0].emoji}{roles.length > 1 && <span className="text-xs font-semibold text-muted"> +{roles.length - 1}</span>}</span>
          <span className="sr-only">({all})</span>
        </span>
      )}
      {interests && enjoys.length > 0 && (
        <span className="text-sm" title={`Enjoys ${enjoys.map((a) => ACTIVITIES[a].label.toLowerCase()).join(", ")}`}>
          <span aria-hidden>{enjoys.slice(0, MAX_ICONS).map((a) => ACTIVITIES[a].emoji).join(" ")}{extra > 0 && <span className="text-xs text-muted"> +{extra}</span>}</span>
          <span className="sr-only">Enjoys {enjoys.map((a) => ACTIVITIES[a].label.toLowerCase()).join(", ")}</span>
        </span>
      )}
    </span>
  );
}
