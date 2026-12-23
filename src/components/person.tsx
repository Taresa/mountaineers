import type { Member } from "@/db/schema";
import { ACTIVITIES, GROUPS } from "@/lib/activities";
import { Avatar } from "./avatar";

type Named = Pick<Member, "firstName" | "lastName" | "officerTitle" | "headsGroups" | "leads" | "interests"> & { id?: number; guestContact?: string | null };

/** Every role someone holds, most senior first. Badges come from the club's records, never from the profile form. */
export function rolesOf(m: Named) {
  const out: { emoji: string; label: string }[] = [];
  if (m.officerTitle) out.push({ emoji: "🎖️", label: m.officerTitle });
  if (m.headsGroups.length) out.push({ emoji: "🛡️", label: `Heads ${m.headsGroups.map((g) => GROUPS[g]).join(" and ")}` });
  if (m.leads.length) out.push({ emoji: "🧭", label: `Leads ${m.leads.map((a) => ACTIVITIES[a].label.toLowerCase()).join(", ")}` });
  return out;
}

const MAX_ICONS = 3;

export function Person({ member, interests = false, className = "" }: { member: Named; interests?: boolean; className?: string }) {
  const roles = rolesOf(member);
  const all = roles.map((r) => r.label).join("; ");
  const extra = member.interests.length - MAX_ICONS;
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-1.5 ${className}`}>
      {member.id !== undefined && !member.guestContact && <Avatar id={member.id} first={member.firstName} last={member.lastName} />}
      <span className="font-semibold">{member.firstName} {member.lastName}</span>
      {member.guestContact && <span className="text-sm text-muted">(guest)</span>}
      {roles[0] && (
        <span title={all}>
          <span aria-hidden>{roles[0].emoji}{roles.length > 1 && <span className="text-xs font-semibold text-muted"> +{roles.length - 1}</span>}</span>
          <span className="sr-only">({all})</span>
        </span>
      )}
      {interests && member.interests.length > 0 && (
        <span className="text-sm" title={`Enjoys ${member.interests.map((a) => ACTIVITIES[a].label.toLowerCase()).join(", ")}`}>
          <span aria-hidden>{member.interests.slice(0, MAX_ICONS).map((a) => ACTIVITIES[a].emoji).join(" ")}{extra > 0 && <span className="text-xs text-muted"> +{extra}</span>}</span>
          <span className="sr-only">Enjoys {member.interests.map((a) => ACTIVITIES[a].label.toLowerCase()).join(", ")}</span>
        </span>
      )}
    </span>
  );
}
