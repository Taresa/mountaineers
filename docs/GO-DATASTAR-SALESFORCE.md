# Converting to Go, Datastar and Salesforce

Written 2026-12-22. A plan, not a record of work: none of it is built or tried.

**Targets:** all infrastructure in place and feature complete on **Wednesday, January 20, 2027**; data migrated and live on **Saturday, January 30, 2027**, the Salesforce renewal date.

## 1. Summary

- **This is a rewrite.** The app has 31 pages, 14 database tables and its server logic in Next.js and TypeScript. None of that code runs in Go. The rules, screens, wording and test cases carry over.
- **Salesforce holds the club's records.** The Go app reads and writes them. Fast-changing app data stays in the app's own database (section 4).
- **The dates are very tight.** About four weeks to feature complete, over the holidays, before the sandbox has been looked at. Section 7 sets checkpoints and a fallback.
- **Real member data arrives on January 30.** Sign-in and access rules must be proven first. Today anyone can switch roles.

### Decide first

| Question | Why it matters |
|---|---|
| What exactly renews on January 30: the whole Salesforce contract, or the member-site (Experience Cloud) licenses? | With Salesforce as the backend, the records can't leave. The member-site licenses might, since members would sign in to the Go app instead. This is unconfirmed. |
| What has to be migrated? | If records stay in Salesforce, the move is mostly old discussions, files and page text out of the member site. |
| Is there a cancellation notice period? | It may fall before January 30. |
| Who can give sandbox access, and when? | Nothing in Salesforce can start without it. A sandbox is a test copy of Salesforce. |

## 2. Target setup

| Part | Choice | Notes |
|---|---|---|
| Server | Go, serving HTML | Standard library routing and templates are enough to start. |
| Page updates | [Datastar](https://github.com/starfederation/datastar-go) | The server sends page changes to the browser over server-sent events (a one-way live stream). Pin a release on day one. |
| Records | Salesforce REST API | Signs in as a dedicated integration user with no screen access, using the [client credentials flow](https://developer.salesforce.com/docs/platform/api-rest/guide/intro-oauth-and-connected-apps.html) through an External Client App. |
| App data | PostgreSQL or SQLite (Turso can stay) | Chat, notifications, follows, page versions, sessions, cache. |
| Files | Object storage, or Salesforce Files | Decide from size and cost. Today they sit in the database and clear after a day. |
| Builds | Nix | Asked for by the requirements: the same build on every computer. |
| Hosting | A host that runs a long-lived server (for example Fly.io, Render or Cloud Run) | A recommendation. Live streams suit this better than Vercel's short-lived functions. |
| Sign-in | Google, Microsoft, emailed link | No passwords. |
| AI, alerts, email | Anthropic API, OneSignal, an email sending service | Same providers, plus email. |

The server owns every access rule. The integration user can see far more than any one member, so each request must be filtered for the signed-in person.

## 3. What carries over

| Carries over | Rewritten |
|---|---|
| Rules in `src/lib` (sign-ups, waitlist, waivers, filters, Open to go, mentions, groups, membership) | All of them, in Go. Port each test file first and make it pass. |
| Screens, wording, Green Ring colors, `globals.css` | Pages become Go templates. Keep Tailwind with its standalone tool, or ship the built CSS. |
| Help articles and club page text in `src/content` | Converted to data files |
| AI prompts and daily limits in `src/lib/ai` | Calls rewritten |
| Sample data in `src/db/seed.ts` | Becomes sandbox test records |

## 4. Data mapping

A proposal. The club's Salesforce may already use different objects and custom fields; inspect the sandbox before building. "Custom" means a custom object to find or create.

| App table | Home | Salesforce object | Gap to close |
|---|---|---|---|
| `members` | Salesforce | Contact, plus membership records | Match each sign-in to one Contact. Interests, levels, leader activities and directory privacy need fields. Emergency contact too. |
| `events` | Salesforce | Campaign, or the club's existing event object | Activity, level, route, capacity, co-leaders, approval status |
| `registrations` | Salesforce | CampaignMember, or existing registration object | Waitlist order, leader's note, waiver |
| (waivers, held on `registrations`) | Salesforce | Custom, with a signed copy as a File | Version of wording, signer, time, guardian. Needs legal review. |
| `applications` | Salesforce | Lead or custom | Approval creates the Contact |
| `groupMembers` | Salesforce | Custom, or existing Chatter group membership | Chatter membership may not suit people with no Salesforce user |
| `openings` | Salesforce | Custom | Probably new |
| `leaderCalls` | Salesforce | Custom, or Task | Probably new |
| `goalVolunteers` | Salesforce | Custom | Probably new |
| `posts` | App database | None | Old Chatter posts are imported once (section 6) |
| `uploads` | File storage | None, or Salesforce Files | Virus scanning and size limits |
| `notifications` | App database | None | |
| `follows` | App database | None | |
| `pageVersions` | App database | None | Keep permanently |
| `aiCalls` | App database | None | |

School pages are generated from Salesforce records today. Read those records rather than copying the text.

## 5. Sign-in and access

1. Verify the person through Google, Microsoft or an emailed link.
2. Find the one Contact with that verified email. If there are none or several, stop and send it to staff.
3. Read membership status. Lapsed members lose member access.
4. Read roles (officer, group head, trip leader) from Salesforce. Remove the role switcher from production.
5. Apply these rules on every request and every live stream:

| Data | Who sees it |
|---|---|
| Members-only events | Members |
| Rosters, contact and emergency details | That trip's leaders and group head |
| Group chat | Group members, the group head, officers |
| A tagged message | The person tagged |
| Hidden members | Not listed, not taggable |

6. Before real data: test that each role cannot reach what it shouldn't, and log views of contact and waiver details.

## 6. Data migration

| What | How | Watch for |
|---|---|---|
| Members, memberships, events, schools | Stay in Salesforce. Add missing fields. Clean up duplicate or missing emails, which would block sign-in. | Email cleanup can take weeks |
| Chatter posts and group files | Export through the API into the app database and file storage | Do it before member-site access ends |
| Past waivers | Import as files linked to the Contact | Retention rules |
| Page text and documents | Copy by hand | Board minutes are confidential to directors |
| Old `/s/...` addresses | Redirect to new pages | Shared links break without this |

Rehearse the whole migration on the sandbox, count records on both sides, and take a full backup before the real run.

## 7. Steps and checkpoints

Work runs in this order. A missed checkpoint triggers the fallback.

| By | Work | Checkpoint |
|---|---|---|
| Dec 30 | Sandbox access, integration user, accounts for sign-in and email, host and address | **Go or no-go.** No sandbox means no Salesforce launch on these dates. |
| Jan 3 | Proof of concept: sign in, list events from the sandbox, write one sign-up back | **Go or no-go** on the rewrite |
| Jan 8 | Sign-in, Contact matching, access rules | Each role tested |
| Jan 13 | Events, sign-ups, waitlist, waivers, approvals | Club can run a trip end to end |
| Jan 17 | Remaining pages, chat, tagging, notifications, AI, alerts, migration rehearsal | Rehearsal counts match |
| Jan 20 | **Feature complete and infrastructure in place** | No new features after this |
| Jan 21–27 | Club testing, fixes, accessibility and phone checks, security review | No open access problems |
| Jan 28–29 | Back up, freeze changes, migrate | Counts match |
| Jan 30 | **Live** | |

**Fallback:** keep the current member site, renewed on the shortest term available, and finish the conversion without a deadline. Find out by December 30 what short term Salesforce offers.

The requirements ask the proof of concept to measure API calls, page load time, and hours spent. Record all three; they decide the go or no-go.

**What could be cut to make January 20:** Open to go, five-year goals, partner events, page editing, plain-language search, help AI. The club decides; keep sign-in, events, sign-ups, waivers and approvals.

## 8. Limits and costs

| Item | What to check |
|---|---|
| API requests | Salesforce caps them [per organization per 24 hours](https://developer.salesforce.com/docs/platform/salesforce-app-limits-cheatsheet/guide/salesforce-app-limits-platform-api.html). Cache reads, batch writes, and don't call Salesforce on every page refresh. |
| Integration user license | Some editions include [free API-only licenses](https://www.salesforceben.com/how-to-set-up-free-api-only-integration-users/). Confirm for the club's edition. |
| Nonprofit pricing | Check what the club receives through Salesforce's nonprofit program |
| Hosting, database, storage, email, AI, alerts | Price each before January 3 |
| Upkeep | Two or three volunteers must be able to maintain Go and the Salesforce setup |

## 9. Questions for Jason

1. What renews on January 30, what does it cost, and what is the notice period and shortest term?
2. Who administers Salesforce, and when can we have a sandbox?
3. Which edition and licenses does the club have?
4. Which objects and custom fields hold events, sign-ups, memberships and schools?
5. Is there automation (approval processes, emails, DonorBox sync) that runs inside Salesforce and must keep working?
6. Which old posts and files must carry over?
7. Do chairs approve in the new app or in Salesforce?
8. Who maintains this after launch?
