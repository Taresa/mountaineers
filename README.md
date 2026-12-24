# Mountaineers

A trips, sign-ups and membership app for an outdoor club, built as a portfolio demo. Members find events that suit them and sign up, trip leaders run their rosters, group leaders approve new events, and officers review membership applications.

> **A test version, not yet the club's official site.** The workflow is modeled on a volunteer-run outdoor club in Spokane. The design and wording are original, and the people, events and distances are invented. Don't plan a real trip from it.

There's no sign-in. A role switcher at the top of every page changes who you are: visitor, member, trip leader, group leader or officer.

**Live demo: [spokane-mountaineers.vercel.app](https://spokane-mountaineers.vercel.app/).** Anyone can use it, so earlier visitors may have changed the sample data.

## What to try

- **Filter events, open one, then go back.** The filters, sort and scroll position are still there, on a phone too. They live in the URL, so a filtered list can also be reloaded or shared.
- **Describe an outing in your own words,** like "easy snowshoe in January with spots left". It sets the ordinary filters, and lists any words it didn't use. It understands leaving things out, such as "no climbing" or "not too hard".
- **Switch to the calendar** for day, week and month views, colored by activity group.
- **Join a full event** as a member, then free up a spot as its leader. The next person on the waitlist moves up. Leaders can change the waitlist order.
- **Bring a guest.** After signing up, add one and copy their private link, where they sign their own waiver. No email is sent.
- **Check the packing list** on a hiking, climbing, backpacking or mountain event, where the club's 13 essentials can be included.
- **Post or duplicate an event** as a trip leader, then approve it or send it back as the group leader.
- **Chat and share pictures** on an event or school page. Visitors can chat on events open to the public, and see the pictures added by whoever posted the event.
- **Read the club's pages:** resources, leadership, member documents and five-year goals, where members can offer to help.
- **Bring in partner events** as an officer. They link to the other organization and take no sign-ups here.
- **Join an activity group** to post in its discussion, share files and search them by name.
- **Follow an activity or an event**, then approve an event or sign up and watch Notifications.
- **Ask the Help page** a question, like "how do I sign the waiver?"
- **Edit a school or club page** as an officer, then restore an earlier version.
- **Open your profile** to add a picture and see whether your membership is current, with its renewal date.
- **Apply for membership** as a visitor, then review the application as an officer. Rules for each membership type, fees and guardian signatures are checked in the browser and again on the server.

## How the AI is used

There are three AI features, listed with the planned ones in [docs/AI.md](docs/AI.md). In the plain-language search, the model turns a sentence into the same filters people can set by hand, and they appear as chips to check or remove. It never picks events, approves anyone or judges ability. Another answers Help questions from the help articles and links the ones it used. The third reads partner organizations' event pages for officers to review.

AI is off unless a key is set, and the header says which mode you're in. With it off, plain pattern matching reads the sentence. The same rules take over if the daily limit is reached or the model doesn't answer.

Difficulty ratings are advice too. If a trip is rated above your level you see a note, and so does the leader, but you can still sign up.

## Run it

Needs Node 22 or later.

```bash
npm install
npm run db:reset   # creates local.db and fills it with sample data
npm run dev
```

Open http://localhost:3000. `npm run db:reset` also puts the sample data back at any time.

To turn on the real AI, copy `.env.example` to `.env.local` and set `ANTHROPIC_API_KEY`. The default model, Claude Opus 5.6, needs an account with 30-day data retention.

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## How it's built

Next.js, React, TypeScript, Tailwind, and Drizzle over SQLite: a local file in development, Turso when deployed ([how to deploy](docs/DEPLOY.md)).

| Where | What |
|---|---|
| `src/lib/filters.ts` | The one filter model behind the desktop panel, phone sheet, list, calendar and AI search |
| `src/lib/viewer.ts` | Who is looking and what they may do. Real sign-in would replace this file. |
| `src/app/actions.ts` | Every change to the data, each with its own permission check |
| `src/lib/membership.ts` | Membership types, fees and validation |
| `src/lib/ai/` | The AI features |
| `src/lib/notify.ts`, `src/lib/content.ts` | Notifications, and edited pages |
| `src/app/community-actions.ts` | Chat, uploads, goal volunteers and partner events |
| `src/lib/import/` | Reading partner organizations' calendars |
| `src/content/` | Text for the resource, document, school and goal pages |

## Limits

- It's a prototype. Anyone can switch to any role, so nothing entered is private. Use made-up details.
- The membership form takes no payment, and its release text is sample wording, not a legal document. The renew link on Profile is different: it opens the club's real payment page.
- Messages, files, pictures, guests, notifications and page edits that people add are cleared after a day.
- What's planned but not built, such as dues, school applications and carpools, is in [docs/ROADMAP.md](docs/ROADMAP.md). How the app compares with the member site requirements is in [docs/REQUIREMENTS-GAP.md](docs/REQUIREMENTS-GAP.md).
