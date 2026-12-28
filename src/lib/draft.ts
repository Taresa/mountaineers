import type { EventDraft } from "@/components/event-form";
import type { ClubEvent } from "@/db/schema";
import { pacificParts } from "./pacific";

export function draftOf(e: ClubEvent): EventDraft {
  const [s, t] = [pacificParts(e.startsAt), pacificParts(e.endsAt)];
  return {
    title: e.title, activity: e.activity, kind: e.kind, level: e.level ? String(e.level) : "", startDate: s.date, startTime: s.time, endDate: t.date === s.date ? "" : t.date, endTime: t.time,
    area: e.area, location: e.location, miles: e.miles === null ? "" : String(e.miles / 10), gainFt: e.gainFt === null ? "" : String(e.gainFt), capacity: String(e.capacity), mode: e.mode,
    isPublic: e.isPublic, openSignup: e.openSignup, description: e.description, parking: e.parking, permit: e.permit, essentials: e.essentials, gear: e.gear.join("\n"), showPhone: e.showPhone, phoneSignupsOnly: e.phoneSignupsOnly,
  };
}
