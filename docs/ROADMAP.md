# Roadmap

**Target: go live Wednesday, January 20, 2027** as a Spokane Mountaineers branded version that the club can test with made-up member data. Replacing the member site with real members follows. How the app compares with the requirements is in [REQUIREMENTS-GAP.md](REQUIREMENTS-GAP.md). Section numbers refer to [SPEC.md](SPEC.md).

## Decisions (2026-12-22)

- **Sign-in:** Google, Microsoft, or an emailed link with no password.
- **Brand:** the club's name and logo. Board approval is being sought with the collaborator's help.
- **No real member records** until access control is proven. Testers' sign-in names and email addresses are the only real personal data.
- **Testers can still switch roles**, so they can try every part. This is assumed, not confirmed.

## Open decision

**Salesforce or the app's own database.** The requirements keep Salesforce as the system of record and replace only the website. The plan after January 20 assumes the records move into this app. Decide before real member data, because it changes how sign-in, access and importing work. A proof of concept against the Salesforce sandbox is the requirements' way to decide.

**Left open until there is a migration plan (2026-12-22).** The Salesforce renewal is **January 30, 2027**, and the club is expected to want the new site ready in time to drop it. That is 10 days after the January 20 launch, and data import is not in the plan before then. Still needed: the migration plan, and any notice period for cancelling.

## To January 20

| Week | Work | Done when |
|---|---|---|
| 1: Dec 23–29 | Ship the unfinished work. Fix deploys. Choose a look. | New features are live |
| 2: Dec 30–Jan 5 | Brand, real page text, sign-in | A tester can sign in all three ways |
| 3: Jan 6–12 | Access, permanent storage, AI and alerts | Nothing a tester adds disappears |
| 4: Jan 13–17 | Club testing | Feedback is sorted |
| Jan 18–20 | Fixes and launch. No new features. | Live |

### Week 1: foundations
- Commit the unfinished work, reset the live database, push.
- Decide how a collaborator's commits deploy: Vercel Pro, a public repository, or only the owner commits to `main`.
- Rebrand direction chosen: Green Ring. Get the logo file and colors from the webmaster.
- Ask the Board for written approval to use the name, logo, wording and photos. **Needed by Jan 12.**
- Start the accounts that take longest: a Google sign-in client, a Microsoft app registration, an email sending service and a web address the club controls (needed to send sign-in links).

### Week 2: brand and sign-in
- Put the Green Ring look live with the real logo. Replace invented page text with the club's, as approved.
- Update the "not affiliated" notices to say this is a test version.
- Google, Microsoft and emailed-link sign-in. Only invited testers can get in past the public pages.
- Terms acceptance at first sign-in, and a privacy page.
- Missing public pages: 100 years, privacy, wildfire relief, Slack.

### Week 3: access and keeping data
- Access control tied to the signed-in account, including who may switch roles and manage officers.
- Keep pictures, files, chat, notifications and page versions permanently, with file storage and backups.
- Reporting and removing messages, including visitors'.
- Turn on the real AI (API key) and phone alerts (OneSignal keys), and test both.
- Leaders are listed under "Who's going".
- Apply link and active setting on school pages.

### Week 4: club testing
- A short test script for officers, leaders and members.
- Security check: follow up with Robert Hule on the Oracle Slack (AI-build-ship channel). He offered an external attack surface scan (a check of what outsiders can reach and probe) at no cost, and can offer deep scanning and penetration testing (a simulated attack) if needed.
- Accessibility check and phone check.
- Record what testers report, and fix what blocks them.

## Needs from others

| Need | From | By |
|---|---|---|
| Logo file and colors | Webmaster | Dec 28 |
| Web address for the site and sign-in email | Webmaster | Dec 30 |
| Accounts and keys (Google, Microsoft, email, AI, OneSignal) | Taresa | Dec 30 to Jan 6 |
| Written Board approval | Collaborator and Board | Jan 12 |
| Testers | Collaborator | Jan 13 |

## Risks

- **Board approval is late.** Launch with the current wording and look.
- **Holidays** shorten weeks 1 and 2.
- **Sign-in setup** depends on outside accounts and a web address. Google alone is the fallback.

## After January 20

A suggested order, with no dates.

### 1. Safe for real members
- Legal and insurer review of the waiver wording, e-signature, minors and how long records are kept.
- An audit log for waivers, roster views, leader changes, approvals and AI-assisted actions.
- A way for members to opt out of AI features.
- Editing contact details. Who may edit which pages, granted and revoked with a log.

### 2. Move the club over
- Import members, events, documents and past waivers from the current system.
- Dues and renewals synced from DonorBox, with reminders. Joining through DonorBox.
- Household linking, category checks and delinquent status. Access ends when a membership lapses.
- Officer seats with start and end dates and the bylaws' eligibility rules. Elections, meeting notices and quorum.
- A leadership page and roster built from real records.
- Real files (bylaws, forms, newsletters) and nonprofit filings. Editing documents and remaining pages, with a photo library.
- Staff reports, unless they stay in Salesforce.
- Online forms: reimbursements, minor consent, dog permission.
- Redirects from old `/s/...` addresses, and a sitemap.

### 3. Run trips
- **Waivers (4.6):** guardian signature online, versioned templates, signing on the leader's phone, AI reading of paper waivers, attendance, reports, offline rosters and an installable app.
- **Safety (4.15):** trip plans and "back safely" check-in, incident and concern reporting, conditions and weather.
- **Notifications (4.8):** missing-waiver alerts, email and text, "notify me when" rules, per-group settings, quiet hours and digests.
- **Events:** repeating events, plus-ones, carpools and parking (4.19), calendar feeds, richer availability and invitations (4.7).

### 4. Train and qualify
- **Schools (4.9):** applications, fees, cohorts, waiting lists, instructors, attendance, requirements and graduation.
- **Ratings (4.4, 4.5):** editable difficulty scales, endorsements, warn-only qualification checks, leader pipeline (4.12).

### 5. Grow the community
- Feedback (4.18), trip reports and GPX export (4.20), share previews and QR codes (4.17).
- Committee spaces, polls and likes, editable goals and volunteer follow-up.
- Gear swap (4.10), gear lists (4.14), library loans, Chalet booking.
- Partner events checked on a schedule and updated when they change.
- More AI help (4.11, see [AI.md](AI.md)) and the remaining role badges (4.13).
