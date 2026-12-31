# Handoff: Mountaineers demo

Updated 2026-12-31. Repo https://github.com/Taresa/mountaineers (**public**, and staying public; see the content rules below). Demo: https://mountaineers.vercel.app/ (the old spokane-mountaineers address redirects there), with its own Turso database (`spokane-mountaineers`, US West) and Vercel project.

This app is separate from the original demo (https://github.com/Taresa/Mountaineers-old, at https://mountaineers-old.vercel.app/), which it started from at commit `8ce8865`. Don't push to that repo or reset its database from here.

## Start here

**This is a portfolio demo, and it stays one** (confirmed December 28). It isn't going live for a real club and will never connect to the club's systems. Don't plan or build for either here. The one exception is `docs/REQUIREMENTS-GAP.md`: the user will use it to write issues in the Spokane Mountaineers GitHub organization, so keep its Salesforce details. #191 to #215 were filed in the club's `member-site` on December 28, and the user is editing them there, so GitHub is the current text. Earlier issue drafts (not compared with these) are in the private Claude doc "Feature comparison: demo site and spokanemountaineers.org".

**Work from `C:\Users\tares\orca\projects\mountaineers`** (from December 28). The old `spokane-mountaineers` folder is a second copy of the same repository, to be deleted once nothing is missing.

- **`.env.turso` differs between the two folders, and the user chose not to change the one in `mountaineers`.** Its database is not the one in the old folder. Before `npm run db:reset:live` or any script that reads it, confirm with the user which database it points to; this site's is named `spokane-mountaineers`.
- **OneSignal keys differ between the user's computers.** Some copies are probably old; which are current is not confirmed.

**December 28:** the demo's name changed from Trailhead Club to **Mountaineers**. The RAG baseline ran: 26 of 26 correct with every document in the prompt, $0.13 ([rag/README.md](../rag/README.md)). No retrieval is built. The test set needs harder questions or many more documents before retrieval could improve accuracy. Recorded AI spend is about $1.99.

**As of December 31, 1 AM Pacific:** another session's [pull request #88](https://github.com/Taresa/mountaineers/pull/88) (Organizer filter, directory tooltip, partner sources limited to the Spokane area) was **open, not merged**. Check its state before building on it.

## Latest changes to the app (on `main` and pushed)

| Commit | What changed |
|---|---|
| `#87` (Dec 30) | Difficulty levels page (`/levels`), linked from level labels, the difficulty filter and the forms where a level is chosen |
| `#84`, `#85` (Dec 29) | A daily Vercel cron job reads the database so Turso doesn't archive it (see DEPLOY.md) |
| `73137ce` (Dec 27) | Members choose which notices they get; officers can mark a school as accepting applications or announce an election date |
| `ceb623f` (Dec 27) | Each kind of school has its own patch picture |
| `8029a2c` (Dec 27) | Member profiles show school badges and past events; `rag/` holds an invented test set for a retrieval experiment |
| `238a49b` (Dec 24, another session) | AI prompts spell out exclusions and event names |
| `fba7320` (Dec 24, another session) | Partner listings with no time point to the organizer; a search that finds nothing clears old filters; difficulty filters keep unrated events |
| `a86213a` (Dec 24, another session) | Search understands "no climbing" or "not too hard"; help article ranking and profile picture steps |
| `d2f174a` | Waitlist help answers "how do I get off"; partner events without a time say "Time not listed" |
| `fbb8b11`, `d8e8eda` (other sessions) | Profile pictures; the 13 essentials on hiking, climbing, backpacking and mountain events |
| `fcc4b4e` | Day, week and month calendar, group colors and descriptions, group file search, leaders first, membership status (issues #43, #46, #52, #55, #59) |

**Added December 28**
- Get involved page, with an invitation to present at a meeting.
- Profiles open from any name. Owners hide items, set a display name and a phone number, and leaving the directory makes a profile private. Visitors see name, photo and roles.
- Header search for pages, people and upcoming events. Open to go is a tab on Events. My trips, Review, Applications, notifications, renewal and Open to go listings are behind the profile picture, which carries a count.
- Phone numbers: hidden until asked for, optional on an event (all members or those with a spot), no lapsed or junior exposure, 10 people a day, and owners see who asked. A help popup says what a real club would still need.
- Tested locally in the browser; on the deployed demo mostly by requesting pages.

## What's built
- Events with filters, sign-ups, waitlist that leaders can reorder, approval-only trips, public viewing and guest registration. Members-only events are hidden from visitors.
- Trip waivers: online, leaders' own, and paper check-off. Co-leaders. Group leaders approve events; officers manage group leaders.
- Trip and event requests through Open to go, in-app notices and optional OneSignal.
- Nine activity groups with pages, following and notifications.
- Help center with AI answers, and an officer page editor with version history.
- Resources, leadership and member documents pages; five-year goals with volunteering; school pages.
- Chat (with tagging), pictures and files on events, schools and groups.
- Partner organizations' events, membership application and officer review.
- A difficulty levels page. **Its definitions are drafts** that no activity chair has reviewed; the text is in `src/content/levels.ts`. The working copy for chairs is the private Claude doc "Activity difficulty ratings: drafts for chair review". The two don't sync.
- Checks run on pull requests and pushes to `main`. Member pages are marked not to be listed by search engines.

## Testing

**Tested on December 22**
- The real AI, locally: plain-language search, help answers and partner page reading. The three problems found were fixed in `d2f174a`.
- The deployed demo: every page loaded in all five roles (`/messages` returned 404, as expected).

**Not tested**
- OneSignal (no keys set).
- A real all-day partner calendar feed (unit test only).
- The `a86213a` and `fba7320` changes were not checked by that session. Another session ran live AI tests on December 24 (see AI-SPEND.md).
- The lapsed membership state has a unit test but was not seen in a browser.

## Before shipping, know that
- The calendar shows upcoming events only, so past days are empty.
- **AI is on at the deployed demo** (its header said so on December 30), so visitors' use spends money, up to the daily limits in `docs/AI.md`. `SEARCH_MODEL`, `HELP_MODEL` and `IMPORT_MODEL` are set in Vercel; their values are write-only. They were meant to be Claude Haiku 5.5, and the Claude Console shows Haiku use on December 26 to 29, but that isn't proof of the saved values. `docs/DEPLOY.md` still says `AI_MODE=sample`.
- The Quartz Mountain lookout snowshoe is rated Easy at 4.5 miles; the draft definitions put Easy at 4 or under.
- The keep-alive route was run by hand and returned 200. A scheduled run has not been seen (Hobby logs last 1 hour).
- **Left on the deployed demo:** partner listings from checks (21 on December 22, not recounted) are waiting for an officer. Members can't see them; "Remove all waiting events" clears them.

## How work ships
- Commit or push only when the user asks. A push to `main` deploys through Vercel.
- **If `src/db/schema.ts` changed, don't push `main` until the live database matches.** Either the user runs `npm run db:reset:live` (erases the demo data), or, with the user's OK, add only the new columns or tables, which keeps the data (done three times on December 28). Never print `.env.turso` values.
- `npm test` (89 tests), `npm run typecheck`, `npm run lint` and the build passed for #87 on December 29.
- Another agent session has also edited, committed and pushed in this folder. Run `git status` and `git log` before editing or committing.
- **Stage files by name.** Folders from other work (`salesforce/`, `terraform-provider-googleworkspace/`, `infrastructure/`) appeared in this folder on December 22 and were later gone. Don't commit them if they come back.
- Next.js in this repo differs from older versions: read `AGENTS.md` and `node_modules/next/dist/docs/` before writing Next code.

## Spending and issues

**Spending:** the user wants to be told the cost each time money is spent, with a running total. Record paid calls in [AI-SPEND.md](AI-SPEND.md).

**GitHub issues:** 60 open on December 31. #80 and #81 are closed with notes. #34 is open (no sitemap, by the user's choice). #83 is open, waiting on a confirmation. #43, #46, #52, #55 and #59 are untouched; they were written for a different rebuild, so ask before commenting or closing.

## Content rules
- The club's terms of use bar publishing site information (term 10) and using its content without written Board permission (term 17). Some app pages are rewritten from members-only pages. The user has been told and chose to publish.
- **Do not copy real member names, messages or the member-only discount code into the repo.** Don't download files without permission, and work read-only on the club site.
- **The repo is public,** and `docs/SPEC.md` summarizes members-only documents. **The user decided on December 27 that the repository stays public.** No personal-information check or Board permission is recorded.
- The club's own site links "Washington Environmental Council" to a Connecticut group (`wec-ct.org`). The app uses `wecprotects.org`, which is unverified.

## User's decisions
- A demo for the portfolio, not the club's real site. Free tiers.
- A role switcher instead of sign-in. Sample data, invented people.
- The app is called **Mountaineers** (`src/lib/brand.ts`), an invented club. It was Trailhead Club until December 28. The user asked on December 27 to remove the Spokane Mountaineers name and branding; SPEC.md still names the club as the subject of the research.
- The header says when AI is off and points to the user's GitHub.
- OneSignal for alerts, with no account needed to try the demo.
- Demo content that people add is cleared after a day.
- Whoever posts an activity can add pictures, and visitors see those (public events only). Visitors never upload. They chat only where the public can register.

## Where things are

`README.md` says what the app does and how to run it. `docs/SPEC.md` is the full spec, including the research notes, decisions and open questions. `docs/ROADMAP.md` lists ideas not yet built. `docs/REQUIREMENTS-GAP.md` tracks the member site requirements; keep it current (see `AGENTS.md`). `docs/AI.md` covers built and planned AI features. `docs/ROLES.md` says who can do what. `docs/DEPLOY.md` has hosting, the data reset and alerts.
