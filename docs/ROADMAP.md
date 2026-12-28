# Roadmap

Updated 2026-12-27.

## Decision, December 27

**This app stays a demo prototype. The real member site is built in the Spokane Mountaineers GitHub organization.** This app is not converted or connected to Salesforce. It keeps made-up data, the role switcher and its own invented name.

The dates, decisions, questions and weekly plan below describe the real site. They were written on December 24, when this app was still a candidate for it, and are kept here until they move to the club's repositories. "After launch" doubles as a list of ideas for the demo.

**Targets:** infrastructure in place and feature complete on **Wednesday, January 20, 2027**; live for members on **Saturday, January 30**, when the club wants to cancel its Salesforce member licenses. How the app compares with the requirements is in [REQUIREMENTS-GAP.md](REQUIREMENTS-GAP.md). Section numbers refer to [SPEC.md](SPEC.md). The technical plan is in [GO-DATASTAR-SALESFORCE.md](GO-DATASTAR-SALESFORCE.md), and open questions are in [QUESTIONS-FOR-JASON.md](QUESTIONS-FOR-JASON.md).

## Decided

- **Salesforce stays as the database.** It is free to the club as a nonprofit. A new front end calls it, so there is no big data migration.
- **What we replace is the paid member sign-in**, about $16,000 a year.
- **Brand:** the club's [style guide](https://docs.spokanemountaineers.org/brand/style-guide/), for the real site. This demo has its own invented brand.
- **A proof of concept is built against Salesforce staging** (the test copy).
- **Taresa is product manager for Website 2.0:** user acceptance testing and feedback from each role. Testers come from the Website Testing and Feedback activity group.
- **Every change comes with documentation.**
- **The real site uses Go and Datastar** (December 27).

## Not decided

| Question | Why it matters | Needed by |
|---|---|---|
| Do calls from our own front end still use paid logins? | If they do, the plan saves nothing | Dec 30 |
| Is January 30 the last day to cancel, and what is the shortest renewal if we miss it? | Sets the real deadline and the fallback. January 30 is a Saturday. | Dec 30 |
| Sign-in: Google, Microsoft, emailed link, or our own accounts? | Accounts take time to set up | Jan 3 |

## Two apps

- **This prototype** (this repository) stays on made-up data, keeps the role switcher and remains a portfolio piece.
- **The member site** (the club's repositories) signs people in for real and reads Salesforce.

**Never connect this prototype to Salesforce.** Anyone can switch roles in it, and staging may hold copies of real member records.

## To January 30

| When | Work | Done when |
|---|---|---|
| Dec 24–30 | Staging access, send questions, find out about billable logins | Both Dec 30 answers are in |
| Dec 31–Jan 3 | Proof of concept in Go and Datastar: sign in, list events from staging, write one sign-up back | It runs against staging |
| Jan 4–10 | Real sign-in, matching each person to their contact record, access rules | Each role tested |
| **Jan 11** | **Jason's Website 2.0 session for members** | A demo is ready |
| Jan 11–17 | Events, sign-ups, waitlist, waivers, approvals, the pages members use today | The club can run a trip end to end |
| Jan 18–20 | Remaining pages, DonorBox joining, AI and alerts | **Feature complete** |
| Jan 21–27 | Club testing, fixes, accessibility, phone and security checks | No open access problems |
| Jan 28–29 | Freeze changes, back up, final checks, switch over | Members can sign in |
| Jan 30 | **Live**, licenses cancelled | |

The January 11 demo can be this prototype if the proof of concept isn't ready. Say it uses made-up data.

### Keep what the current site now does

Jason has added these recently, so members will expect them. Each needs checking against this app.

- School directors edit their own school pages, and registration links appear on the opening date.
- The secretary publishes board minutes.
- Help articles that staff can write and publish.
- The club newsletter (Kinney) and member resources, readable without downloading.
- A calendar that works well on a phone. The current one is the main complaint.

### Before real members

- Sign-in and access rules tested for every role, with no role switcher.
- Legal and insurer review of waiver wording, e-signature, minors and record keeping.
- A log of who viewed contact and waiver details, and of approvals and leader changes.
- Email addresses cleaned up, since sign-in depends on them.
- Permanent storage for files and messages, with backups.
- A security check. Robert Hule, on the Oracle Slack (AI-build-ship channel), offered an external attack surface scan (a check of what outsiders can reach) at no cost, and deep scanning or penetration testing (a simulated attack) if needed.

## Needs from others

| Need | From | By |
|---|---|---|
| Admin access to staging (instructions emailed Dec 23) | Jason | Dec 28 |
| Answers on billable logins and the cancel date | Jason | Dec 30 |
| Web address for the site and sign-in email | Jason | Jan 3 |
| Accounts for sign-in, email, hosting, AI and alerts | To be agreed | Jan 3 |
| Board approval for name, logo and wording, if needed | Jason and Board | Jan 12 |
| Testers | Website Testing and Feedback group | Jan 21 |

## Risks

- **About four weeks, over the holidays.** Decide what can wait before January 4, not on January 19.
- **Paid logins still apply.** Stop and rethink before building more.
- **Not ready by January 30.** Renew for the shortest term and finish without a deadline.
- **A staging refresh overwrites work.** Jason has custom work there. Keep ours in the repository.

## After launch

A suggested order, with no dates.

### 1. Membership
- Renewal reminders, household linking, category checks and delinquent status.
- Officer seats with start and end dates and the bylaws' eligibility rules. Elections, meeting notices and quorum.
- A leadership page and roster built from real records.
- Online forms: reimbursements, minor consent, dog permission.
- Redirects from old `/s/...` addresses, if not done at launch, and a sitemap.

### 2. Run trips
- **Waivers (4.6):** guardian signature online, versioned templates, signing on the leader's phone, AI reading of paper waivers, attendance, reports, offline rosters and an installable app.
- **Safety (4.15):** trip plans and "back safely" check-in, incident and concern reporting, conditions and weather.
- **Reminders:** the day before a trip, a missing waiver and membership renewal. These need a scheduled job.
- **Notifications (4.8):** email and text, "notify me when" rules, per-group settings, quiet hours and digests.
- **Events:** repeating events, carpools (4.19), calendar feeds, richer availability and invitations (4.7).

### 3. Train and qualify
- **Schools (4.9):** applications, fees, cohorts, waiting lists, instructors, attendance, requirements and graduation.
- **Ratings (4.4, 4.5):** editable difficulty scales, endorsements, warn-only qualification checks, leader pipeline (4.12).

### 4. Grow the community
- Feedback (4.18), trip reports and GPX export (4.20), share previews and QR codes (4.17).
- Committee spaces, polls and likes, editable goals and volunteer follow-up.
- Gear swap (4.10), gear lists (4.14), library loans, cabin booking.
- Scanned historic newsletters made searchable.
- Partner events checked on a schedule and updated when they change.
- More AI help (4.11, see [AI.md](AI.md)) and the remaining role badges (4.13).
