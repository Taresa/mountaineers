# Converting to Go, Datastar and Salesforce

Updated 2026-12-24, after the December 23 call with Jason Adams. A plan, not a record of work: none of it is built or tried.

**Targets:** infrastructure in place and feature complete on **Wednesday, January 20, 2027**; live for members on **Saturday, January 30**. Dates and work by week are in [ROADMAP.md](ROADMAP.md).

## 1. Summary

- **Salesforce stays as the database.** The new front end reads and writes it through the API. Fast-changing app data stays in the app's own database (section 4).
- **The saving comes from replacing member sign-in**, about $16,000 a year in licenses. The platform and 10 admin licenses are free to the club.
- **Go is not settled.** It didn't come up on the call. Section 2 compares it with keeping this app's code.
- **One thing could stop the plan:** if calls from our front end still count as paid logins, it saves nothing. Jason is looking into it.
- **The dates are very tight.** About four weeks to feature complete, over the holidays.

## 2. Two ways to build it

| | Rebuild in Go and Datastar | Keep this app (Next.js) |
|---|---|---|
| Work | All 31 pages and the rules, rewritten | Swap the data layer for Salesforce and add real sign-in |
| Meets January 20 | Doubtful | More likely |
| Requirements document | Matches its Go and Nix choices | Departs from them |
| Who can maintain it | Depends on who knows Go | Depends on who knows TypeScript |
| Portfolio app and real site | Two codebases | Parts carry across |

**Suggestion:** keep this app's code to launch, unless Jason wants Go. Sections 3 to 7 apply either way, except where they name Go.

## 3. Target setup

| Part | Choice | Notes |
|---|---|---|
| Server | Go serving HTML, or Next.js | See section 2 |
| Page updates (Go only) | [Datastar](https://github.com/starfederation/datastar-go) | The server sends page changes to the browser over server-sent events (a one-way live stream). Pin a release on day one. |
| Records | Salesforce REST API | Signs in as a dedicated integration user with no screen access, using the [client credentials flow](https://developer.salesforce.com/docs/platform/api-rest/guide/intro-oauth-and-connected-apps.html) through an External Client App |
| App data | PostgreSQL or SQLite (Turso can stay), or Salesforce custom objects | Chat, notifications, follows, page versions, sessions, cache |
| Files | Object storage, or Salesforce Files | Today they sit in the app database and clear after a day |
| Builds | Nix | Salesforce tools already load from a Nix flake in the club's `salesforce` repository |
| Hosting | To be agreed | Go needs a long-lived server (for example Fly.io, Render or Cloud Run) |
| Sign-in | Undecided | Google, Microsoft, emailed link or our own accounts |
| AI, alerts, email | Anthropic API, OneSignal, an email sending service | Same providers, plus email |

The server owns every access rule. The integration user can see far more than any one member, so each request must be filtered for the signed-in person.

### If rebuilding in Go

| Carries over | Rewritten |
|---|---|
| Rules in `src/lib` (sign-ups, waitlist, waivers, filters, Open to go, mentions, groups, membership) | All of them, in Go. Port each test file first and make it pass. |
| Screens, wording, colors, `globals.css` | Pages become Go templates. Keep Tailwind with its standalone tool, or ship the built CSS. |
| Help articles and club page text in `src/content` | Converted to data files |
| AI prompts and daily limits in `src/lib/ai` | Calls rewritten |
| Sample data in `src/db/seed.ts` | Becomes staging test records |

## 4. Data mapping

A proposal to check against staging before building. "Custom" means a custom object to find or create.

| App table | Home | Salesforce object | Gap to close |
|---|---|---|---|
| `members` | Salesforce | Contact, linked to a household account | Match each sign-in to one contact. Interests, levels, leader activities, directory privacy and emergency contact need fields. |
| Membership status | Salesforce | Opportunity (each DonorBox donation) | Confirm how the expiry date is worked out |
| `events` | Salesforce | The club's existing event object | Activity, level, route, capacity, co-leaders, approval status |
| `registrations` | Salesforce | The club's existing registration object | Waitlist order, leader's note, waiver |
| (waivers, held on `registrations`) | Salesforce | Custom, with a signed copy as a File | Version of wording, signer, time, guardian. Needs legal review. |
| `applications` | Salesforce | DonorBox creates the contact | May not be needed |
| `groupMembers` | Salesforce | Existing activity groups | Check that people without a paid login can belong |
| `openings`, `leaderCalls`, `goalVolunteers` | Salesforce or app database | Custom | Probably new |
| `posts` | To be agreed | Existing activity group posts, or the app database | Same check as groups |
| `uploads` | File storage | None, or Salesforce Files | Virus scanning and size limits |
| `notifications`, `follows`, `pageVersions`, `aiCalls` | App database | None | Keep page versions permanently |

School pages are generated from Salesforce records, and directors now edit their own. Read and write those records rather than copying the text.

## 5. Sign-in and access

1. Verify the person with whichever sign-in the club chooses.
2. Find the one contact with that verified email. If there are none or several, stop and send it to staff.
3. Read membership status. Lapsed members lose member access.
4. Read roles (officer, group head, trip leader) from Salesforce. No role switcher in the member site.
5. Apply these rules on every request and every live stream:

| Data | Who sees it |
|---|---|
| Members-only events | Members |
| Rosters, contact and emergency details | That trip's leaders and group head |
| Group chat | Group members, the group head, officers |
| A tagged message | The person tagged |
| Hidden members | Not listed, not taggable |

6. Before real data: test that each role cannot reach what it shouldn't, and log views of contact and waiver details.

Salesforce keeps both a contact and a user record for members today. Find out what depends on the user record before members stop having one.

## 6. What moves, and what has to keep working

No big migration: members, events, schools and waivers stay where they are.

| Item | Work | Watch for |
|---|---|---|
| Member email addresses | Find duplicates and blanks in staging and fix them | Blocks sign-in |
| Joining and renewing | DonorBox already creates contact records. Find the exact call and mock it in staging. | New members must be able to sign in |
| Other automation | List what runs inside Salesforce (approvals, emails) | Some may assume the current screens |
| Current site pages | Rebuild help articles, board minutes, newsletters and resources | Board minutes may be restricted |
| Old `/s/...` addresses | Redirect to new pages | Shared links break without this |

## 7. Steps and checkpoints

A missed checkpoint triggers the fallback.

| By | Work | Checkpoint |
|---|---|---|
| Dec 30 | Staging access; answers on billable logins and the cancel date | **Go or no-go** |
| Jan 3 | Proof of concept: sign in, list events from staging, write one sign-up back | **Choose Go or this app** |
| Jan 10 | Sign-in, contact matching, access rules | Each role tested |
| Jan 17 | Events, sign-ups, waitlist, waivers, approvals | Club can run a trip end to end |
| Jan 20 | **Feature complete and infrastructure in place** | No new features after this |
| Jan 27 | Club testing, fixes, accessibility, phone and security checks | No open access problems |
| Jan 30 | **Live**, licenses cancelled | |

**Fallback:** keep the current member site, renewed on the shortest term available, and finish without a deadline.

The requirements ask the proof of concept to measure API calls, page load time and hours spent. Record all three.

**What could be cut to make January 20:** Open to go, five-year goals, partner events, page editing, plain-language search, help AI. The club decides; keep sign-in, events, sign-ups, waivers and approvals.

## 8. Limits and costs

| Item | What to check |
|---|---|
| Logins | What counts as billable, and whether an integration user avoids it |
| API requests | Salesforce caps them [per organization per 24 hours](https://developer.salesforce.com/docs/platform/salesforce-app-limits-cheatsheet/guide/salesforce-app-limits-platform-api.html). Cache reads, batch writes, and don't call Salesforce on every page refresh. |
| Integration user license | Some editions include [free API-only licenses](https://www.salesforceben.com/how-to-set-up-free-api-only-integration-users/). Check Company Information in Salesforce setup. |
| Salesforce terms | Confirm that one integration user may serve many members |
| Hosting, database, storage, email, AI, alerts | Price each before January 3 |
| Upkeep | Jason wants to be replaceable: document every change |

## 9. Open questions

Kept in one place: [QUESTIONS-FOR-JASON.md](QUESTIONS-FOR-JASON.md).
