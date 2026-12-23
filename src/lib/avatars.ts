// Profile pictures are kept with the other uploads, in a space of their own for each member. So, like them, they clear after a day.
import { cache } from "react";
import { gt, like, and } from "drizzle-orm";
import { db, schema } from "@/db";

export const AVATAR_SPACE = "avatar:";
export const MAX_AVATAR = 300 * 1024;

/** Member id to the upload that holds their picture. */
export const avatars = cache(async () => {
  const { uploads } = schema;
  const rows = await db.select({ id: uploads.id, memberId: uploads.memberId }).from(uploads)
    .where(and(like(uploads.space, `${AVATAR_SPACE}%`), gt(uploads.createdAt, Date.now() - 86_400_000)));
  return new Map(rows.map((r) => [r.memberId, r.id]));
});
