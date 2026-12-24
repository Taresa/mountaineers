# Mountaineers

A trips, sign-ups and membership app for an outdoor club, built as a portfolio demo. Members find events that suit them and sign up, trip leaders run their rosters, group leaders approve new events, and officers review membership applications.

> **Not affiliated with any club.** The workflow is modeled on a volunteer-run outdoor club in Spokane. The design and wording are original, and the people, events and distances are invented. Don't plan a real trip from it.

There's no sign-in. A role switcher at the top of every page changes who you are: visitor, member, trip leader, group leader or officer.

**Live demo: [mountaineers.vercel.app](https://mountaineers.vercel.app/).** Anyone can use it, so earlier visitors may have changed the sample data.

## What happened next

A local organization has picked this up. I'm now working on a separate project built to their requirements, planned to launch on January 30, 2027. This repository stays as the public demo.

## What to try

- **Filter events, open one, then go back.** The filters, sort and scroll position are still there, on a phone too. They live in the URL, so a filtered list can also be reloaded or shared.
- **Describe an outing in your own words,** like "easy snowshoe in January with spots left". It sets the ordinary filters, and lists any words it didn't use.
- **Join a full event** as a member, then free up a spot as its leader. The person who has waited longest moves up.
- **Post or duplicate an event** as a trip leader, then approve it or send it back as the group leader.
- **Chat and share pictures** on an event or school page. Visitors can chat on events open to the public, and see the pictures added by whoever posted the event.
- **Read the club's pages:** resources, leadership, member documents and five-year goals, where members can offer to help.
- **Bring in partner events** as an officer. They link to the other organization and take no sign-ups here.
- **Apply for membership** as a visitor, then review the application as an officer. Rules for each membership type, fees and guardian signatures are checked in the browser and again on the server.

## How the AI is used

There are two AI features, both listed with the planned ones in [docs/AI.md](docs/AI.md). In the plain-language search, the model turns a sentence into the same filters people can set by hand, and they appear as chips to check or remove. It never picks events, approves anyone or judges ability. The other reads partner organizations' event pages for officers to review.

AI is off unless a key is set, and the header says which mode you're in. With it off, plain pattern matching reads the sentence. The same rules take over if the daily limit is reached or the model doesn't answer.

Difficulty ratings are advice too. If a trip is rated above your level you see a note, and so does the leader, but you can still sign up.

## Phone and desktop alerts

Mountaineers uses [OneSignal](https://onesignal.com), and so does [Save the Noms](https://github.com/Taresa/save-the-noms). It sends an alert when a group leader asks for trip leaders, and when someone is added as a co-leader. Sending needs OneSignal keys (see [docs/DEPLOY.md](docs/DEPLOY.md)). Without them, those notices still show inside the app.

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
| `src/lib/ai/` | Both AI features, and the rules that stand in for search |
| `src/app/community-actions.ts` | Chat, uploads, goal volunteers and partner events |
| `src/lib/import/` | Reading partner organizations' calendars |
| `src/content/` | Text for the resource, document, school and goal pages |

## Limits

- It's a prototype. Anyone can switch to any role, so nothing entered is private. Use made-up details.
- The membership form takes no payment, and its release text is sample wording, not a legal document.
- Messages, files and pictures that people add are cleared after a day.
- What's planned but not built, such as dues, school applications and carpools, is in [docs/ROADMAP.md](docs/ROADMAP.md).
