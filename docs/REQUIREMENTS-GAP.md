# How the app differs from the requirements

Compares this app with [Member site frontend requirements](https://claude.ai/artifact/GmsazY5y7WZAGrGxug4C7E#full). The requirements are paraphrased here. If the two disagree about what is asked, the original wins.

**Last updated:** 2026-12-31. This app is now a demo only, under an invented club name, with no link to a real renewal page. The real site is built separately.

**Scope:** this records how the demo differs. It isn't the plan for the real site, which is built in the Spokane Mountaineers GitHub organization. These gaps are the source for issues to be written there, so the Salesforce details stay.

**Club issues:** numbers in the club's `member-site` repository, checked against its issues and code on 2026-12-28. Closed unless marked open. A closed issue usually means the club's site already has it, even where this demo doesn't. #191 to #215 were filed from this list and the demo on 2026-12-28.

**Status:** ✅ Met · 🟡 Partly · ❌ Missing · ⏸️ Left out on purpose · ➡️ Planned, either in the demo's [ideas list](ROADMAP.md) or for the real site

A ✅ means the prototype does it with made-up people and no sign-in. It does not mean it is ready for real members.

## The big differences

| Topic | Requirements | App today | Club issues |
|---|---|---|---|
| System of record | Salesforce keeps members, memberships, events, schools, approvals and cases. Only the website is replaced. | Its own database with sample data. **Open decision.** | #1, #6 |
| Payment | DonorBox | None in the app. | #108, #158 |
| Content and look | The club's real content and its Alpine Field Guide look | Invented content, name, mark and colors. Not the club's brand or Alpine Field Guide. | #5, #122 (open) |
| Sign-in | Real accounts | A role switcher. Google, Microsoft and emailed-link sign-in planned for the real site. | #27 (open), #36, #41, #42 (open) |

## Public pages

| Requirement | Status | Difference | Club issues |
|---|---|---|---|
| Content pages that non-technical staff can edit | 🟡 ➡️ | Officers can edit the resource pages that share one layout (mission, benefits, cabin, history and others) with version history. Home, leadership, documents, links and goals are still edited in code. No 100 years, privacy, wildfire relief or Slack pages (planned for the real site). No image library. | #84, #85, #99, #101 |
| School pages built from records, with sections, apply link, active status | 🟡 | Officers can edit fields and sections. No apply link or active/inactive setting. | #8, #100 |
| Leadership page built from the live roster | ❌ ➡️ | A fixed, invented list | #87 |
| Public events showing only approved public fields | ✅ | A members-only event shows visitors nothing about it, including in link previews | #2, #9, #15 |
| Search titles and descriptions for every page | 🟡 | Public pages have their own, and member pages are marked not to be listed. No sitemap yet. | #90 |
| Old `/s/...` addresses redirect | ❌ ➡️ | Needed when this replaces the real site, not in this demo | #88, #89, #113 (open) |

## Accounts and sign-in

| Requirement | Status | Difference | Club issues |
|---|---|---|---|
| One login per Salesforce Contact | ❌ | No logins, no Salesforce | #39, #46 |
| Google or Microsoft sign-in, with a password or emailed link | ❌ ➡️ | Planned for the real site: Google, Microsoft or an emailed link. No passwords. | #36, #41, #42 (open) |
| Access ends when a membership lapses | ❌ ➡️ | A renewal date is shown but not enforced | #12, #109 (open) |
| Accept terms at first sign-in | 🟡 ➡️ | Accepted on the membership form only. Planned with sign-in. | #47 (open), #68 (open) |
| Join through DonorBox | ❌ ➡️ | An application form that officers review, with no payment | #108, #158 |
| Roles for chairs, directors, board, editors, staff | 🟡 | Visitor, member, trip leader, group leader and officer | #51, #52, #98 |

## Events, trips and approvals

| Requirement | Status | Difference | Club issues |
|---|---|---|---|
| Calendar filterable by activity | ✅ | Day, week and month views, color coded by activity group. Also filterable by organizer (the club or a partner). Shows upcoming events only. | #66 |
| Members submit trip and event requests | ✅ | Members ask on Open to go (activity, date, time, place, difficulty, note); the group leader passes it to the activity's leaders, who post the event. Meetings can't be requested. | #60 |
| Nine approval routes, and the leader can see the status | ✅ | All nine exist. The role switcher can act as group leader only for Hiking and Clubwide. | #50 (open), #61 |
| Approval publishes the event and notifies subscribers | ✅ | In the app. Phone alerts need OneSignal keys. No email. | #62, #78, #89 |
| Event page with leader, participants and sign-up | ✅ | A full event has a waitlist. Its leaders can change the order, and a freed spot goes to the next in line. | #13, #14, #139 |
| Leader is added as a participant and told of each sign-up | ✅ | Leaders and co-leaders are listed first under "Who's going". | #14, #60, #192 (open) |
| Members bring a guest (plus-one) | 🟡 | One per member per event. The guest takes a spot and signs from a private link the member copies; the app doesn't email it. Leaders can't yet limit or turn off guests, and no guest phone or membership status is collected. | #191 (open) |
| Discussion, trip reports and photos on each event | 🟡 ➡️ | Chat and pictures, cleared after a day. No trip reports (phase 5). | #67, #74, #119 |
| Participants follow an event's updates | ✅ | Messages, time or place changes and cancellations | #63, #65, #79 |

## Activity groups

| Requirement | Status | Difference | Club issues |
|---|---|---|---|
| A page per group with feed, member list and files | 🟡 | All nine, each with a description. Files can be searched by name. Messages and files are cleared after a day. No polls or likes. | #72, #76 (open) |
| Join and leave; Conservation stays automatic | ✅ | | #73 |
| Existing discussions and files carry over | ❌ ➡️ | Needs an export from Salesforce | #80 (open), #81 (open) |

## Member self-service

| Requirement | Status | Difference | Club issues |
|---|---|---|---|
| Update contact details and profile | 🟡 ➡️ | Profile, phone number and emergency contact. No email or address. Members can hide the number, and leaders can offer theirs on an event. An event number can be limited to people with a spot. Lapsed members can't reveal numbers, one account can reveal 10 a day, and owners see who asked. A help popup says what the real site would still need. Profile picture added. Members can set a display name; waivers, leader rosters and applications still show the full name. Opened from your picture in the header. | #45, #95, #96 (open) |
| Past events on profiles (not in the requirements) | ✅ | Each profile lists finished events with activity, difficulty and leader. Signed-in members see each other's, and each event can be hidden. People who left the directory have a profile only they can see. History is sample data, and being signed up counts as having gone. | None |
| School badges on profiles (not in the requirements) | 🟡 | Round patches with the school and year finished, each of which can be hidden. The records are sample data in the code; nothing in the app records a graduation. | None |
| Membership status, expiry and a renew link | 🟡 | Current or lapsed, and the date. The renew link opens a demo page that adds a year and takes no payment. | #12, #44, #96 (open), #109 (open) |
| Member documents, resources, discounts | ✅ | Sample text | #85, #94 |
| Activity feed and notifications | 🟡 | A notifications list, with a switch for each kind. New events that match a profile, school applications opening and elections. No combined feed and no reminders. | #78, #79, #138, #195 (open) |
| School applications | 🟡 | Members apply with their profile details and the school's leader or an officer answers. No fees, waiting list, prerequisites check or attendance. | #8, #196 (open) |
| School dates, meeting times, leader and handbook | 🟡 | Sample schedules and handbooks kept in the code. Meetings show on the events list and calendar. | #8, #94 |
| Election announcements | 🟡 | Officers announce a date. No voting in the app. | #75, #194 (open) |

## Help and support

| Requirement | Status | Difference | Club issues |
|---|---|---|---|
| Help center with step-by-step articles | ✅ | Eleven articles about this app, plus answers that cite them. The AI answers were tested against real models on December 24. | #91, #102, #122 (open) |
| Support requests with attachments, replies and email | ⏸️ | Salesforce or email already handles cases | #92, #93, #142 |

## Editor and admin tools

| Requirement | Status | Difference | Club issues |
|---|---|---|---|
| Restricted visual editor, images from the photo library | 🟡 | Fixed fields for headings, paragraphs, bullets and links. No formatting toolbar, images or photo library. | #99 |
| Club roster: committees, seats, terms, renewals | 🟡 ➡️ | Group and trip leaders only | #50 (open), #97 |
| School pages with version history | 🟡 | History lasts a day. No images. | #100 |
| Board minutes | ⏸️ | The bylaws make minutes confidential to directors, and the requirement names no audience | #94, #103 |
| Help articles with version history | ❌ ➡️ | Edited in code | #102 |
| Grant and revoke editing rights, with an audit log | ❌ ➡️ | Every officer can edit | #55, #56, #57 (open), #98 |
| Staff reports | ❌ ➡️ | The requirements say these could stay in Salesforce | #152 (open) |

## Non-functional

| Requirement | Status | Difference | Club issues |
|---|---|---|---|
| Same visibility rules as Salesforce | 🟡 | Checked on the server, but anyone can switch roles. Not compared with Salesforce. | #15, #49 (open), #52 |
| Audit trail for edits and approvals | ❌ ➡️ | Page versions record who saved, for a day | #54, #55, #56, #57 (open) |
| Stays within Salesforce API limits | ❌ | No Salesforce connection | #17, #69, #106 |
| Works on phones, accessible, club's look | 🟡 ➡️ | No sideways scrolling at phone width on the pages checked. No accessibility audit. The demo's own look, not the club's. | #5, #193 (open) |
| Reproducible builds and a staging site on the Salesforce sandbox | 🟡 | Locked package versions. No staging or sandbox. | #4, #16, #110 (open) |
| Two or three volunteers can maintain it | ✅ | Setup and deploy are documented. Untested with volunteers. | #20, closed without the test |

## What goes away

Community licenses and Experience Builder publishing would go only if the real site were replaced. Nothing here depends on them. Club issues: #18, #114 (open).

## Proof of concept

The requirements' second tab asks for a narrow build against the Salesforce sandbox to decide whether to go ahead. **This app is not that proof of concept.**

| Asked for | This app | Club issues |
|---|---|---|
| Go server, Datastar frontend, built with Nix | Next.js | #4 |
| Data from the Salesforce sandbox, one sign-up written back | No Salesforce | #6, #14 |
| Google and emailed-link sign-in matched to a Contact | No sign-in | #10, #11 |
| Measure API calls, page load, attribution and hours | Not measured | #17 |
| License and cost research | Not done | #18 |

## Open questions from the requirements

| Question | What the app assumes | Club issues |
|---|---|---|
| Keep member-to-member messages, or move to Slack? | Neither. No direct messages. | #123 (open) |
| Do members need reports? | Still open. Assumed no. | #152 (open) |
| Do chairs approve on the new site or in Salesforce? | On this site | #19, #61 |
| What do "All Events" and "Event Requests" show today? | Not known | None |

## In the app but not asked for

Online trip waivers, tagging people in chats, plain-language search, Open to go, five-year goals, events from partner organizations, guest registration, a membership application form, a Get involved page on ways to help run the club, a header search for pages, people and upcoming events, and control over what shows on your own profile (names link to profiles; visitors see only name, photo and club roles), and a page of draft difficulty level definitions, linked from each rated event and wherever a level is chosen.
