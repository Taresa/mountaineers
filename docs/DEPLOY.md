# Putting the demo online (Turso and Vercel)

Vercel runs the app. Its file system is read-only, so the database lives on Turso instead of in `local.db`. This is the same arrangement as Save the Noms, with a separate database and a separate Vercel project, so the two apps can't affect each other.

Signing in, and creating or pasting tokens, is for the account owner to do. Don't paste a token into chat, a commit or any file except `.env.turso`.

## 1. Create the database (Turso)

1. Sign in at https://app.turso.tech and create a new database named `mountaineers`. Leave the Save the Noms database alone.
2. Pick a US East (Virginia) location if it's offered. New Vercel projects run there by default, so pages load faster.
3. Open the new database. Copy its URL, which starts with `libsql://`.
4. Create a token for this database with read and write access, and copy it.

## 2. Load the sample data (your computer)

1. In the project folder, create a file named `.env.turso` with these two lines. Git ignores it.

   ```
   DATABASE_URL=libsql://your-new-database-address
   DATABASE_AUTH_TOKEN=your-new-token
   ```

2. Run `npm run db:reset:live`. It shows which database it will erase. Check that it's the new one, then type `RESET`.
3. Expect a line starting "Seeded 16 members".

The command stops if it finds another project's tables, so it won't wipe Save the Noms by mistake. Don't put these values in `.env.local`, or `npm run dev` will use the live database.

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

The app sends alerts through OneSignal when a group leader asks for trip leaders, and when someone is added as a co-leader. Without the keys below, those still show inside the app. People using the demo don't need an account: they choose **Turn on alerts** and allow notifications in the browser.

You need a OneSignal account for the app itself.

1. At https://onesignal.com, create an app and set up its **Web** platform with the **Custom Code** option. The Site URL must match the live address exactly.
2. Copy the App ID and a REST API key.
3. In Vercel, add `ONESIGNAL_APP_ID` and `ONESIGNAL_API_KEY`, then redeploy. Don't commit either one.

Each demo role is one shared person, so an alert for Marisol Quint reaches every browser that turned alerts on as Trip leader. Anyone on the public demo can trigger one. The wording is fixed, and `PUSH_DAILY_LIMIT` (default 50) caps them.

On an iPhone, the site has to be added to the Home Screen before alerts work.

## Good to know

- When `src/db/schema.ts` changes, run `npm run db:reset:live` **before** pushing to `main`, or the new code will look for columns the live database doesn't have.
- Anyone with the link can switch roles and change the data. Run `npm run db:reset:live` to put it back.
- After this, every push to `main` redeploys the site.
- The site can be public while the repository stays private. `docs/` summarizes members-only club documents, so read the note in `HANDOFF.md` before making the repository public.
