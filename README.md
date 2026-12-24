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

## Choosing the model with evidence

I started on Claude Opus 5.6, then tested whether a much cheaper model, Claude Haiku 5.5, could do the same jobs. The live demo is now set to Haiku.

**How it was evaluated**

Claude Code wrote the test cases, answer key and grader, and reviewed the failures. I directed the work and made the model decision.

1. Both models ran through the app's own code, on the same inputs: 8 searches, 6 help questions (help answers are in the follow-on project) and 9 partner web pages.
2. Failures were read before blaming the model. "Shortened" event titles turned out to be faithful: the page listed the host on a separate line, and Opus had been adding it unasked. The fix was to ask for that.
3. Haiku then ran five times on every input against an answer key, because one good run can be luck. The key was written before those five runs, but after earlier outputs had been seen.

| Feature | Haiku over five runs | What the misses showed |
|---|---|---|
| Search | 37 of 40 passed | One dropped "Saturday". Two were debatable readings of "scared of heights". |
| Help answers | 26 of 30, then 30 of 30 | It padded one answer with advice nobody asked for. One added instruction fixed it. |
| Partner import | 114 of 115 dates and times matched | One festival took its VIP night as the start date. |

One full pass cost about 1 cent on Haiku and 37 cents on Opus.

**Product decisions**

- **Match the model to the cost of being wrong.** A bad search shows as filter chips anyone can remove. A bad import waits for an officer to review it. Both make a cheaper model a reasonable bet.
- **Don't invent facts.** An event with no listed time says "Time not listed" and sends people to the organizer, instead of showing a made-up 9:00 AM.
- **Don't hide what you don't know.** Unrated events stay in difficulty searches, labeled "Unrated", so a trail work party doesn't vanish from "nothing too hard".
- **Respect a "no".** Sites that ask AI readers to stay out aren't read by AI.
- **Fail soft.** With no key, a daily limit reached or no answer from the model, plain rules take over and the screen says so.

**What this doesn't prove.** The test set is small. The import answer key came from Opus's output, and only one of its five sites with events was checked against the partner's page. Before a real launch I'd grow the set from real member questions and check every date at its source.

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

To turn on the real AI, copy `.env.example` to `.env.local` and set `ANTHROPIC_API_KEY`. The default model in the code, Claude Opus 5.6, needs an account with 30-day data retention. Set `SEARCH_MODEL` and `IMPORT_MODEL` to use another, as the live demo does with `claude-haiku-5-5`.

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
