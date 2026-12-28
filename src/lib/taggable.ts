import { fullName, nameOf } from "./names";
import { listMembers } from "./queries";

/**
 * Who can be tagged: members in the directory. Never hidden people or visitors who registered as guests.
 * Someone with a display name is also matched by full name, so older tags still work; `alias` keeps that one out of suggestions.
 */
export const taggable = async () => (await listMembers()).filter((m) => !m.guestContact).flatMap((m) => [
  { id: m.id, name: nameOf(m), alias: false },
  ...(nameOf(m) === fullName(m) ? [] : [{ id: m.id, name: fullName(m), alias: true }]),
]);
