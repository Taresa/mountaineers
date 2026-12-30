# Mountaineers

A trips, sign-ups and membership app for an outdoor club, built as a portfolio demo. Members find events that suit them and sign up, trip leaders run their rosters, group leaders approve new events, and officers review membership applications.

> **A demo for an invented club.** The people, events and distances are made up. Don't plan a real trip from it.

This repository is a demo prototype and stays that way. It isn't any club's live site and doesn't connect to any club's systems.

There's no sign-in. A role switcher at the top of every page changes who you are: visitor, member, trip leader, group leader or officer.

**Live demo: [mountaineers.vercel.app](https://mountaineers.vercel.app/).** Anyone can use it, so earlier visitors may have changed the sample data.

## What to try

- **Filter events, open one, then go back.** The filters, sort and scroll position are still there, on a phone too. They live in the URL, so a filtered list can also be reloaded or shared.
- **Describe an outing in your own words,** like "easy snowshoe in January with spots left". It sets the ordinary filters, and lists any words it didn't use. It understands leaving things out, such as "no climbing" or "not too hard".
- **See what a difficulty level means** by selecting it on any event, or from the Difficulty filter.
- **Switch to the calendar** for day, week and month views, colored by activity group.
- **Join a full event** as a member, then free up a spot as its leader. The next person on the waitlist moves up. Leaders can change the waitlist order.
- **Bring a guest.** After signing up, add one and copy their private link, where they sign their own waiver. No email is sent.
- **Check the packing list** on a hiking, climbing, backpacking or mountain event, where a list of essentials can be included.
- **Post or duplicate an event** as a trip leader, then approve it or send it back as the group leader.
- **Chat and share pictures** on an event or school page. Visitors can chat on events open to the public, and see the pictures added by whoever posted the event.
- **Read the club's pages:** resources, leadership, member documents and five-year goals, where members can offer to help.
- **Bring in partner events** as an officer. They link to the other organization and take no sign-ups here.
- **Join an activity group** to post in its discussion, share files and search them by name.
- **Follow an activity or an event**, then approve an event or sign up and watch the number on your picture.
- **Ask the Help page** a question, like "how do I sign the waiver?"
- **Edit a school or club page** as an officer, then restore an earlier version.
- **Open your profile** from your picture at the top, to add a photo, a display name or a phone number, and to hide anything you don't want others to see.
- **Select any name** to open that person's profile. Visitors get only the name, photo and club roles of people they can already see.
- **Share a phone number on an event** as a trip leader, for all members or only those with a spot. Owners see who asked for it.
- **Search** the box at the top for pages, people and upcoming events.
- **Renew a membership** from your picture. The demo adds a year and takes no payment.
- **See ways to help** under Get involved, including offering a presentation at a meeting.
- **Choose your notices,** including new events that match your profile. As an officer, mark a school as accepting applications or announce an election date.
- **Apply for membership** as a visitor, then review the application as an officer. Rules for each membership type, fees and guardian signatures are checked in the browser and again on the server.

## How the AI is used

There are three AI features, listed with the planned ones in [docs/AI.md](docs/AI.md). In the plain-language search, the model turns a sentence into the same filters people can set by hand, and they appear as chips to check or remove. It never picks events, approves anyone or judges ability. Another answers Help questions from the help articles and links the ones it used. The third reads partner organizations' event pages for officers to review.

AI is off unless a key is set, and the header says which mode you're in. With it off, plain pattern matching reads the sentence. The same rules take over if the daily limit is reached or the model doesn't answer.

Difficulty ratings are advice too. If a trip is rated above your level you see a note, and so does the leader, but you can still sign up.

## Choosing the model with evidence

The code defaults to Claude Opus 5.6. I tested whether a much cheaper model, Claude Haiku 5.5, could do the same jobs.

**How it was evaluated**

Claude Code wrote the test cases, answer key and grader, and reviewed the failures. I directed the work and made the model decision.

1. Both models ran through the app's own code, on the same inputs: 8 searches, 6 help questions and 9 partner web pages.
2. Failures were read before blaming the model. "Shortened" event titles turned out to be faithful: the page listed the host on a separate line, and Opus had been adding it unasked. The fix was to ask for that.
3. Haiku then ran five times on every input against an answer key, because one good run can be luck. The key was written before those five runs, but after earlier outputs had been seen.

| Feature | Haiku over five runs | What the misses showed |
|---|---|---|
| Search | 37 of 40 passed | One dropped "Saturday". Two were debatable readings of "scared of heights". |
| Help answers | 26 of 30, then 30 of 30 | It padded one answer with advice nobody asked for. One added instruction fixed it. |
| Partner import | 114 of 115 dates and times matched | One festival took its VIP night as the start date. |

One full pass cost about 1 cent on Haiku and 37 cents on Opus. To use Haiku, set `SEARCH_MODEL`, `HELP_MODEL` and `IMPORT_MODEL` to `claude-haiku-5-5`.

**Product decisions**

- **Match the model to the cost of being wrong.** A bad search shows as filter chips anyone can remove. A bad import waits for an officer to review it. Both make a cheaper model a reasonable bet.
- **Don't invent facts.** An event with no listed time says "Time not listed" and sends people to the organizer, instead of showing a made-up 9:00 AM.
- **Don't hide what you don't know.** Unrated events stay in difficulty searches, labeled "Unrated", so a trail work party doesn't vanish from "nothing too hard".
- **Respect a "no".** Sites that ask AI readers to stay out aren't read by AI.
- **Fail soft.** With no key, a daily limit reached or no answer from the model, plain rules take over.

**What this doesn't prove.** The test set is small. The import answer key came from Opus's output, and only one of its five sites with events was checked against the partner's page. Before a real launch I'd grow the set from real member questions and check every date at its source.

## Retrieval experiment (planned)

[`rag/`](rag/README.md) holds 17 invented club documents, including superseded versions, and 26 questions with reference answers. It is the test set for a retrieval-augmented generation comparison that has not been run yet.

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
- The membership form takes no payment, and its release text is sample wording, not a legal document.
- Messages, files, pictures, guests, notifications and page edits that people add are cleared after a day.
- Ideas not yet built, such as dues, school applications and carpools, is in [docs/ROADMAP.md](docs/ROADMAP.md). How the app compares with the member site requirements is in [docs/REQUIREMENTS-GAP.md](docs/REQUIREMENTS-GAP.md).
