import { avatars } from "@/lib/avatars";
import { getViewer } from "@/lib/viewer";

const SIZES = { sm: "size-7 text-xs", lg: "size-20 text-2xl" };

/** A member's picture, or their initials. Only members see either. The name is always written beside it. */
export async function Avatar({ id, first, last, size = "sm" }: { id: number; first: string; last: string; size?: keyof typeof SIZES }) {
  if (!(await getViewer()).member) return null;
  const file = (await avatars()).get(id);
  const shape = `${SIZES[size]} shrink-0 rounded-full`;
  return file ? (
    // Served from the database to members only, so the image optimizer can't fetch it.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/files/${file}`} alt="" className={`${shape} object-cover`} />
  ) : (
    <span aria-hidden className={`${shape} inline-flex items-center justify-center bg-brand-soft font-bold text-brand-strong`}>{first[0]}{last[0]}</span>
  );
}
