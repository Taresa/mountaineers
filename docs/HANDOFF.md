# Handoff: Mountaineers demo (and the move to the club's repositories)

Updated 2026-12-28. Repo https://github.com/Taresa/mountaineers (**public**, and staying public; see the content rules below). Live: https://mountaineers.vercel.app/ (the old spokane-mountaineers address redirects there), with its own Turso database (`spokane-mountaineers`, US West) and Vercel project.

This app is separate from the original demo (https://github.com/Taresa/Mountaineers-old, live at https://mountaineers-old.vercel.app/), which it started from at commit `8ce8865`. Don't push to that repo or reset its database from here.

## 0. Start here

**Work from `C:\Users\tares\orca\projects\mountaineers`** (from December 28). The old `spokane-mountaineers` folder is a second copy of the same repository, to be deleted once nothing is missing.

- **`.env.turso` differs between the two folders, and the user chose not to change the one in `mountaineers`.** Its database is not the one in the old folder. Before `npm run db:reset:live` or any script that reads it, confirm with the user which database it points to; this site's is named `spokane-mountaineers`.
- **OneSignal keys differ between the user's computers.** Some copies are probably old; which are current is not confirmed.

**December 28:** the demo's name changed from Trailhead Club to **Mountaineers**. The RAG baseline ran: 26 of 26 correct with every document in the prompt, $0.13 ([rag/README.md](../rag/README.md)). No retrieval is built. The test set needs harder questions or many more documents before retrieval could improve accuracy. Recorded AI spend is about $1.99.

**Decided December 27: this app stays a demo prototype, and the real site is worked on in the Spokane Mountaineers GitHub organization.** Don't build the real site here. The Salesforce setup, meeting outcomes and open questions below belong to that work.

**The working session with Jason Adams happened on December 23.** The user offered to be product manager for the club's "Website 2.0" (user testing, feedback from each role, the usual product work), and Jason welcomed it. The source is the meeting notes in the user's Granola ("Spokane Mountaineers website w/ Jason") and Jason's email.

**Salesforce staging: signed in, not yet connected from the command line.** The user said on December 27 that they got into staging. On December 28 `sf org list` in Ubuntu showed no connected org.

**Next, in order** (the first two are the user's to do)

1. **Connect staging to the command line** (commands below).
2. **Send Jason the open questions.** A Gmail draft, "Open questions from our December 23 call", was updated on December 28 and is not sent. It follows [QUESTIONS-FOR-JASON.md](QUESTIONS-FOR-JASON.md). Its line 13 says the user still needs help getting into staging, which is out of date: fix or delete it before sending.
3. **Start work in the club's repositories.** Begin with `agents/index.md` in `~/salesforce`. The real site uses **Go and Datastar** (decided December 27); [GO-DATASTAR-SALESFORCE.md](GO-DATASTAR-SALESFORCE.md) has notes.

**Set up on the user's computer (December 24)**

| What | State |
|---|---|
| WSL 2 with Ubuntu 26.04 (Linux user `taresa`) | Working |
| Nix 2.36.1, with flakes on | Working |
| `Spokane-Mountaineers/salesforce`, cloned to `~/salesforce` inside Ubuntu | Cloned; GitHub sign-in done |
| Its tools (`sf` 2.159.7, Node 24, `just`, Python) | Load with `nix develop` |
| A connected Salesforce org | **None yet** |

To connect staging, the user opens Ubuntu and runs these one at a time, signing in themselves in the browser:

```bash
cd ~/salesforce
nix develop
sf config set disable-telemetry true --global
sf org login web --alias staging --instance-url https://spokanemountaineers--staging.sandbox.my.salesforce.com
```

- **In staging, read only object names, field names, record counts and license numbers**, and ask before changing anything. It may hold real member records. The user was told this and hasn't said otherwise.
- **Never connect this prototype to Salesforce.** Anyone can switch roles in it.
- Before working in `~/salesforce`, read `agents/index.md` there. Its `just license-sizing` command may help answer the billable-login question (not read or run yet).

**What the meeting settled**

| Topic | Outcome |
|---|---|
| Salesforce | Stays as the database (free to the club as a nonprofit). A new front end would call it. |
| Cost to remove | Member login licenses, about $16,000 a year. The goal is to replace Salesforce sign-in. |
| Deadline | January 30 to cancel the licenses. **Not confirmed**; Jason is checking. |
| Test environment | Salesforce staging. The proof of concept is built against it. |
| This app | The user proposed keeping it generic as a portfolio piece, with parts carried into the real site. |
| WordPress | Ruled out. |
| Working rule | Jason wants documentation with every change. |

**Still open:** who signs members in (Google, Microsoft or the club's own records); what counts as a billable Salesforce login; how to reproduce the call DonorBox makes to Salesforce; how much a staging refresh overwrites.

**Dates:** January 11, Jason's website update session for members. January 30, the license date above.

**Jason's repositories.** He invited the user to the club's GitHub organization and its private repositories, including `Spokane-Mountaineers/salesforce` (deployment tools; its environment is loaded with a Nix flake). Clone them outside this folder.

**Latest changes to the app** (all on `main` and pushed)

| Commit | What changed |
|---|---|
| `73137ce` (Dec 27) | Members choose which notices they get; officers can mark a school as accepting applications or announce an election date |
| `ceb623f` (Dec 27) | Each kind of school has its own patch picture |
| `8029a2c` (Dec 27) | Member profiles show school badges and past events; `rag/` holds an invented test set for a retrieval experiment not yet run |
| `238a49b` (Dec 24, another session) | AI prompts spell out exclusions and event names |
| `fba7320` (Dec 24, another session) | Partner listings with no time point to the organizer; a search that finds nothing clears old filters; difficulty filters keep unrated events |
| `a86213a` (Dec 24, another session) | Search understands "no climbing" or "not too hard"; help article ranking and profile picture steps |
| `d2f174a` | Waitlist help answers "how do I get off"; partner events without a time say "Time not listed" |
| `fbb8b11`, `d8e8eda` (other sessions) | Profile pictures; the 13 essentials on hiking, climbing, backpacking and mountain events |
| `fcc4b4e` | Day, week and month calendar, group colors and descriptions, group file search, leaders first, membership status (issues #43, #46, #52, #55, #59) |

**Spending:** the user wants to be told the cost each time money is spent, with a running total. Record paid calls in [AI-SPEND.md](AI-SPEND.md). Total recorded: about $1.86 as of December 24.

**Stage files by name.** Folders from other work (`salesforce/`, `terraform-provider-googleworkspace/`, `infrastructure/`) appeared in this folder on December 22 and were later gone. Don't commit them if they come back.

**GitHub issues:** 81 open. #80 and #81 are closed with notes. #34 is open (no sitemap, by the user's choice). #83 is open, asking Jason to confirm. #43, #46, #52, #55 and #59 are untouched; they were written for the Go and Salesforce rebuild, so ask before commenting or closing.

**Before shipping, know that**
- The calendar shows upcoming events only, so past days are empty.
- The lapsed membership state has a unit test but was not seen in a browser.
- **AI appears to be on at the live site.** On December 24 the officer partner page showed no "AI is off" notice. `docs/DEPLOY.md` still says `AI_MODE=sample`. If it is on, any visitor's use spends money, up to the daily limits in `docs/AI.md`. Confirm that's intended.

`README.md` says what the app does and how to run it. `docs/ROADMAP.md` has the dates to January 30 and what comes after. `docs/REQUIREMENTS-GAP.md` tracks the member site requirements; keep it current (see `AGENTS.md`). `docs/AI.md` covers built and planned AI features. `docs/ROLES.md` says who can do what. `docs/DEPLOY.md` has hosting, the data reset and alerts. `docs/SPEC.md` is the full spec. Sections 1 to 8 below are **historical notes from the spec phase**; where they disagree with this section or those files, the newer ones win.

Another agent session has also edited, committed and pushed in this folder. Run `git status` and `git log` before editing or committing.

Next.js in this repo differs from older versions: read `AGENTS.md` and `node_modules/next/dist/docs/` before writing Next code.

**User's decisions**
- A demo prototype for the portfolio, not the club's real site (confirmed December 27). Free tiers.
- A role switcher instead of sign-in; Google sign-in if it becomes real. Sample data, invented people.
- The app is called **Mountaineers** (`src/lib/brand.ts`), an invented club. It was Trailhead Club until December 28. The user asked on December 27 to remove the Spokane Mountaineers name and branding. This file, SPEC.md and QUESTIONS-FOR-JASON.md still name the club as records of the real project.
- The header says when AI is off and points to the user's GitHub.
- OneSignal for alerts, with no account needed to try the demo.
- Demo content that people add is cleared after a day. **A production version must keep pictures, files and chat.**
- Whoever posts an activity can add pictures, and visitors see those (public events only). Visitors never upload. They chat only where the public can register.

**Added December 28** (on `main`)
- Get involved page, with an invitation to present at a meeting.
- Profiles open from any name. Owners hide items, set a display name and a phone number, and leaving the directory makes a profile private. Visitors see name, photo and roles.
- Header search for pages, people and upcoming events. Open to go is a tab on Events. My trips, Review, Applications, notifications, renewal and Open to go listings are behind the profile picture, which carries a count.
- Phone numbers: hidden until asked for, optional on an event (all members or those with a spot), no lapsed or junior exposure, 10 people a day, and owners see who asked. A help popup says what a real site would still need.
- Tested locally in the browser; on the live site mostly by requesting pages.
- Issue drafts for the club's `member-site` (not filed) are in the private Claude doc "Feature comparison: demo site and spokanemountaineers.org".

**What's built** (on `main`, including the changes above)
- Events with filters, sign-ups, waitlist that leaders can reorder, approval-only trips, public viewing and guest registration. Members-only events are hidden from visitors.
- Trip waivers: online, leaders' own, and paper check-off. Co-leaders. Group leaders approve events; officers manage group leaders.
- Trip and event requests through Open to go, in-app notices and optional OneSignal.
- Nine activity groups with pages, following and notifications.
- Help center with AI answers, and an officer page editor with version history.
- Resources, leadership and member documents pages; five-year goals with volunteering; school pages.
- Chat (with tagging), pictures and files on events, schools and groups.
- Partner organizations' events, membership application and officer review.
- Checks run on pull requests and pushes to `main`. Member pages are marked not to be listed by search engines.

**Tested on December 22**
- The real AI, locally: plain-language search, help answers and partner page reading. The three problems found were fixed in `d2f174a`.
- The live site: every page loaded in all five roles (`/messages` returned 404, as expected).

**Not tested**
- OneSignal (no keys set).
- A real all-day partner calendar feed (unit test only).
- The `a86213a` and `fba7320` changes were not checked by this session. Another session ran live AI tests on December 24 (see AI-SPEND.md).

**Left on the live site:** partner listings from checks (21 on December 22, not recounted) are waiting for an officer. Members can't see them; "Remove all waiting events" clears them.

**How work ships**
- Commit or push only when the user asks. A push to `main` deploys through Vercel.
- **If `src/db/schema.ts` changed, don't push `main` until the live database matches.** Either the user runs `npm run db:reset:live` (erases live demo data), or, with the user's OK, add only the new columns or tables to the live database, which keeps the data (done three times on December 28). Never print `.env.turso` values.
- `npm test` (87 tests), `npm run typecheck`, `npm run lint` and the build passed on 2026-12-28.

**Content rules**
- The club's terms of use bar publishing site information (term 10) and using its content without written Board permission (term 17). Some app pages are rewritten from members-only pages. The user has been told and chose to publish.
- **Do not copy real member names, messages or the member-only discount code into the repo.** Don't download files without permission, and work read-only on the club site.
- **The repo is public.** `docs/SPEC.md` and this file summarize members-only documents, and this file records club costs from the December 23 meeting. **The user decided on December 27 that the repository stays public.** The user had raised going public with Jason, who wanted a check for personal or protected information first; no check or Board permission is recorded.
- The club's own site links "Washington Environmental Council" to a Connecticut group (`wec-ct.org`). The app uses `wecprotects.org`, which is unverified.

## 1. Goal
The user wants an AI-enabled app to replace the club's current member site (https://www.spokanemountaineers.org/s/, a Salesforce Experience Cloud site). The work so far is **requirements gathering and a written spec**. (Since then a prototype has been built; see section 0.)

## 2. Current state of `docs/SPEC.md` (v0.3)
Covers: carried-over features, consistent filtering (with the phone defects), event duplication, approval-only attendance, gear lists (13 Essentials), activity types and self-ratings, qualifications (warn-only), waivers and leader roster, availability matching, OneSignal notifications and "Notify me when..." rules, schools, gear swap marketplace, AI features, leader pipeline and directory, role badges, a list of further improvements (4.15), data model draft, phasing, open questions, and appendices (site inventory, schools table, rating scales with sources, documents reviewed).

**UPDATE: every item in section 3 below has now been applied to `docs/SPEC.md`, which is now v0.4.** Section 3 is kept as the record of what was requested and decided. Where it lives in the spec: waivers 4.6 (online first, on-device, paper plus AI reading, reporting, import); school requirements and instructors 4.9; badges and interest icons 4.13; bylaws and membership 4.16; share 4.17; feedback 4.18; plus-ones, carpool, parking 4.19; trip report export and the AllTrails findings 4.20; scale editing 4.4; approval-only 4.3; data model, phasing, open questions and appendices updated. Remaining work is in sections 6 and 8 of this handoff (open questions and next steps), and the spec's section 8 holds the matching open questions (now numbered up to 24).

## 3. Pending spec updates (user requests not yet written into SPEC.md)

### 3.1 Waiver process: CORRECTION to the description of today's process in section 4.6 (updated: online signing is the main route)
- The paper "Trip waiver" is the **only** waiver the club has.
- Actual **current** process: waivers are **signed on paper in person at the event**. The leader **photographs the signed PDF and sends the photo to the secretary**, who **manually enters it into a spreadsheet**. (Fix the description of the current process in the spec; the spec's own "Attendee flow (online)" in 4.6 is right.)
- **DECISION (latest): online signing is the main route.** Members sign in the app (at RSVP or any time before the event), and the RSVP shows "Waiver complete". At the event the leader can **also offer a paper waiver** to anyone who hasn't signed online, as an option, and photograph it. On-device signing (below) is the third route.
- Add **club-leadership reporting**: who attended which events and who signed waivers (by event, activity, leader, member, date range), exportable. Replaces the secretary's spreadsheet.
- Add **on-device e-signature at the activity**: the leader opens the event in the app and hands the phone or tablet to each participant, who signs with a finger or typed name and enters an emergency phone. Must work offline and queue until connected, support several people in a row on one device, record leader and time, and show status on the roster.
- **Paper option with AI extraction (new AI use case, to be investigated for feasibility).** The leader photographs the signed paper sheet in the app. A vision-capable AI model reads the photo and proposes structured data: the header (event, date, leader, coordinator), each row's printed name, whether a signature is present, and the emergency phone number. The app matches each name to an RSVP or member (fuzzy match, with a pick-list for ambiguities), pre-fills the roster and waiver status, and stores the original image as the record. **A person (the leader, then optionally the secretary) must review and confirm** before anything is marked complete; low-confidence reads (illegible handwriting, phone digits, missing signature) are highlighted; the model never decides that a signature is valid. Requirements to specify and test: accuracy on real handwritten sheets (collect sample photos), lighting and skew guidance in the camera UI, multi-page and multiple photos, offline capture with upload later, image retention rules, and privacy (photos contain names, signatures and phone numbers, so use a provider and settings that do not train on the data and keep access limited). Treat this as a spike: build a prototype, measure error rates, then decide. If it proves unreliable, fall back to the leader ticking people off manually while keeping the photo attached (the spec already has "completed in person" check-off).
- **Import of past waiver records (DECISION: required).** The secretary's spreadsheet and the archive of photographed waivers must be importable so reporting covers history. Requirements: bulk import from CSV or XLSX (column mapping screen, validation, dry run, error report); optional batch import of waiver photos or PDFs through the same AI extraction, with human review; match people to existing members by name and email where possible, otherwise create "historic participant" records that can be linked later; keep the source (spreadsheet row or image) on each imported record and mark it "imported" (not e-signed); preserve the original event, date, leader and coordinator; idempotent so a file can be re-imported without duplicates; admin-only with an audit log; retention follows club policy. Ask the secretary for the current spreadsheet layout and how far back records go.
- Bylaws Section 5.12: guests of members, and members' children, must sign an Activity Release, and a leader may require one of anyone. Section 5.11: members sign a Membership Release when they pay dues.

### 3.2 Approval-only events: DECISION
Any leader who creates an activity can make it approval-only (not just chairs). Update open question 1b (remove it) and section 4.3 accordingly.

### 3.3 Difficulty scales: DECISION, CORRECTION to section 4.4
**Difficulty scales can be edited by activity group leaders (not just individual activity or trip leaders), and no Board approval is needed.** Update the "editable by club leadership" paragraph in 4.4 (it currently says changes by an activity chair may require Board approval) and remove open question 1c. Each activity group's leaders edit that group's scales. Keep versioning, effective dates and the audit log. Optionally notify the Board and members of a change (informational only, not an approval step). Resolved ambiguity: the editors are the **activity group leaders**.

### 3.4 School requirement tracking (new, major)
Each school needs tracking of attendance and other graduation requirements. Example, **Backpack School** (from its page): attend at least 7 of 8 indoor classes; attend the First Aid class and the outdoor Map and Compass session; complete at least 3 training hikes with the club; complete at least one two-night or longer backpack trip with the club; do at least 3 hours of trail work. Mountain School has its own rules (for example the Mount Spokane and Stevens Peak overnights and the skills test are mandatory, at most one excused absence otherwise, plus the graduation climb). See Appendix B and the school pages.

Requirements to write:
- **Multiple instructors per school (DECISION).** A school and each course run can have several instructors (plus directors), and an instructor can be assigned to several schools or runs. A director (or activity group leader) assigns and removes instructors for a run. Every instructor assigned to a school can **track all student requirements and see which students have completed what**: record class attendance, enter or approve requirement completions (hikes, overnight, trail work, skills tests), view the full roster-by-requirement matrix, add notes and export. Permissions are per course run and audited; directors additionally manage instructors, graduation sign-off and requirement definitions. Show instructor and director badges (4.13) only for the active run. Consider "assistant" instructors with attendance-only rights.
- A **requirement engine** per school and course run: configurable requirement types (class attendance with a minimum count and named mandatory sessions, club hikes or trips by type, overnight trips, trail work hours, skills tests, graduation event). Instructors define requirements once per run.
- **Attendance tracking** per class session (instructor or an assistant marks present, excused, absent; optional self check-in via QR code).
- **Smart "counts toward" matching.** Events can be tagged as eligible for a school's requirement (for example a hike tagged "counts as Backpack School training hike", an overnight tagged "counts as the two-night backpack"). When a student RSVPs to, or attends, such an event the app shows "Counts toward Backpack School requirement: training hike 2 of 3", and after the event the leader confirms attendance so it is recorded. The app can also suggest a match from activity type, date and difficulty when no tag exists, but a human confirms.
- **Trail work logging, including work for outside organizations.** A student in a Backpack School space submits an entry with date, hours or start and end time, leader or supervisor name, organization, description, and optional proof (photo or note from the organization). It goes to the instructor for approval, and the student can instead just notify the instructor through the site. Approved hours count toward the requirement. Club-run work parties can also be events tagged for this.
- **Progress dashboards.** The student sees "5 of 8 classes, 2 of 3 hikes, 1.5 of 3 trail hours, overnight not done". Instructors and directors see a class roster with a requirement matrix, who is at risk, and can export. Notifications (OneSignal) for missing requirements.
- **Graduation sign-off** by the director when all requirements are met, with exceptions and notes.
- A private **school space** (the cohort group already exists, for example "Backpack School 2026") hosts the progress view, logging forms, announcements and files.

### 3.5 Bylaws-driven membership model: see section 4 of this handoff
The user asked to review the bylaws and prepare to build membership, classes, role badges, etc. The review is done (section 4); the spec still needs a membership section and rules derived from it.

### 3.6 Plus-one on RSVPs
Members can add a plus-one (guest) to an RSVP, especially when spots are limited.
- Guest counts against the attendee limit; if only one spot is left, the member can request one or two spots, and the app shows the effect clearly.
- A guest is a participant record without an account: name, phone, emergency contact, own waiver (bylaws 5.12 requires an Activity Release from guests), and whether the guest is a member or prospective member.
- Approval-only events: the leader approves the guest too. Leaders can limit or disable plus-ones per event. Waitlist rules for a member with a plus-one (offer partial promotion?). Guest history can feed recruiting ("invite to join").

### 3.7 Interest icons next to names (separate from role badges)
- Members pick the activity interests they want shown (and which to display); icons appear next to names alongside role badges. **Emojis are acceptable instead of custom icons.**
- Suggested set (confirm): hiking 🥾, backpacking 🎒, scrambling ⛰️, climbing 🧗, road or gravel biking 🚲, mountain biking 🚵, paddling 🛶 (note: Unicode has a canoe 🛶 but **no kayak emoji**, so kayaking may need a custom icon or the canoe), skiing ⛷️, snowboarding 🏂, snowshoeing (no emoji; use 🥾 or a custom icon). Cap the number shown (for example three) with "+N".
- Opt-in and hideable. Interest icons come from the member's interests (4.4), not leadership status.

### 3.8 Role badges: DECISIONS to encode in section 4.13
- **Activity leader** (anyone leading an activity): **🧭 compass (DECIDED).** (The user's earlier mention of a "stopwatch" was a slip; they confirmed the compass.)
- **Officers of the club:** the medal **🎖️** (approved by the user).
- **Activity group leaders** (committee or activity-group leaders): the **blue shield (DECIDED)**, separate from 🧭 and 🎖️. Implementation note: Unicode has only one shield emoji, **🛡️**, and its color varies by platform (it can look gray, blue or dark depending on the phone or OS), and there is **no dedicated "blue shield" emoji**. To guarantee a blue shield everywhere, render it as a **custom blue shield icon (SVG)** in the app and use 🛡️ only as the plain-text fallback (for example in emails or notifications). Confirm with the user that a custom icon is acceptable for this one badge; the other badges can remain emoji.
- Possible further badges, not yet requested: school director or instructor 🎓, leader in training (for example 🌱). Mark as proposals.
- Badge priority when someone holds several roles: officer 🎖️ > activity group leader (blue shield) > activity leader 🧭, with "+N". Hover or tap lists all roles.
- Probably keep a distinct mark for school directors and instructors (proposed 🎓) and leaders in training, but these were not requested, so mark as proposals.
- Bylaws: junior and associate members **cannot hold office or head committees**, so officer, chair and director badges must respect eligibility (see section 4).

### 3.9 Carpools and parking on the event RSVP
- RSVP includes **"Offer a ride"** (seats, departure area or meeting point, time, return, cost share note) and **"Request a ride"** (pickup area, number of people). The leader sees a summary (drivers, seats, riders needing rides) and can match or the app suggests matches; participants message each other in-app. Carpool data is visible only to the event's participants and leader.
- The leader can specify **parking details** on the event: parking issues (limited spaces, overnight rules, towing risk, lot capacity), **whether a permit is required** (type, for example Discover Pass in summer and SnoPark in winter at Mount Spokane; the Chalet page documents these), cost, who is responsible for having it, and a note on where to park. Show prominently on the event page and in the RSVP confirmation and reminders.

### 3.10 Trip reports and AllTrails: research result
The user asked whether popular hiking apps (AllTrails) allow trip reports from this app to be copied over. Findings (web search, 2026-12-21; some are secondhand and need verification with the providers):
- **AllTrails**: no official public API or partner program was found for importing third-party reviews or trip reports. Members can **manually upload files (GPX and similar, 20 MB limit)** to their own account to create recordings or custom routes, and recordings linked to a trail become visible on the trail page unless the profile is private. Their Terms of Service (updated December 17, 2025) restrict copying and exploiting content outside what is expressly allowed, and third-party scrapers exist but should not be used. Source: [Uploading files to AllTrails](https://support.alltrails.com/hc/en-us/articles/37228498475028-Uploading-files-to-AllTrails), [AllTrails Terms](https://www.alltrails.com/terms), [review guidelines](https://support.alltrails.com/hc/en-gb/articles/360049572052-The-AllTrails-trail-review-guidelines).
- **Strava** has a public API with an upload endpoint for GPX, TCX and FIT activities (requires the athlete's authorization), but that creates activities, not trip reports. Source: [Strava uploads](https://developers.strava.com/docs/uploads/).
- **WTA (Washington Trails Association)**: trip reports are submitted through their website forms and app; no public API for programmatic submission was found.
- **Komoot, Gaia GPS**: no official public partner documentation found (inconclusive).
- **Recommendation for the spec:** do not promise automatic posting. Build an **"Export / share this trip report"** feature that gives the member a ready-to-paste text (title, date, conditions, distance and gain, notes), downloadable GPX and photos, and a deep link, and optionally opens the target app or site. Treat any direct integration as a later item contingent on a partnership conversation with AllTrails (or others). Respect each service's terms.

### 3.11 Feedback on every event
All events have a feedback option, **anonymous or named**, sent to the **hike (event) leader and/or the activity group leader** (the member chooses the recipients). Requirements: simple form with ratings (optional) and free text, a toggle for anonymous, recipients selectable; named feedback allows a reply thread; anonymous feedback must not expose identity to leaders (admins also should not see it unless required for abuse handling; define policy); small events have re-identification risk, so aggregate and delay anonymous results or warn the member; abuse or safety content is escalated to the chair or officers; safety and conduct concerns point to the separate confidential "report a concern" path (Code of Conduct and the Non-discrimination policy); leaders and chairs see summaries over time. Reminder after the event via notification.

### 3.12 Share option for activities (latest request)
Every activity (event) needs a **Share** control: **copy link**, **text message (SMS)**, **Facebook**, email, and the device's native share sheet (WhatsApp, Messenger, and so on).
- Use the **Web Share API** where available (phones) with fallback buttons and a copy-link button on desktop.
- The shared URL is the canonical event URL with Open Graph and Twitter-card meta tags (title, date, location, activity, image) so previews look good.
- **Privacy:** a members-only event shared with a non-member shows a limited public preview (title, date, general area) and a prompt to join or sign in; events flagged **Public** show a fuller preview. Never expose roster, contact data, carpool or parking details, or the waiver in a preview. Leaders can turn sharing off for an event.
- Optional: QR code for flyers; tracking of shares and sign-ups from shared links (UTM parameters); an "Invite a friend" button tied to plus-ones and guest waivers (3.6).

### 3.13 Other items already requested earlier and recorded
These are in the spec; double-check they still read correctly after the edits above: AI use cases and OneSignal are included; "Notify me when..." subscriptions; leader directory; role badges; editable scales; gear lists (13 Essentials); approval-only attendance; duplicate event; phone filter defects.

## 4. Bylaws review (Bylaws, amended October 2026) for the membership, roles and badges work
Read: the whole document from Article I through the start of Article IX (amendments). Not read: any signature page after Article IX, and all past versions of the bylaws.
Doc: `/s/contentdocument/069i7000003cXFoAAM`.

- **Entity:** Washington nonprofit, 501(c)(3), public charity. Fiscal year Jan 1 to Dec 31.
- **Board (Art. II):** governing body, no more than 15 directors, bona fide active members. Directors serve 2-year terms; after three consecutive terms a director must step down for at least a year. Meetings called by the Secretary at the President's request or at the request of any four Board members; members may attend; regular Board meetings are in the **first week of each month**; notice 5 days; quorum 51%; decisions by simple majority of those present; no proxy voting; **minutes are confidential to directors** except to the accountant and attorney; Board may create committees with delegated authority; action without a meeting by written consent.
- **Officers (Art. III):** President, Vice-President, Secretary, Treasurer, all Board members; any two offices may be held by one person except President and Secretary. **President and Vice-President: 1-year terms; Secretary and Treasurer: 2-year terms**; President and VP may not serve more than four consecutive terms without a year off. Secretary keeps minutes and records; Treasurer keeps accounts and files annual filings.
- **Elections (Art. IV):** nominations announced electronically at least 90 days before the annual election; nominations due to the Secretary 60 days before; nominee must consent. **Elections are conducted exclusively electronically** (no paper, mail or in-person ballots); the window closes at least 30 days before the annual meeting; results announced electronically 15 to 30 days before the annual meeting. (An in-app election feature is a possible future item; today a "secure electronic platform" is used.)
- **Membership (Art. V):**
  - Eight categories: adult individual; additional household member (same physical address as a member); junior (ages 15 to 17); collegiate/military (valid college or active military ID); senior (67 or older); associate (lives outside a 90-mile radius of the city of Spokane); honorary (elected); corporate (terms set by the Board). The Board may alter types and requirements.
  - **Children under 15** of a member may take part in facilities and activities **if the parent or guardian is an active participant, directly cares for and supervises the child, with the leader's consent, on a space-available basis**; they cannot enroll in schools unless the program is for children; no vote, no dues; the parent signs an Activity Release.
  - **Associate and junior members** have hiking and other privileges but **may not hold office, head committees or be on the Search and Rescue team.**
  - **Honorary:** elected at the annual meeting by two-thirds of those voting, no dues, all privileges, at most one person or couple per year.
  - Qualification: good moral character; signed Membership Application and Release of Liability plus dues and fees.
  - **Dues (Section 5.6):** first-year initiation fee $5 for all but honorary and corporate ($0); annual dues adult $50, additional household $25, junior $25, collegiate/military $35, senior $35, associate $35, honorary $0, corporate set by the Board. The Board may change dues, discount or waive the initiation fee. Former active members rejoining don't pay the initiation fee again.
  - **Renewal date is each member's own anniversary** (not a calendar year). Members are notified 30 days before; unpaid after the anniversary = delinquent and loses rights.
  - **Termination:** resignation in writing; non-payment or failure to sign the Membership Release or refusal to sign the Activity Release; or a conduct complaint (Board inquiry, request to resign, suspension after a hearing, appeal at the next regular Board meeting).
  - **Release of Liability (5.11):** signed on paying dues; a parent signs with a junior. **Activity Release (5.12):** guests and members' children must sign; it may be required of anyone at the leader's discretion. **Electronic communication (5.13):** by giving an email at application or renewal, members consent to receive club communications electronically; they must keep a valid email on file. Members must notify of address changes (5.10).
  - Non-discrimination clause: no discrimination on the basis of race, religion, sex, national origin, sexual orientation, age or disability, provided the individual meets the membership requirements.
- **Meetings (Art. VI):** annual meeting **first Monday of October**, by 8 pm; special meetings on Board call or written request of 30 members (30 days' notice); **quorum 25 voting members**; simple majority.
- **Art. VII to IX:** tax-exempt activities, no private benefit, dissolution to another 501(c)(3), records, indemnification, Board may make rules by valid Board action, amendments by majority of members at a duly called meeting with quorum.

**Implications for the build**
- Model **membership category** (including household linkage by address, junior age, collegiate/military, senior age, associate distance, honorary, corporate) and **eligibility rules** (office and chair eligibility, Search and Rescue team, school age limits, children under 15 rules).
- **Rolling renewal anniversaries**, 30-day notices, delinquent status; sync with Donorbox rather than replace it (dues payment stays in Donorbox per the help center).
- Releases: a stored **Membership Release** acceptance, **Activity Release** per event, guest and child releases.
- Roles and badges must respect bylaws eligibility; officer terms (1 or 2 years) drive badge start and end; Board seats (up to 15) and committee chair roles.
- Voting and quorum helpers (25 voting members, voting membership status) if elections move into the app.
- Consent to electronic communication is part of membership and affects notification design (critical club notices versus optional ones).

Documents **still not read**: Form 1 (`069i7000003cX2xAAE`), Membership terms and conditions (`069i7000003cDDtAAM`), Non-discrimination and anti-harassment policy (`069i7000003cMnSAAU`), Forms 6 (`069i7000003ci1VAAQ`), 8a (`069i7000003cYAHAA2`), 8b (`069i7000003ci4jAAA`), Reimbursement form (`069i7000003cekKAAQ`), Leader and activity guide addendum 1 forms (`069i7000003cbXuAAI`), Form 3 from 2002 (`069i7000003ch5SAAQ`), and most of the "Guide to the Spokane Mountaineers" (`069i7000003cQnoAAE`, a scanned older document). Read Form 1 and the Membership terms next.

## 5. Decisions already made (do not re-litigate)
- Qualification check is **warn-only**, to both attendee and leader.
- The paper Trip waiver is the only waiver; waivers are per trip; any leader can make their activity approval-only; activity leaders can change difficulty scales without a Board vote (see 3.3 for the ambiguity).
- Gear lists: standard library (13 Essentials) plus custom items; shown to attendees as checklist.
- OneSignal for notifications; the spec outlines the integration and the 10-person demand threshold.
- Notifications should be interest-based rather than an email for every group post.
- Leader roster, difficulty scale editing, role badges, leader directory in-app replacing the spreadsheet.
- **Online signing is the main waiver route**; paper is an option the leader offers at the event; on-device signing at the activity; AI photo extraction of paper waivers is wanted and needs a feasibility spike with human review; **past waiver records must be importable**.
- **Activity group leaders edit difficulty scales; no Board approval needed.**
- **Multiple instructors can be assigned to each school or run**, and all of them track student requirements and completions.
- **Badges (decided): activity leader 🧭 compass; officer 🎖️ medal; activity group leader 🛡️ shield. The shield does not have to be blue, so use the standard emoji, not a custom icon. This replaces the blue-shield wording in section 3.8.**

## 6. Open questions still to ask the user
1. (Resolved: activity leader 🧭, officer 🎖️, activity group leader 🛡️ in any color.)
2. (Resolved: activity group leaders edit difficulty scales, no Board approval.)
3. Do guests (plus-ones) need to be members, are non-member guests limited per trip, and is there a guest fee?
4. Anonymous feedback policy: who, if anyone, can see identity?
5. Kayak icon: use the canoe emoji, or a custom icon?
6. (Resolved: past waiver records must be imported.) Still needed: the secretary's spreadsheet layout and sample rows with identifying details removed, how far back it goes, whether the photographed waivers are archived somewhere, and sample waiver photos (with permission and redaction) to test the AI extraction.
6a. How accurate must the AI waiver extraction be before leaders may rely on it, and who reviews flagged rows (leader only, or also the secretary)?
6b. Are instructors assigned per school only by the director, or can an activity group leader assign them? Do assistants get attendance-only rights?
7. Does the club want in-app elections, or keep the current electronic platform?
8. Legal and insurer review of e-signatures and on-device signing at the activity.
9. Hosting, budget, and who maintains the app (the Web Dev and Ecomm teams today).
10. Which Salesforce data should be migrated and whether an export is possible.

## 7. How the site was explored (for reproducing)
- Browser tool: Claude in Chrome with the user's logged-in session. Tab IDs are per session; call `tabs_context_mcp` first. The site is a Lightning site: `get_page_text` often returns little, `read_page` with `filter: "all"` or `find` works better.
- **PDFs** (Member Resources) render as images in a preview. Open `https://www.spokanemountaineers.org/s/contentdocument/<id>`, click the expand icon at about (812, 500), wait several seconds, then scroll inside the viewer (about 10 ticks per PDF page) and take screenshots. Do not download files without the user's permission; the user did ask me to read the PDFs.
- Everything was **read-only**: nothing was submitted, RSVP'd, posted or edited on the site.
- The site shows personal data of real members (names, messages). **Do not copy member names, messages or the member-only discount code into the repo.**
- Pages and groups visited are listed in `docs/SPEC.md` Appendix A, B and D.

## 8. Suggested next steps
(Done or replaced. See `docs/ROADMAP.md`.)

1. Apply all items in section 3 to `docs/SPEC.md` (new sections for school requirements, membership and bylaws, sharing, feedback, carpool and parking, plus-ones, interest icons; fix the waiver and scale-edit statements; update open questions).
2. Read Form 1 and the Membership terms, then add a membership model section.
3. Ask the user the open questions in section 6.
4. Decide on a tech stack and architecture (not started). Likely items: a web-first installable app (PWA), a relational database, an auth provider supporting Google and Microsoft sign-in, a job queue for notifications and the availability threshold, OneSignal for push, and an AI layer for search and drafting.
5. Build the first version once the user confirms its scope and tech stack.
