# Putting the demo online (Turso and Vercel)

Vercel runs the app. Its file system is read-only, so the database lives on Turso instead of in `local.db`. This app has its own repository (`Taresa/mountaineers`), database and Vercel project, separate from your other apps, so none of them can affect each other.

It is already set up. Steps 1 to 3 are only for setting it up again; for a schema or sample data change, see **Good to know**.

Signing in, and creating or pasting tokens, is for the account owner to do. Don't paste a token into chat, a commit or any file except `.env.turso`.

## 1. Create the database (Turso)

1. Sign in at https://app.turso.tech and create a new, empty database named `mountaineers`. Don't copy another app's database (step 2 fills this one), and leave the others alone.
2. Pick a US East (Virginia) location if it's offered. New Vercel projects run there by default, so pages load faster.
3. Open the new database. Copy its URL, which starts with `libsql://`.
4. Create a token for this database with read and write access, and copy it.

## 2. Load the sample data (your computer)

1. In the project folder, create a file named `.env.turso` with these two lines. Git ignores it.

   ```
   DATABASE_URL=libsql://your-new-database-address
   DATABASE_AUTH_TOKEN=your-new-token
   ```

   Save the file (Ctrl+S) before going on.

2. Run `npm install`, then `npm run db:reset:live` in a terminal you can type in. It creates the tables and loads the sample data. It shows which database it will erase. Check that it's the new one, then type `RESET`.
3. Expect a line starting "Seeded 16 members".

The data comes from the files in your folder, not from GitHub. Load from the same version that is deployed, with no unfinished changes.

The command stops if it finds another project's tables, so it won't wipe an unrelated app by mistake. It **can't** tell apart a database from another copy of this app, because the tables look alike, so check the address. Don't put these values in `.env.local`, or `npm run dev` will use the live database.

## 3. Create the project (Vercel)

Vercel publishes the `main` branch, so the app has to be merged there first.

1. At https://vercel.com, choose **Add New**, then **Project**, and import `Taresa/mountaineers`. If it isn't listed, use the link there to adjust the GitHub app's permissions and give it access to this repository.
2. Vercel should detect Next.js. Leave the build settings alone. The project name becomes the web address.
3. Add these environment variables before deploying:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | the new database's URL |
   | `DATABASE_AUTH_TOKEN` | the new database's token |
   | `AI_MODE` | `sample` |

4. Choose **Deploy**.

Leave `ANTHROPIC_API_KEY` out. The header then says AI features are disabled and links to GitHub.

## 4. Check it

- `/events` lists events, and filters survive opening one and coming back.
- Switching to Leader in the role menu shows the leader's tools.
- As Member, signing up for an event still shows after a reload. That proves the database can be written to.

If a page fails, open the deployment's **Logs** in Vercel. The usual cause is a mistyped URL or token. After changing a variable, redeploy for it to take effect.

## Phone and desktop alerts (optional)

The app sends each notification as an alert through OneSignal as well, including school applications opening, new events that match a profile and election announcements. Members switch kinds off or on under Notifications. Without the keys below, everything still shows inside the app. People using the demo don't need an account: they choose **Turn on alerts** and allow notifications in the browser.

You need a OneSignal account for the app itself.

1. At https://onesignal.com, create an app and set up its **Web** platform with the **Custom Code** option. The Site URL must match the live address exactly.
2. Copy the App ID and a REST API key.
3. In Vercel, add `ONESIGNAL_APP_ID` and `ONESIGNAL_API_KEY`, then redeploy. Don't commit either one.

Each demo role is one shared person, so an alert for Marisol Quint reaches every browser that turned alerts on as Trip leader. Anyone on the public demo can trigger one. The wording is fixed, and `PUSH_DAILY_LIMIT` (default 50) caps them.

On an iPhone, the site has to be added to the Home Screen before alerts work.

## Keeping the database awake

Turso's free plan [archives a database after 10 days of inactivity](https://docs.turso.tech/cli/group/unarchive.md), and bringing it back is a manual step. So `vercel.json` defines a [Vercel cron job](https://vercel.com/docs/cron-jobs) (a scheduled task) that calls `/api/keepalive` once a day, at some point between 13:00 and 14:00 UTC. That route reads one row from the events table and returns no data.

- **Check the job:** in Vercel, go to **Observability**, **Schedules**, then the **Cron Jobs** tab. `/api/keepalive` should show as Active. Cron jobs run only on the production deployment, and Vercel doesn't retry a failed run.
- **Test it:** on that row, select **⋯**, then **Run**. Open **Logs** in the sidebar, switch from **Runtime Logs** to **Request Logs**, and look for `/api/keepalive` with status 200. The row's **View Logs** opens Runtime Logs, which looks empty because the route prints nothing.
- **Logs don't last:** the Hobby (free) plan [keeps them for 1 hour](https://vercel.com/docs/logs/runtime), so a scheduled run is usually gone by the time you look. Opening `/api/keepalive` in a browser shows whether the database can be read now, but not whether the schedule ran.
- **If the database is already archived** (pages that load data show errors): with Turso's command-line tool, run `turso group list`, then `turso group unarchive <group-name>`. On Windows the tool [needs WSL](https://docs.turso.tech/cli/installation) (a Linux environment inside Windows).
- **Not guaranteed:** Turso doesn't say what counts as activity. Load the demo before you share the link.

## Good to know

- When `src/db/schema.ts` or the sample data changes, run `npm run db:reset:live` **right before** pushing to `main`, and push straight away. The new code needs the new tables and columns, and the old code can crash on the new data. If the change only adds columns or tables, adding just those to the live database keeps what people entered.
- Anyone with the link can switch roles and change the data. Run `npm run db:reset:live` to put it back.
- After this, every push to `main` redeploys the site.
- The database is in US West. If pages feel slow, set the Vercel function region to match.
- The repository is public and stays public (decided December 27). `docs/` summarizes members-only club documents; see the content rules in `HANDOFF.md`.
