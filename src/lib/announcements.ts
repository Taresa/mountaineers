// What officers have announced: schools taking applications and the next election.
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { pacificParts } from "./pacific";

const read = async (kind: "applications" | "election") => (await db.select({ target: schema.follows.target }).from(schema.follows).where(eq(schema.follows.kind, kind))).map((r) => r.target);

export const openSchools = () => read("applications");

/** The announced election date, until it has passed. */
export async function nextElection(): Promise<string | null> {
  const today = pacificParts(Date.now()).date;
  return (await read("election")).find((d) => d >= today) ?? null;
}
