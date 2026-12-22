/**
 * Resets the LIVE (Turso) demo database: recreates the tables and reloads the sample data.
 *
 *   npm run db:reset:live
 *
 * Reads DATABASE_URL and DATABASE_AUTH_TOKEN from .env.turso (git-ignored). Refuses to run unless the address is a real
 * libsql:// address, the database holds no other project's tables, and the person types RESET. It never prints the token.
 */
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { createClient } from "@libsql/client";
import { foreignTables } from "./foreign-tables";

const FILE = ".env.turso";

function stop(message: string): never {
  console.error(`\n${message}\n`);
  process.exit(1);
}

async function main() {
  if (!existsSync(FILE)) stop(`${FILE} not found. Create it in the project folder with DATABASE_URL and DATABASE_AUTH_TOKEN (see docs/DEPLOY.md).`);
  // Values already set in the terminal would win over the file, so clear them first.
  delete process.env.DATABASE_URL;
  delete process.env.DATABASE_AUTH_TOKEN;
  process.loadEnvFile(FILE);

  const url = process.env.DATABASE_URL ?? "";
  const authToken = process.env.DATABASE_AUTH_TOKEN ?? "";
  if (!url.startsWith("libsql://")) stop(`DATABASE_URL in ${FILE} must start with libsql:// (the Turso address, not the local file).`);
  if (!authToken) stop(`DATABASE_AUTH_TOKEN in ${FILE} is empty.`);
  if (!process.stdin.isTTY) stop("This command asks for confirmation, so it has to be run in an interactive terminal.");

  const host = new URL(url.replace("libsql://", "https://")).host;
  const others = await foreignTables(createClient({ url, authToken }));
  if (others.length) stop(`Stopped. ${host} has tables from another project (${others.join(", ")}). Check DATABASE_URL in ${FILE}. Nothing was changed.`);

  console.log(`\nThis will ERASE and reload all data in the live database:\n  ${host}\n`);
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question("Type RESET to continue (anything else cancels): ")).trim();
  rl.close();
  if (answer !== "RESET") stop("Cancelled. Nothing was changed.");

  // Child processes inherit the Turso settings loaded above, so they act on the live database.
  execSync("npx tsx src/db/drop.ts", { stdio: "inherit" });
  execSync("npx drizzle-kit push --force", { stdio: "inherit" });
  execSync("npx tsx src/db/seed.ts", { stdio: "inherit" });
  console.log(`\nDone. ${host} now has fresh sample data.`);
}

main().catch((e) => stop(`Failed: ${e instanceof Error ? e.message.replaceAll(process.env.DATABASE_AUTH_TOKEN || "\u0000", "[token hidden]") : "unknown error"}`));
