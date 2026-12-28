import { avatars } from "@/lib/avatars";
import { displayNames, photoShown, publicPeople } from "@/lib/profiles";
import { getViewer } from "@/lib/viewer";

const SIZES = { sm: "size-7 text-xs", md: "size-10 text-sm", lg: "size-20 text-2xl" };

/** A member's picture, or their initials. Visitors see them only for people they already see by name. */
export async function Avatar({ id, first, last, size = "sm", asOthers = false }: { id: number; first: string; last: string; size?: keyof typeof SIZES; asOthers?: boolean }) {
  const { member } = await getViewer();
  if (!member && !(await publicPeople()).has(id)) return null;
  // A hidden picture still shows to its owner, except where they are previewing what others see.
  const own = member?.id === id && !asOthers;
  const file = own || (await photoShown(id)) ? (await avatars()).get(id) : undefined;
  // Initials follow the display name, so they don't give the full one away.
  const words = ((await displayNames()).get(id) || `${first} ${last}`).split(" ");
  const shape = `${SIZES[size]} shrink-0 rounded-full`;
  return file ? (
    // Served from the database with its own access check, so the image optimizer can't fetch it.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/files/${file}`} alt="" className={`${shape} object-cover`} />
  ) : (
    <span aria-hidden className={`${shape} inline-flex items-center justify-center bg-brand-soft font-bold text-brand-strong`}>{words[0]?.[0]}{words.length > 1 && words[words.length - 1][0]}</span>
  );
}
