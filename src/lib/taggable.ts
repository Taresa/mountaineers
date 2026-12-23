import { listMembers } from "./queries";

/** Who can be tagged: members in the directory. Never hidden people or visitors who registered as guests. */
export const taggable = async () => (await listMembers()).filter((m) => !m.guestContact).map((m) => ({ id: m.id, name: `${m.firstName} ${m.lastName}` }));
