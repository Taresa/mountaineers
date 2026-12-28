# Spokane Mountaineers App: Product Spec (Draft v0.4)

Status: draft. Based on a read-only review of the current member site (spokanemountaineers.org/s/) on 2026-12-20/21, including all 17 school and seminar pages, plus web research on difficulty rating systems and OneSignal.

**Prototype:** a small part of this spec is built (events, sign-ups, filtering, profiles, membership form). See section 0 of `HANDOFF.md`.

Purpose: define an AI-enabled replacement for the current Salesforce Experience Cloud site, plus new capabilities: **consistent search and filtering, event duplication, activity-type ratings and qualifications, waivers with a leader roster, availability matching, OneSignal notifications, and a gear swap marketplace.**

Changes from v0.1: qualification checks are **warn-only** (decided); waiver workflow, roster view, duplicate event, filtering, OneSignal, gear swap and per-activity rating scales added; all school pages reviewed.

Changes in v0.3: approval-only attendance; standardized gear lists (13 Essentials); leader directory in the app (replacing the spreadsheet); waiver section rewritten from the actual Trip waiver and Leader/Activity Guide; club-editable difficulty scales; role badges and icons; specific phone-filter defects; "Notify me when" subscriptions; a list of further improvement ideas (4.15). Club documents on Member Resources were reviewed (Appendix D lists what was and wasn't read).

Changes in v0.4: **online signing is the main waiver route**, with on-device signing at the activity, a paper option that is photographed and read by AI (with human review), a reporting view for club leadership, and import of past waiver records; **today's process corrected** (paper signed at the event, photographed and emailed to the secretary, who types it into a spreadsheet); **school requirement tracking** with multiple instructors per school, "counts toward" matching and logging of outside trail work; **any leader can make an event approval-only**; **activity group leaders edit difficulty scales with no Board approval**; **badges decided** (🧭 activity leader, 🎖️ officer, 🛡️ shield activity group leader) plus **interest icons**; **plus-ones**, **carpool and parking** on the RSVP; **share** controls; **event feedback**; the **bylaws review** and a membership model (4.16); trip-report export and the AllTrails research (4.20).

## 1. Background

The club (about 1,075 clubwide members, 100+ years old) runs on a Salesforce Experience Cloud site. Chatter provides feeds, groups and DMs. Events go through a Salesforce approval process. School pages are generated from Salesforce records and edited by directors under Manage > School pages. Dues are handled in Donorbox. Slack is used alongside for carpools and logistics.

Pain points to address (to be validated with members and leaders):
- **Filtering is inconsistent** between the desktop site and the phone view when searching for events. Members get different results or different controls depending on device.
- Event discovery is a calendar plus a feed; there is no way to ask "what's right for me this weekend?"
- Nothing records what a member can safely do. Leaders rely on a free-text "Event Pre-Requisites" field and personal knowledge.
- Leaders have no view of demand. They post a trip and hope people sign up.
- Leaders re-enter events from scratch to repeat a hike.
- Paperwork (waivers, incident forms) lives in PDFs; there is no record per trip of who has signed.
- The Chalet is booked by creating a fake event.
- Gear swapping happens in a Chatter group (about 57 members) with no structure.

## 2. Goals and non-goals

Goals
1. Make it easy to find and join activities that fit a member's ability and schedule, with identical filtering on every device.
2. Give leaders a lightweight way to confirm that a member can handle a given trip, and warn everyone when there's a mismatch.
3. Let leaders see member availability and convert it into trips.
4. Make every trip waiver-complete, online or in person, and show the status to the member and the leader.
5. Notify the right people at the right time (OneSignal).
6. Keep the existing club workflows (approval, schools, groups, paperwork) working.
7. Use AI to reduce effort, never to make safety decisions.

Non-goals (v1)
- Payment processing for dues or gear sales (dues stay in Donorbox; marketplace payments happen off-platform).
- Replacing Slack.
- Autonomous AI approval of events, qualifications or waivers.

## 3. Users and roles

| Role | Description |
|---|---|
| Member | Browses, RSVPs, signs waivers, sets qualifications and availability, lists gear. |
| Leader | Proposes, duplicates and runs trips; endorses qualifications; sees availability, roster and waiver status. |
| Leader in training | Working toward full leader status through mentored co-leads (see 4.12). |
| Trip coordinator | A contact person for an activity's logistics; not responsible for leadership (per the Leader/Activity Guide). |
| Instructor | Teaches in a school or seminar; has the same responsibilities as a leader. |
| Activity group leader (activity chair) | Leads an activity group or committee. Approves events and leaders for that group (the current "Approval Queue"), edits that group's difficulty scales and gear lists, and manages its leader pipeline. |
| Officer / Board member | President, Vice-President, Secretary, Treasurer and directors (see 4.16). The Secretary currently receives and records waivers. |
| School director | Runs a school: applications, acceptance, cohort. |
| Group manager | Manages group membership and join requests. |
| Chalet chair | Manages Chalet bookings and access codes. |
| Admin (Web Dev Team) | Users, roles, content, waivers, rating scales, support. |
| Minor | A member under 18; needs a guardian link and guardian waiver signature. |

## 4. Feature areas

### 4.1 Carried over from the current site

| Area | Requirements |
|---|---|
| Accounts | Sign in with email/password, Google, Microsoft. Profile with privacy controls. Membership status and end date (synced from Donorbox). |
| Activity groups | Public and private groups (activity groups, committees, per-year school cohorts). Join requests, manager approval, group feed. |
| Events | Fields: name, start/end, activity group, subtype (day trip, multi-day, social, etc.), leader(s), location, registration type (RSVP required or not), attendee limit, public flag, description, prerequisites. RSVP, participants list, per-event comments. |
| Event approval | Leader submits; the activity chair approves or rejects; approval history is visible. Approved events are announced to the group feed. |
| Feed and messaging | Group feeds (posts, polls, likes, comments, photo links), direct messages. |
| Resources | Forms and policy library with search; newsletter archive (Kinnikinnick PDFs); Chalet info; discounts; history; logo gear. Discount codes visible to members only. |
| Help | Searchable how-to guides, contact-support requests, "my requests". |
| Chalet booking | First-class booking calendar, not an event hack: availability, 10-guest overnight cap, chair approval, access-code release. |

### 4.2 NEW: Consistent search and filtering (desktop and phone)

Problem: filtering on the website and on a phone behaves differently when searching for events.

Requirements
1. **One filter model, one implementation.** A single filter definition (a schema shared by front end and back end) drives search on every surface: desktop, phone browser, installed app, calendar view, list view, and AI search. No separate mobile filter logic.
2. **Same fields everywhere:** date or date range, time of day, activity group and activity type, subtype, difficulty level (and "fits my level"), leader, location or distance, spots available, waiver or RSVP status (for example "my events"), cost.
3. **Same results everywhere.** Given the same filters, any device returns the same events in the same order. Responsive layout may change how the filters are shown (side panel on desktop, bottom sheet on phone), never which filters exist or how they behave.
4. **Filter state lives in the URL** (shareable and bookmarkable) and syncs to the member's saved filters.
5. **Saved filters and defaults.** Members can save a filter ("Easy hikes, weekends") and optionally subscribe to notifications for new matches.
6. **Applied-filter chips** are always visible, each removable, with a clear "reset".
7. **AI search translates to the same filter object.** "Easy snowshoe this Sunday with spots left" becomes visible chips the member can edit, so the AI path and the manual path are identical.
8. **Calendar and list use the same query.** Switching views never changes the result set.
9. **Test plan:** automated cross-device tests (desktop and phone viewports) assert identical results for a matrix of filter combinations. Treat any divergence as a release blocker.

**Observed defects to fix (reported by the club).** Desktop has the best filtering and searching today. On a phone:
1. Filters reset themselves.
2. After opening an event and going back to the results, the filters reset.
3. After going back, the sort order also resets.

These point to filter and sort state being held only in the page's memory, so any navigation or re-render loses it. The fix is the design above, plus these acceptance criteria, which must pass on desktop and phone viewports:
- Apply filters and a sort, open an event, press back (browser or in-app): the same filters, the same sort, the same page of results and the same scroll position.
- Reload the page, rotate the phone, or switch between list and calendar: filters and sort persist.
- Open a filtered link in a new tab or share it: the recipient sees the same results.
- Filters only reset when the member taps "Reset" (or "Clear all"), never implicitly.
- Sort has a visible, persistent control and is part of the saved state (and the URL).
- The back button from an event detail returns to the results, not the home page.
- The desktop experience is the reference: any filter available on desktop must exist on the phone with the same behavior.

Implementation note: keep filter and sort in the URL query string and in a client store that survives route changes, and restore scroll position on back navigation. Verify with automated end-to-end tests on a phone-sized viewport and on real devices.

### 4.3 Events: create, duplicate, series

- **Duplicate event.** A leader can duplicate any event they led (or co-led) in one action. The copy carries over: name, activity type, subtype, difficulty, description, gear list, prerequisites, location, attendee limit, registration type, waiver requirement. It does not carry over: date and time (leader picks), participants, comments, approval status. The copy starts as a draft and goes through normal approval. Optional: "duplicate to multiple dates" creates several drafts at once.
- **Series.** Recurring events (weekly Tuesday hikes) as a linked series with per-occurrence edits and per-occurrence RSVPs.
- **Templates.** Leaders can save an event as a template (for example "Mount Spokane snowshoe") and keep a personal library.
- **Event required level** and **waiver requirement** are fields on the event (see 4.5 and 4.6).
- **Approval-only attendance.** A leader can set an event's registration mode to **Open** (RSVP is accepted automatically until the limit) or **Approval required** (RSVPs are requests the leader approves). The setting is available when creating the event and when editing it. **Any leader who creates an event can make it approval-only**; no chair approval of that setting is needed.
  - Statuses: Requested, Approved, Declined, Waitlist, Cancelled. Only Approved attendees count against the limit.
  - The leader sees each requester's qualification status and any level warning, waiver status, past trips with the club, school history and the member's note, so they can decide (the Leader/Activity Guide says the leader has the final say and may interview a potential participant).
  - Approve, decline (with an optional message) and waitlist, one at a time or in bulk. Leaders can message a requester with a question.
  - Requesters are notified of the decision (4.8). A declined member can see why if the leader chose to say.
  - If the mode is switched on an event with existing attendees, existing RSVPs stay approved unless the leader changes them; the app asks the leader to confirm.
  - Co-leaders can approve; the event's primary leader and activity chair can override.
  - Applies equally to events created from availability matching (4.7).
- **Gear lists.** See 4.14.
- **Plus-ones, carpool and parking on the RSVP.** See 4.19.
- **Share.** Every event has a Share control. See 4.17.
- **Feedback.** Every event can receive feedback, anonymous or named. See 4.18.
- **Event creation assist (AI).** See 4.11.

### 4.4 NEW: Activity types, self-rating and interests

Members rate themselves, and state the kinds of excursions they want, for each activity type below. The first version includes everything the club currently runs.

| Activity type | Disciplines to rate separately |
|---|---|
| Hiking and backpacking | Day hiking, backpacking (overnight and multi-day), snowshoe |
| Scrambling | Off-trail and Class 3 to 4 scrambling |
| Climbing | Rock (top rope, sport lead, trad, multipitch), ice, alpine/mountaineering, aid |
| Biking | Mountain biking, gravel, road |
| Paddling | Flatwater, whitewater |
| Skiing | Resort, backcountry (ski and splitboard), Nordic if the club adds it |

For each discipline a member records:
- **Self-rated level** from that discipline's scale (4.5, Appendix C).
- **Comfort envelope (optional):** longest distance, most elevation gain, pack weight, longest day.
- **Interests:** which excursion types they want to be offered, for example day trip, overnight, summit, snowshoe, sunrise or evening, social, family-friendly, dog-friendly, carpool-friendly, skills practice.
- **Experience notes (optional)** and relevant training (school graduations, avalanche Level 1, wilderness first aid, and so on).

Ratings are per discipline because ability differs: someone can be a strong hiker and a beginner paddler.

**Difficulty scales are editable by activity group leaders.** The levels and criteria in Appendix C are only seed data.
- An admin screen lets the **leaders of an activity group** (and designated admins) add, rename, reorder, retire and re-describe levels for that group's disciplines, including the criteria text (distance, elevation gain, pace, technical terrain, pack weight, and so on) and an optional numeric threshold.
- Each change creates a new **version** with an effective date, an author, a reason and an audit entry. A preview shows which upcoming events and member ratings are affected.
- Events and member ratings reference a level by ID, not by text. Renaming a level updates it everywhere; removing a level requires mapping it to another. Past events keep the version in force when they were posted.
- **No Board approval is required** for scale changes. The audit log records every change, and an informational notice (not an approval step) can go to the Board and to members who rated themselves in that discipline.
- Optional per-discipline settings: whether a "fitness" axis is used, whether a pace modifier is used, and whether auto-suggested levels from GPX data (4.15) are enabled.

### 4.5 NEW: Qualifications and leader endorsement (warn-only)

Decision: **the qualification check only warns.** It never blocks an RSVP or an invitation.

**Concepts**
- **Self-declared level** (4.4).
- **Leader endorsement:** a leader who knows the member's ability checks a box confirming the member is capable of that discipline and level. It records the leader, discipline, level, how they know the member (led trip, school graduate, other), date and an optional note.
- **Evidence:** completed club trips and school graduations appear as supporting evidence on the profile. School completions can be recorded automatically (for example "Rock School graduate" supports top-rope climbing).
- **Status:** Self-declared, Endorsed, Stale (optional), Withdrawn.

**Warning behavior**
- When a member RSVPs to, or accepts an invitation to, an event whose required level is above their qualification:
  - The **attendee** sees a clear, non-blocking warning (for example "This hike is rated Strenuous. Your profile says Moderate. You can still sign up; the leader will see this note.") and can add a note.
  - The **leader** sees a flag on the participant in the roster and receives a notification (4.8).
- The leader can dismiss the flag, message the member, or remove the participant using their normal discretion.
- Warning text is advisory and shows the criteria for the level so the member can judge for themselves.

**Rules**
- Only users with the Leader role for that activity can endorse. A leader cannot endorse themselves.
- The app records endorsements; it never infers them. AI may not create or suggest an endorsement.
- A member can lower their own level at any time. An endorsement can be withdrawn by the endorsing leader or an activity chair, with an audit entry.
- Minors follow the same rules plus guardian consent.

**Privacy.** Qualification data is visible to the member, leaders of that activity and chairs. Other members see only what the member chooses to show.

### 4.6 NEW: Waivers and leader roster

Requirement: **every trip requires a waiver.** **Online signing in the app is the main route.** At the event the leader can also have people sign **on the leader's device**, or offer a **paper waiver** that the leader photographs, which AI reads into the app for the leader to confirm. The RSVP shows completion. Leaders get a roster with contact information and waiver status, and club leadership gets reports on who attended and who signed. Past waiver records can be imported.

**How it works today (corrected).** Waivers are signed on paper, in person, at the event. The leader photographs the signed sheet and sends the photo to the Secretary, who enters it into a spreadsheet by hand. There is no central, searchable record and no easy way for leadership to report on attendance or signatures. The Trip waiver on Member Resources is the only waiver the club has.

**Source document (reviewed).** The "Trip waiver" is on Member Resources (the Hiking Leaders Files area holds three other files and no waiver). It is a one-page **sign-in sheet**: the header records the event, date, **activity leader** and **activity coordinator**; the body is "Spokane Mountaineers Activity Release of Liability and Indemnity Agreement" with 11 numbered statements (assumption of risk, fitness certification, release and indemnification, medical treatment consent, binding on minors and others, a parent or guardian must sign for anyone under 18, personal responsibility, first aid notice); then a table with **printed name, signature (or parent/guardian for minors), and emergency phone number** per participant.

What the Leader/Activity Guide adds:
- Participants must read and sign before the trip, "no exceptions". An activity without a signed form is **not a sanctioned club activity**.
- The emergency number should not be the person's own number unless someone else will be there to take the call.
- The signed sheet goes to the club secretary within one week of the activity.
- Minors also need **Form 4** (consent for treatment of a minor, with medical history, medications, allergies, doctor and emergency contact). Dogs need **Form 9** (see the Dog policy: dogs only when the leader's announcement says so).
- Incidents go on **Form 5** (accident or incident report), **Form 6** (witness statement), and **Forms 8a and 8b** (first aid report and vital signs), reported to the President.

So the app must capture the same data the paper sheet does (signature, emergency phone, guardian signature) and replace the photograph-and-retype step with an automatic record that reaches the Secretary and leadership reporting.

The bylaws add that members sign a Membership Release when they pay dues (5.11), and that **guests of members and members' children must sign an Activity Release** and that a leader may require one of anyone (5.12). Guests added through a plus-one (4.19) therefore need their own waiver.

**Attendee flow (online)**
1. Member RSVPs "Attending".
2. The app shows the current waiver version for that event type, with the full text, a required read-and-acknowledge step, typed legal name and an affirmative checkbox. It also asks for an **emergency contact name and phone number** (prefilled from the profile, editable per trip, with the guidance that it shouldn't be the participant's own number). For a minor, a parent or guardian signs and Form 4 information is collected.
3. The signed waiver is stored with a timestamp, the waiver version, the event, the signer, the event's leader and coordinator, and technical metadata. A copy goes to the club secretary automatically (replacing the emailed sheet) and is retained under the club's retention policy.
4. The RSVP immediately shows **Waiver complete**, with date. If not complete, it shows **Waiver needed** with a button.
5. Reminders (push or email) go out before the event if the waiver is still missing.

**Leader flow at the event (three routes besides signing in advance)**
1. **Sign on the leader's device.** The leader opens the event's waiver screen and hands the phone or tablet to each person, who reads (or has already read) the waiver, enters or confirms their emergency phone, and signs with a finger or types their name with a confirmation. Several people can sign in a row on one device, and the screen locks to the signing view so people cannot see the roster. Works **offline** and syncs later. Each signature records the leader, time, device and method "signed on leader's device". Anyone with an account can sign in under their own profile; guests sign as a guest record.
2. **Paper option, photographed.** The leader can offer a paper waiver to anyone who hasn't signed online. The leader photographs the signed sheet in the app (guided capture: whole page, even light, no glare), and **AI reads the photo into structured data** (see below). The original photo is stored with the record.
3. **Manual check-off.** On the roster the leader can mark an attendee's waiver **Completed in person** (single tap), optionally with a note, and attach the paper photo. This records the leader, time and method, and can be reversed with an audit entry.

**AI reading of paper waiver photos (feasibility spike first)**
- A vision-capable model reads the photo and proposes: the header (event, date, activity leader, coordinator); for each row the printed name, whether a signature is present, and the emergency phone number.
- The app matches each name to an RSVP or member (fuzzy match, with a pick list for ambiguous names), pre-fills the roster and waiver status, and flags low-confidence reads (illegible handwriting, doubtful phone digits, missing signature, a row that doesn't match anyone).
- **A person must review and confirm** (the leader, and optionally the Secretary) before any waiver is marked complete. The model never decides that a signature is valid.
- Capture works offline and uploads later. Multiple photos per event are supported (more than one sheet).
- Privacy: photos contain names, signatures and phone numbers. Use a provider and settings that do not train on the data, restrict access, and apply the club's retention rules.
- Plan: build a prototype using real sample sheets (with permission, redacted for testing), measure error rates, then decide how much leaders can rely on it. If accuracy is too low, the leader falls back to manual check-off while the photo stays attached.
- The same reader is used for batch import of archived waiver photos (see below).

**Leader roster view** (for each event the leader leads)
- Everyone who should be coming: Attending, plus Waitlist shown separately.
- For each attendee: name, **contact information** (phone, email; emergency contact if the club collects it), qualification status and any warning flag, **waiver status** (Complete online, Complete in person, Missing), dietary or carpool notes if collected.
- Summary at the top: "9 attending, 7 waivers complete, 2 missing, 1 level warning."
- Filters and sort (missing waiver first), message-all and message-selected, export or print.
- Available offline on the leader's phone from the day before the event.
- Contact details are visible only to the event's leaders and chairs, from RSVP until a set number of days after the event, and every view is logged.

**Reporting for club leadership**
- Reports of who **attended** which events and who **signed** (and how: online, on leader's device, paper, imported), by event, activity group, leader, member, school and date range. Examples: waiver completion rate per event, members with no signature on file for a trip they attended, attendance history for a member, events with missing waivers.
- Attendance comes from the roster (leader confirms who actually showed up, including no-shows), not only from RSVPs.
- Export to CSV or XLSX and print; scheduled summaries to the Secretary and Board. Access is limited to roles that need it (Secretary, officers, activity group leaders for their own groups), and every report run is logged.
- This replaces the Secretary's hand-built spreadsheet. Incident reports (Forms 5, 6, 8a, 8b) can link to the event record.

**Import of past waiver records (required)**
- Admins can **bulk import** the Secretary's existing spreadsheet (CSV or XLSX): a column-mapping screen, validation, a dry run, an error report, and de-duplication so the same file can be imported again safely.
- Archived waiver photos or PDFs can be imported in batches through the same AI reader, with human review.
- People are matched to existing members by name and email where possible; others become **historic participant** records that can be linked later. Original event, date, leader and coordinator are preserved.
- Every imported record keeps its source (the spreadsheet row or the image) and is marked **imported**, not e-signed.
- Admin-only, with an audit log. Needed from the club: the spreadsheet layout and sample rows with identifying details removed, how far back it goes, and whether photographed waivers are archived anywhere.

**Waiver rules**
- Waiver text is versioned. A new version applies to future signatures; old signatures keep the version they signed.
- Minors: a guardian signs. Link a guardian account or capture guardian details and signature.
- Waiver per event, as decided. (Future option: an annual waiver. Not in scope unless the club decides it.)
- A leader can add a participant who has no account (guest) and record a waiver for them (signed on the leader's device, on paper, or by link). Plus-one guests (4.19) get the same.
- Legal review also covers on-device signing at the activity and the AI reading of paper waivers.
- Legal review before launch: electronic signature validity, minors, retention period, and whether the club's insurer has requirements. This spec does not provide legal advice.

### 4.7 NEW: Availability and trip matching

Goal: members post when they are free; leaders see demand and turn it into a trip.

**Built in the prototype ("Open to go"), which differs from the draft below:**
- A member posts an activity, a date and a time frame (morning, afternoon, evening, all day). Members see each other's names and add their own.
- At 5 people, the activity group leader presses a button that notifies the other leaders of that activity, in the app only. It is not automatic.
- Alerts go through OneSignal when its keys are set (4.8), with no sign-in: each browser is linked to the demo role it is viewing as.
- Not built: levels, distance, recurring availability, invitations, opting out, email.

**Member side**
- Post availability windows: date, time range (for example "Sun Dec 27, 1 to 5 pm"), activity types of interest, maximum level (defaults to their qualification), optional distance preference, and group-size or carpool notes.
- Recurring availability ("most Sunday afternoons").
- Edit or withdraw at any time. Windows expire automatically.
- Opt in to being contacted when a leader proposes a matching trip.

**Leader side**
- A demand view for a chosen date or range: counts of available members by time slot, activity and level (for example "10 available Sun 1 to 5 pm: 6 Easy and up, 4 Moderate and up").
- Drill into who is available, with qualification status, within members' privacy settings.
- Select some or all, **create a trip from the demand** (pre-filled event, or duplicate a past event), and invite them. Invitees accept or decline.
- Normal approval still applies. The waiver requirement applies to the resulting event.
- **Threshold alert:** when 10 members (configurable) have requested the same activity, day and time, notify leaders of that activity (see 4.8).

**Rules**
- Matching never blocks anyone; level mismatches show the warning in 4.5.
- Invitations respect the attendee limit. Members can mute leaders or opt out.
- Availability is visible only to leaders of the matching activity, only for members who opted in. No home address or exact location is exposed.

### 4.8 NEW: Notifications with OneSignal

OneSignal handles delivery (web push, mobile push, and optionally email and SMS). The app's backend decides who gets what and when.

**Notifications**

| Audience | Trigger | Channel |
|---|---|---|
| Leader | A member signs up for their event (and cancels, or joins the waitlist) | Push, digest option |
| Leader | An attendee has a level warning or is missing a waiver as the event nears | Push, in-app roster |
| Leader | **Threshold:** 10 members have requested the same activity, day and time and no matching event exists | Push |
| Leader | Event approved or rejected | Push, email |
| Leader | A member requests to attend an **approval-required** event | Push, email |
| Member | Their request to attend was approved, declined or waitlisted | Push, email |
| Member | Invitation to a trip created from their availability | Push |
| Member | Event changed or cancelled; waitlist promotion | Push, email |
| Member | Waiver missing before an event | Push, email |
| Member | A saved filter has a new matching event; school applications open (Backpack School filled within an hour last year) | Push, email |
| Group manager | New join request | Push |

**"Notify me when..." subscriptions (replaces email for every group post)**

Today, everyone receives an email for every post in every activity group they have joined. The app replaces this with member-controlled, interest-based notifications.
- **Per-group setting:** All posts, Only events that match my interests, Weekly digest, or Mute. The default for new members is "events that match my interests", not "all posts".
- **"Notify me when..." rules.** A member creates a rule from any filter or search (4.2) and picks the channel (push, email, or digest). Examples:
  - a new event is posted that matches my activity, level, days, distance or leader;
  - a spot opens on an event I'm waitlisted for;
  - a specific leader posts an event;
  - applications open for a school (for example Backpack School);
  - a gear listing matching my saved search is posted (4.10);
  - an event I'm attending changes or is cancelled (always on, can't be disabled).
- **Interests drive defaults.** The interests a member sets in 4.4 pre-fill suggested rules ("Notify me about Easy and Moderate snowshoes on weekends").
- **Controls:** quiet hours, a daily cap, batching into a digest, per-rule pause, and a one-tap unsubscribe in every email. A preferences screen shows every active rule in one place.
- **Group announcements** (as opposed to events) can still be sent by group managers to everyone, but are limited to a small number of high-priority posts, and members can opt out of non-critical ones.
- **Success measure:** fewer emails per member per month with equal or better event sign-ups.

**Threshold alert logic (owned by our backend)**
- Count distinct opted-in members whose availability overlaps the same activity, date and time slot. Optionally only count members at or above a level band.
- When the count reaches N (default 10, configurable per activity) and no proposed or approved event already covers that slot, send one notification to the leaders who opted in for that activity.
- De-duplicate: do not re-send for the same slot unless the count grows by another N, or the slot's event is cancelled. Respect quiet hours. Fall back to a daily digest if the leader has push off.
- The alert deep-links to the demand view, filtered to that slot.

**Integration outline**
1. Create the OneSignal app. Configure web push (site URL, icon, service worker file served from the site root) and, if there is a native or wrapped app, the iOS (APNs) and Android (FCM) credentials.
2. Initialize the SDK in the client. After sign-in, call `OneSignal.login(<our user id>)` so the device is linked to the user's **external ID**; call logout on sign-out. This step must come before any send, or sends to that user will fail to match.
3. Ask for push permission at a meaningful moment (after a first RSVP or when someone becomes a leader), not on first page load. Provide a notification preferences screen (per category, per channel, quiet hours).
4. Send from the server, never the client, with the REST API: create-notification requests targeted by `include_aliases: { external_id: [...] }`, `target_channel: "push"`, a title, body and a deep-link URL. Keep the OneSignal API key in server-side secrets. Use external IDs for individual targeting rather than tags, as the OneSignal docs recommend.
5. Use **tags** for slow-changing state used in segments (for example `role=leader`, `activity=hiking`). Use **custom events** for moments that trigger flows if we adopt Journeys. Confirm the current OneSignal plan limits, since custom events and some features may require a paid plan.
6. Keep notification payloads free of sensitive content (no medical, waiver detail or full contact info). The payload carries a deep link; the app fetches details after sign-in.
7. Log every send and delivery outcome server-side for debugging and for the leader-facing "who was notified" view.
8. Platform note to verify: web push on iPhones generally requires the site to be installed to the Home Screen as a web app. If most leaders use iPhones, plan for an installable PWA or a thin native wrapper.

### 4.9 Schools and clinics

All 17 pages reviewed (details in Appendix B). Common structure: tagline, dates or "applications open on", meeting pattern, hours, class size, tuition, location, course text, minimum age, member-only, directors with contact email, overview, what you'll learn, schedule, prerequisites, fitness, gear, tuition includes, application process, graduation requirements.

Requirements
- **Structured course records** that generate the page, so directors edit data, not prose. Fields above plus prerequisites as links to other courses.
- **Application workflow:** the Apply button opens and closes automatically at set times. The application form is configurable per school. Directors review, accept or waitlist, and the tuition is billed on acceptance (some schools). Selection criteria are shown (date submitted, experience, commitment, previous participation). Waitlist when full.
- **High-demand opening:** Backpack School filled within an hour of opening. The app must handle a burst at the opening time fairly (queue or lottery option) and notify members in advance.
- **Prerequisite graph:** for example Rock School > Sport Lead > Multipitch Sport > Trad Lead > Alpine Climbing; Backpack School > Mountain School; Mountain School and Trad Lead feed Aid Climbing, High Angle Rescue and Alpine. Used for eligibility hints and as qualification evidence (4.5).
- **Minors:** age rules per course (15+ with parental form, 18+ only, 12 to 14 at directors' discretion). Parental form tracked in app.
- **Cohort group** created per run (for example "Mountain School 2027"), private, with directors, instructors and students. It hosts the school space (progress view, logging forms, announcements and files).
- **Instructors and requirement tracking:** see "School requirements and progress tracking" below.
- **Not offered** state: page says so and shows only the contact email (Mountain Bike Fundamentals and Intermediate today).
- **External registration** option (Wilderness First Aid is run by Longleaf Wilderness Medicine, with a member discount code).
- Directors and chairs can edit their own school pages through the app, with the Ecomm team as fallback.

**School requirements and progress tracking**

Each school needs a way to track attendance at its classes and its other graduation requirements, and to see which students have completed what.

*Instructors.* A school and each course run can have **several instructors** plus directors. An instructor can be assigned to several schools or runs. A director (or the activity group leader who oversees the school) assigns and removes instructors for a run. **Every instructor assigned to a run can track all student requirements:** record class attendance, enter or approve completions (hikes, overnight, trail work, skills tests), view the whole class in a student-by-requirement matrix, add notes, and export. Directors additionally manage instructors, requirement definitions and graduation sign-off. Optional "assistant" instructors can have attendance-only rights. Permissions apply per course run and are audited; the instructor and director badges (4.13) show for the active run.

*Requirement definitions.* A configurable requirement engine per school and run. Requirement types:
- **Class attendance:** a minimum number of sessions, named mandatory sessions, and excused absences.
- **Club events:** a number of hikes, climbs, rides or other trips of a given type or difficulty.
- **Overnight trips:** a number of nights or a specific trip.
- **Service hours:** trail work or other volunteer hours, including work for organizations outside the club.
- **Skills test or graduation event.**
- **Custom checklist items** (for example a first aid class, a map and compass session, or a reading).
Example, **Backpack School** (from its page): attend at least 7 of 8 indoor classes; attend the First Aid class and the outdoor Map and Compass session; complete at least 3 training hikes with the club; complete at least one two-night or longer backpack trip with the club; do at least 3 hours of trail work. **Mountain School** has its own rules (the Mount Spokane and Stevens Peak overnights and the final skills test are mandatory, at most one excused absence otherwise, plus the graduation climb).

*Attendance.* Instructors or assistants mark each student present, excused or absent for each class session, from a phone, offline-capable. Optional self check-in by QR code at the session.

*Smart "counts toward" matching for events.*
- A leader can tag an event as eligible for a school requirement (for example "counts as a Backpack School training hike" or "counts as the two-night backpack").
- When a student RSVPs to such an event, the app shows **"Counts toward Backpack School: training hike 2 of 3"** on the RSVP and the event page.
- After the event, the leader confirms who attended (the roster) and the requirement is recorded automatically for students who attended.
- When no tag exists, the app can **suggest** a match from the event's activity type, difficulty and date, and the leader or an instructor confirms. A human always confirms before anything counts.
- An event can count toward several schools if the tags say so, and a student can see where an unmatched event could count and ask the instructor to credit it.

*Trail work, including work for outside organizations.*
- Some trail work is done for organizations other than the Mountaineers, so students need a way to document it.
- In the school space, the student submits a **trail work entry**: date, start and end time or hours, the **leader or supervisor** (name and contact), the **organization**, a short description, and optional proof (a photo, or a note or email from the organization). The student can instead use "Notify my instructor" to send the same information as a message.
- The entry goes to the instructors for **approval**, with the option to ask for more detail. Approved hours count toward the requirement.
- Club-run work parties can be ordinary events tagged as service hours, so attendance credits hours automatically.

*Progress dashboards and notices.*
- The student sees a progress view such as "5 of 8 classes, 2 of 3 hikes, 1.5 of 3 trail hours, overnight not done", with what is still needed and upcoming events that would count.
- Instructors and directors see the class matrix, who is at risk, and can message students.
- Reminders and nudges go out by notification (4.8) for missing requirements.

*Graduation.* The director signs off when all requirements are met, with room for documented exceptions. Graduation records feed qualification evidence (4.5) and the graduate's profile.

### 4.10 NEW: Gear swap marketplace

Replace the "Mountaineers Gear Swap" Chatter group with a structured marketplace for club members only.

**Listing types:** For sale, For trade, Free, Wanted (and sale-or-trade).

**Standard marketplace fields**
- Title, listing type, **category** and subcategory (for example Climbing > Harnesses; Backpacking > Tents; Skiing > Touring bindings; Biking > Helmets; Paddling > PFDs; Apparel; Footwear; Electronics; Books; Other)
- Brand, model, size, color, gender or fit if relevant, year of purchase or age
- **Condition** (New with tags, Like new, Good, Fair, For parts) and a free-text condition description, including known defects
- **Price** (or "free"), **Negotiable?**, **trade wishlist** ("looking for 50 cm helmet, size M boots")
- Quantity
- **Photos** (multiple, with a primary), optional link
- Description
- **Location** (general area, never a street address) and pickup method: local pickup, club meeting handoff, shipping with who pays
- Seller (member profile), posted date, **expiry date** (auto-expires after N days, renewable)
- **Status:** Active, Pending, Sold or Traded, Withdrawn
- Visibility: club members only
- Safety fields for life-safety gear (ropes, harnesses, helmets, slings, carabiners, avalanche beacons): age, number of uses, **fall or impact history**, and a standard "inspect before use; the club does not certify gear" disclaimer. Show a prompt, not a block.

**Buyer features:** search, the same filter system as 4.2 (category, condition, price range, size, distance, listing type), sort (newest, price), save listing, saved searches with push alerts (OneSignal), report listing.

**Messaging:** in-app message to the seller; offers; mark as pending when agreed. Payment and handoff happen off-platform (cash, Venmo, and so on); the club is not a party to transactions. Terms of use and prohibited items (recalled or expired safety equipment, weapons, and so on).

**Moderation:** report and remove, admin tools, rate limits for new accounts, spam controls.

**AI assists (optional):** draft a listing from photos (category, brand, condition guess for the seller to confirm), suggest an asking range from the member's own past listings (not authoritative), flag possibly recalled or expired safety gear for the seller to double-check.

### 4.11 AI-enabled features

AI assists and suggests. People decide.

| Feature | Description | Guardrail |
|---|---|---|
| Conversational search | Converts a request into the filter model of 4.2, then runs the normal search. | Answers only from live data; shows the applied filters. |
| Fit check | Compares a member's qualifications, school history and an event's required level; explains gaps. | Advisory only; same warn-only behavior as 4.5. |
| Suggested trips | Surface events matching level, interests and availability. | Member can tune or turn off. |
| Demand summary for leaders | Summarize availability and suggest a trip shape. | Leader chooses. |
| Event drafting | Draft description, gear list and prerequisites from notes or a past event; pre-fill a duplicate. | Leader reviews and edits before submitting. |
| Safety paperwork helper | Help fill incident report fields; route the right forms. | Human reviews and submits; no medical advice. |
| Waiver photo reader | Reads a photographed paper waiver (names, signature present, emergency phone, event header) into the roster; also batch-reads archived waiver photos for import. | Feasibility spike first; a person confirms every row; the model never judges signature validity; low-confidence cells are flagged; originals are kept. |
| Event feedback summary | Summarizes feedback for leaders and group leaders over time, without revealing anonymous authors. | Leaders see summaries and original text; no identity for anonymous items. |
| Requirement matching | Suggests whether an event could count toward a student's school requirement. | An instructor or leader confirms before it counts. |
| Club Q&A | Answer questions about bylaws, Chalet rules, school requirements, newsletters, with citations. | Cites documents; says when it doesn't know. |
| Listing assistant | Drafts gear swap listings from photos. | Seller confirms every field. |
| Digest | Personalized weekly digest. | Opt-out available. |

AI principles: no autonomous approvals; no AI-generated endorsements or waiver decisions; show why a suggestion was made; log AI-assisted actions; keep member data out of third-party model training; allow members to opt out of AI features.

#### Club Q&A: RAG path (planned, not built)

RAG (retrieval-augmented generation) means the app finds the relevant passages first, then the model answers from them. The current Help answers feature is not RAG: it sends every help article with each question. Start this after the Save the Noms model-choice analysis.

1. **Documents:** done with invented ones in [`rag/corpus/`](../rag/README.md). No real club material goes in this public repository.
2. **Test questions:** 26 are in `rag/questions.jsonl`, including 4 the documents can't answer.
3. **Build two versions:** send everything (run December 28: 26 of 26 correct), then retrieve only the top passages (not built).
4. **Score separately:** whether it found the right passage, and whether it answered correctly from it.
5. **Decide whether retrieval is worth it,** comparing accuracy, cost and speed. With a small document set it may not be.

### 4.12 Leader pipeline

Seen in the Hiking Leaders group: new leaders complete a leadership seminar, become **leaders in training**, then complete **mentored co-leads** (documented on a Mentored Lead Report Form) before reaching full leader status. An **Active Hike Leader** list (a spreadsheet today) tracks active leaders and a Prospective list tracks candidates.

Requirements
- **Leader directory in the app (replaces the "Active Mountaineers Hike Leaders" spreadsheet).** A page listing leaders by activity with status (Prospect, Leader in training, Active leader, Inactive), the role badge (4.13), the activities and disciplines they lead, trips led, and, for chairs, training and co-lead progress. Filter and search by activity. Members can see the list of active leaders (name, badge, activities); chairs and admins see the detailed pipeline and contact details; a leader's contact information follows their privacy settings. The directory is the source of truth: promotions and status changes are made in the app and logged, so no spreadsheet is needed.
- Leader status per activity: Prospect, Leader in training, Active leader, Inactive.
- Record seminar completion (Leadership Development Seminar), wilderness first aid and CPR if required, co-lead trips completed, mentor sign-off.
- Replace the spreadsheet and the PDF report form with in-app records.
- Only active leaders can endorse qualifications and be the primary leader of an event. Leaders in training can co-lead.

### 4.13 NEW: Role badges and icons

Members and leaders show a small **icon** (or emoji) for their role in the club wherever their name appears: posts, comments, event leader and participant lists, the roster, direct messages, group member lists, search results, the leader directory and notifications.

Roles come from the club's own structure (Leader/Activity Guide): officers (President, Vice President, Secretary, Treasurer), Board member, committee (activity) chair, school or course director, instructor, trip leader, trip coordinator, plus leader in training, and site admin. Members with no special role show no badge, or an optional "new member" badge for the first months.

Requirements
- **Decided badges:**
  - **Activity leader** (anyone leading an activity): **🧭 compass**.
  - **Officer of the club:** **🎖️ medal**.
  - **Activity group leader** (leader of an activity group or committee): the **🛡️ shield**. It does not have to be blue, so the standard emoji is used and its color can vary by phone and OS. No custom icon is needed.
  - Other roles (school director, instructor, leader in training, trip coordinator, site admin) are proposals: for example 🎓 for directors and instructors for the active run, and a seedling for leaders in training.
- **One highest-priority badge** is shown inline, in this order: officer 🎖️, activity group leader 🛡️, activity leader 🧭, then other roles, with "+N" for additional roles. Tapping or hovering shows every role and the activity ("Hiking leader", "Backpack School instructor").
- **Activity-aware.** The tooltip and the leader directory show which activity someone leads. (The inline badge stays the same 🧭 so the meaning is consistent; the activity is shown by the interest icons below and in the tooltip.)
- **Bylaws eligibility.** Junior and associate members cannot hold office or head committees (4.16), so officer and activity group leader badges, and the roles behind them, respect those rules. Officer badges start and end with the officer's term.
- **Source of truth is the system**, not the member's profile: badges are derived from leader status (4.12), group management roles, school staff assignments and officer seats. Members cannot grant themselves a badge. Roles expire or end with the seat or status.
- **Admin-configurable.** The icon set, labels and priority order are editable by admins (Appendix C style versioning isn't needed, but changes are audited).
- **Accessible.** Each badge has a text label (tooltip and screen-reader text); meaning is never carried by color alone. Use a consistent icon set rather than platform emoji where emoji render differently on different phones; emoji can be an option.
- **Privacy.** Official roles are visible to all members. A member can hide an optional, non-official badge such as "new member".
- **Recognition.** The club's own retreat notes and member-benefits notes list "recognition of skill and instruction level" and "elevation badges for leaders" as desirable. Badges can later extend to milestones (trips led, years of service) without changing the design.

**Interest icons (separate from role badges)**
- Members choose the activities they are interested in (4.4) and which to display; **icons appear next to their name** alongside any role badge. Emojis are acceptable instead of custom icons.
- Suggested set: hiking 🥾, backpacking 🎒, scrambling ⛰️, climbing 🧗, road or gravel biking 🚲, mountain biking 🚵, paddling 🛶 (Unicode has a canoe but **no kayak emoji**, so kayaking can use the canoe or a custom kayak icon), skiing ⛷️, snowboarding 🏂, snowshoeing (no emoji; use 🥾 or a custom icon).
- A cap on how many show inline (for example three, with "+N"). Interest icons are opt-in and the member can hide them. They never imply a qualification or an endorsement; they only show what someone enjoys. Each icon has a text label for accessibility.
- Interest icons come from the member's profile interests, not from leadership status. They also work as a quick filter ("show hikers" in a participant list or for carpool matching).

### 4.14 NEW: Gear lists

Leaders attach a standard or custom gear list to an event. Attendees see the list on the event page and can check items off as they pack.

**Standard lists (library).** Admins and chairs maintain a library of named, versioned lists, for example:
- **The 13 Essentials** (from the Leader/Activity Guide): 1) extra food and water (emergency packet of high-energy food, minimum 1 quart of water); 2) extra clothing to keep you warm and dry; 3) matches in a waterproof container with a striker; 4) fire starter (candle or another commercial starter); 5) map (topographic map of the area); 6) compass (for example Silva-type with a plastic baseplate, with 2-degree markings); 7) flashlight with extra bulb and batteries, or headlamp; 8) sun protection (sunglasses with 98 to 100 percent UV protection, sunscreen with SPF 15 or more, lip balm); 9) signaling device (whistle and/or mirror); 10) pocket knife; 11) emergency shelter (tarp, space blanket or bivy); 12) first aid kit; 13) toilet paper and trowel.
- Activity lists such as winter day trip, snowshoe, overnight backpacking, scramble (helmet, sturdy boots), rock (helmet, harness, belay device), ice and alpine (crampons, ice axes), backcountry ski (beacon, shovel, probe), mountain bike (helmet, lights), paddling (personal flotation device).
- The Guide says each member is responsible for bringing properly fitting equipment in good working order, including the 13 Essentials for all activities, and that trip coordinators should check participants have them.

**Leader flow**
- When creating or editing an event, the leader ticks the standard lists to include (for example **The 13 Essentials**) and can add **custom items** (for example "traction devices", "trekking poles", "$5 for parking").
- The lists are pulled into the event description as a structured section, not pasted text, so edits to the library update future events and the event keeps the version it was posted with.
- Items can be marked Required or Recommended, and can be per-person or group gear (for example "one stove per group, who brings it?"), with optional sign-up for group gear.
- Duplicating an event (4.3) carries over its gear lists.

**Attendee view**
- The event page shows each item in the selected lists, grouped by list, with Required and Recommended labels.
- Attendees can tick items off ("I have this") as a private packing checklist that is saved per event. They can also see items they might not have and open the gear swap (4.10) filtered to that item.
- Optional: the leader sees an aggregate readiness view ("8 of 10 confirmed they have the 13 Essentials") if they turn it on, without seeing individual checklists.

**Rules**
- A gear list never replaces the leader's judgment or a pre-trip gear check; it is an aid.
- Lists are editable by the activity chair; changes are versioned and audited.

### 4.15 Further improvements to consider

Prioritized suggestions, drawn from what the site and club documents show. "Quick win" means small effort with clear value.

**For leaders**
1. **Trip plan filing and check-in (quick win, high value).** The Leader/Activity Guide asks the leader to file a trip plan with a spouse, friend or committee chair (destination, route, participants and phone numbers, vehicles and plates, expected return, ranger station number). Do this in the app, and let the leader tap "back safely". If not checked in by a time they set, notify their designated contacts. This is a notification to people they chose, not an emergency service.
2. **Trip report in the app.** The guide suggests a trip report to the secretary. A short template with photos, conditions and notes, which feeds a "recent reports" panel on the next event for that route and helps duplicates (4.3). Export and sharing to outside apps are covered in 4.20.
3. **GPX and auto-difficulty hint.** Leaders attach a route file. The app computes distance and elevation gain, suggests a level using the club's scale for that discipline, and the leader confirms.
4. **Waitlist with auto-promotion** and a "last-minute spots" alert.
5. **Co-leader and coordinator roles** on events, matching the club's leader/coordinator split (the coordinator is a contact person, not responsible for leadership).
6. **Leader recognition and workload view.** Trips led, hours, mentoring; the club's retreat notes list leadership burnout and vacant roles as weaknesses and recognition as an opportunity. A chair dashboard shows leader capacity against demand (availability data from 4.7 shows unmet demand by activity and time).
7. **Incident reporting in the app** (Forms 5, 6, 8a, 8b) with a workflow to the President, as the guide requires, offline-capable and with photo attachments.
8. **Expense reimbursement** (the paper form exists; the benefits notes call for an easier process): photo of receipts, approval, status.

**For attendees**
9. **Carpool matching (high value).** Drivers and riders on each event, meeting points, seats, suggested cost share, with parking and permit reminders (Discover Pass in summer and a SnoPark permit in winter at Mount Spokane, per the Chalet page). Brings Slack's carpool use into the event. Specified in 4.19.
10. **Conditions on the event page.** A weather forecast for the location, links to the right avalanche center (the site already lists IPAC and NWAC), road and trail conditions, and an automatic advisory if conditions change.
11. **Calendar sync.** A personal calendar feed and "Add to calendar" for each RSVP and each saved filter.
12. **Post-trip feedback.** A one-tap "How was the pace and difficulty?" that helps calibrate scales and feeds a leader's reputation without public ratings. The full event feedback feature (anonymous or named, to the leader and/or activity group leader) is specified in 4.18.
13. **Trip-friendly flags.** Dog-friendly (the Dog policy says dogs only when the announcement says so), family-friendly, beginner-friendly, minors welcome, guests welcome.
14. **Guests and prospective members.** Let a non-member join a trial trip with a guest waiver and a clear path to membership. The home page today asks people to join and log in to see events; a public preview of upcoming events can help recruiting (events already have a Public flag).
15. **"What's next" for graduates.** Membership retention after intro schools is a listed weakness. After graduation, suggest events, leaders and the next course, and nudge before renewal.

**For the club**
16. **Equipment and library loans.** The club has loaner helmets, beacons, shovels and probes and a book library (LibraryThing catalog today). A simple check-out and return log with availability.
17. **Volunteer and trail-work hours.** Backpack School graduation requires trail work hours; track them with approvals, including work done for outside organizations (specified in 4.9).
18. **Mentorship matching** for leaders in training and for new members.
19. **Concern reporting.** A confidential "report a concern" path tied to the Code of Conduct and the Non-discrimination and anti-harassment policy.
20. **Chair and board dashboard.** Events per month, fill rate, no-shows, retention, leader capacity, waiver completion rate.
21. **Content search and Q&A.** Search across the club's forms, policies, newsletters and guides (AI Q&A in 4.11).

### 4.16 NEW: Membership and the bylaws

Source: Bylaws of the Spokane Mountaineers, amended October 2026 (read from Article I through the start of Article IX; signature page and past versions not read). The app models these rules; legal text remains the source of truth, and changes to the bylaws should drive changes here.

**Governance**
- A Washington nonprofit and 501(c)(3). Fiscal year January 1 to December 31.
- **Board:** no more than 15 directors who are bona fide active members; two-year terms; a director must step down for at least a year after three consecutive terms. Regular Board meetings are held the first week of each month; members may attend. Quorum is 51%; no proxy votes. **Board minutes are confidential to directors** (except the accountant and attorney).
- **Officers:** President, Vice-President, Secretary, Treasurer, all Board members. President and Vice-President serve one-year terms (at most four consecutive terms before a year off); Secretary and Treasurer serve two-year terms. Any two offices may be held by one person except President and Secretary.
- **Elections** are conducted **exclusively electronically**. Nominations are announced at least 90 days before, due to the Secretary 60 days before, the voting window closes at least 30 days before the annual meeting, and results are announced 15 to 30 days before it.
- **Annual meeting:** first Monday of October, by 8 pm. **Quorum: 25 voting members.** A special meeting can be called by the Board or by 30 members in writing, with 30 days' notice.

**Membership categories (Article V)**
| Category | Rule | Dues (annual) | Initiation fee |
|---|---|---|---|
| Adult individual | Standard | $50 | $5 |
| Additional household member | Lives at the same physical address as a member | $25 | $5 |
| Junior | Ages 15 to 17 | $25 | $5 |
| Collegiate or military | Valid college ID or active military ID | $35 | $5 |
| Senior | 67 or older | $35 | $5 |
| Associate | Lives outside a 90-mile radius of the city of Spokane | $35 | $5 |
| Honorary | Elected at the annual meeting by two-thirds of those voting; at most one person or couple per year | $0 | $0 |
| Corporate | Terms set by the Board | Set by the Board | $0 |

The Board may change types, dues and fees and may discount or waive the initiation fee. Former active members rejoining do not pay the initiation fee again.

**Rules the app must enforce or show**
- **Children under 15** of a member may take part only if the parent or guardian is an active participant who supervises them, with the leader's consent, on a space-available basis. They cannot enroll in schools unless the program is for children, have no vote and pay no dues. The parent signs the Activity Release.
- **Associate and junior members** have hiking and other privileges but **cannot hold office, head committees or be on the Search and Rescue team.** Role assignment (activity group leader, officer, director) must check this.
- **Voting members** vote in elections and count toward quorum; the app tracks voting status.
- **Renewal is on each member's own anniversary**, not a calendar year. Members are notified 30 days ahead; dues unpaid after the anniversary make the membership delinquent and forfeit membership rights. The app shows each member's renewal date and delinquent status and sends reminders (4.8). Dues are paid through **Donorbox**; the app syncs status rather than taking payments.
- **Termination:** written resignation; non-payment or failure to sign the Membership Release or Activity Release; or a conduct complaint that goes through a Board inquiry, a request to resign, a hearing and suspension, with appeal at the next regular Board meeting. The app supports the suspended and terminated states and hides their access, and conduct cases are handled outside the app with access limited to the Board.
- **Releases:** a Membership Release is signed on paying dues (a parent co-signs for a junior); an Activity Release is required of guests and of members' children, and may be required of anyone at the leader's discretion (4.6, 4.19).
- **Electronic communication:** by giving an email at application or renewal, members consent to receive club communications electronically; they must keep a valid email on file. Critical club notices (meeting notices, elections, dues) are separate from optional notifications in 4.8.
- Members must notify the club of an address change (relevant for household and associate categories).
- **Non-discrimination:** the club does not discriminate in membership or activities on the basis of race, religion, sex, national origin, sexual orientation, age or disability, provided the person meets membership requirements.

**Application features**
- Membership record with category, household link, join date, anniversary, status (active, delinquent, suspended, terminated, honorary) and release status.
- Category eligibility checks (age for junior, ID for collegiate or military, age for senior, distance for associate), with admin override and audit.
- Household linking by address.
- Possible later features: in-app elections and ballots (today an external secure electronic platform is used), meeting notices and quorum tracking, and an annual-meeting attendance record.
- Open questions: Form 1 (membership application and release) and the Membership terms and conditions have not been reviewed yet.

### 4.17 NEW: Share an activity

Every activity (event) has a **Share** control.
- Options: **copy link**, **text message (SMS)**, **Facebook**, email, and the device's native share sheet (WhatsApp, Messenger, and other apps installed on the phone). On phones use the browser's native share when available; on desktop show buttons for each option plus copy link.
- The shared URL is the event's canonical address with Open Graph and Twitter-card tags (title, date, general location, activity, image) so previews look right in messages and social posts.
- **Privacy:**
  - A members-only event shared with a non-member shows a limited public preview (title, date, general area) and a prompt to join or sign in.
  - Events flagged **Public** show a fuller preview.
  - Never expose the roster, contact details, carpool details, parking details or waiver content in a preview.
  - A leader can turn sharing off for an event.
- Optional: a QR code for flyers; "Invite a friend", tied to plus-ones and guest waivers (4.19); share and sign-up tracking from shared links.

### 4.18 NEW: Event feedback (anonymous or named)

All events can receive feedback.
- A member (attendee, and optionally anyone who viewed the event) can send feedback to the **event leader**, the **activity group leader**, or **both**, by choosing recipients.
- **Anonymous or named.** A toggle makes the feedback anonymous. Named feedback allows a reply thread; anonymous feedback does not.
- Fields: optional ratings (for example pace, difficulty versus the stated level, organization, enjoyment), free text, and optional tags.
- **Anonymity protection:** leaders and group leaders cannot see who wrote anonymous feedback, and administrators should not either unless the club defines an abuse-handling exception. Because small events risk re-identification, show a note to the author, delay delivery or batch results for small groups, and avoid showing details that identify someone.
- **Escalation:** content about safety or conduct is flagged and can be routed to the activity group leader and officers. A separate confidential **"report a concern"** path (tied to the Code of Conduct and the Non-discrimination policy) exists for serious issues; the feedback form points to it.
- **Summaries:** leaders and activity group leaders see feedback per event and over time, with an AI-assisted summary that never exposes anonymous authors (4.11). Aggregated difficulty ratings can help calibrate scales (4.4).
- A notification reminds attendees to leave feedback after an event (4.8), with a clear opt-out.

### 4.19 NEW: Plus-ones, carpools and parking on the RSVP

**Plus-ones (guests)**
- A member can add a **plus-one** (or more, if the leader allows) when they RSVP, especially when spots are limited.
- A guest counts against the attendee limit. If only one spot is left, the member can ask for one spot or for two, and the app shows the effect clearly. On approval-only events the leader approves the guest too. Leaders can limit or disable plus-ones per event.
- A guest has a participant record without an account: name, phone, emergency contact, whether they are a member or prospective member, and their **own waiver** (the bylaws require guests to sign an Activity Release, 5.12). The member can send the guest a link to sign in advance; otherwise the leader uses on-device or paper signing (4.6).
- Waitlist rules: a member with a plus-one can be promoted with or without the guest if the leader chooses (offer partial promotion).
- Guests feed recruiting: after the trip, invite the guest to join, and show prospective-member history to membership.

**Carpool on the RSVP**
- The RSVP lets a member **offer a ride** (seats, departure area or meeting point, time, return, cost-share note) or **request a ride** (pickup area, number of people).
- The leader sees a summary (drivers, seats, riders needing rides) and can match riders to drivers, or the app suggests matches; participants message each other in the app. Carpool data is visible only to the event's participants and leader. Exact home addresses are never shown; use general areas and meeting points.
- Suggested cost share can be calculated from distance and shown as guidance only.

**Parking and permits (set by the leader)**
- The leader records **parking issues** (limited spaces, overnight rules, towing risk, lot capacity), **whether a permit is required** (type, for example a Discover Pass in summer or a SnoPark permit in winter at Mount Spokane, as the Chalet page documents), the cost, who is responsible for having it, and a note on where to park.
- Parking and permit information shows prominently on the event page, the RSVP confirmation and reminders, and is part of the "what to bring" checklist (4.14).

### 4.20 NEW: Trip reports and export to outside apps

- Trip reports are created in the app (4.15 item 2).
- **Research finding (2026-12-21):** AllTrails does not appear to offer a public API or partner program for importing trip reports or reviews from other apps. Members can manually upload files (GPX and similar, 20 MB limit) to their own account to create recordings or custom routes; recordings linked to a trail are visible on the trail page unless the profile is private. AllTrails' Terms of Service (updated December 17, 2025) restrict copying and exploiting content outside what they expressly allow, and third-party scrapers exist but should not be used. Strava has a public API with an upload endpoint for GPX, TCX and FIT files (it creates activities, not trip reports). Washington Trails Association accepts trip reports through its own forms and app with no public API found. Komoot and Gaia GPS had no official public partner documentation found. Several findings were secondhand and should be verified with each provider. Sources: [Uploading files to AllTrails](https://support.alltrails.com/hc/en-us/articles/37228498475028-Uploading-files-to-AllTrails), [AllTrails Terms](https://www.alltrails.com/terms), [AllTrails review guidelines](https://support.alltrails.com/hc/en-gb/articles/360049572052-The-AllTrails-trail-review-guidelines), [Strava uploads](https://developers.strava.com/docs/uploads/), [WTA trip reports](https://www.wta.org/tripreports).
- **Therefore: no automatic posting.** The app provides an **"Export or share this trip report"** feature: ready-to-paste text (title, date, conditions, distance and elevation gain, notes), a downloadable **GPX** file and photos, and a link back to the event. The member then posts it to AllTrails, WTA or another service themselves, subject to that service's terms. The share control (4.17) also covers sending the report link.
- Any direct integration (for example posting a recording to Strava, or a partnership with AllTrails) is a later item and depends on the provider's terms and a partnership conversation.
- Photos and GPX files respect participants' privacy: leaders and authors choose whether to include names; members can opt out of appearing in photos shared outside the club.

## 5. Data model (draft)

- **User**: identity, contact, roles, membership status and end date, privacy settings, guardian link, notification preferences.
- **Membership**: user, category (adult individual, additional household, junior, collegiate or military, senior, associate, honorary, corporate), household link, join date, **renewal anniversary**, status (active, delinquent, suspended, terminated, honorary), voting status, release acceptance, external payment reference (Donorbox).
- **Officer / BoardSeat**: user, office or seat, term start and end, eligibility check result.
- **Group**: type, visibility, managers, members, join requests.
- **ActivityType / Discipline**: hiking, backpacking, snowshoe, scramble, rock, ice, alpine, aid, mountain bike, gravel, road, flatwater, whitewater, resort ski, backcountry ski, etc.
- **RatingScale / RatingLevel**: per discipline, ordered, with criteria text, version and source.
- **MemberRating**: user, discipline, self-declared level, comfort envelope, interests.
- **Endorsement**: user, discipline, level, endorsing leader, basis, note, status, timestamps.
- **LeaderStatus**: user, activity, status, training and co-lead records, mentor, promotion history.
- **RoleBadge / RoleAssignment**: badge definitions (icon, label, priority), assignments derived from leader status, group roles, school staff and officer seats, with start and end dates.
- **GearList / GearListItem / EventGearList**: library lists (versioned) and items (required or recommended, per-person or group), event attachments and custom items; **GearChecklistState** for an attendee's private ticks.
- **NotificationRule**: user, filter JSON or rule type, channel, frequency, quiet hours; **GroupNotificationSetting**: user, group, mode (all, matching, digest, mute).
- **TripPlan / CheckIn**: leader trip plan, designated contacts, expected return, check-in status.
- **TripReport**: event, author, text, photos, conditions.
- **Event.registration_mode**: open or approval required; **Registration.status** adds requested and declined; **Registration.decision_by / decision_note**.
- **Event**: fields in 4.1 and 4.3, plus required level, waiver template, status, template or series reference, `duplicated_from`.
- **EventApproval**: event, approver or queue, decision, comment, timestamp.
- **Registration**: event, user, response, status (invited, attending, waitlist, declined), level warning flag and note, waiver status (derived).
- **WaiverTemplate**: name, version, text, effective date, minor variant, applies-to.
- **WaiverSignature**: registration or event, user, template version, method (online or in person), signed at, signer name, guardian signer, leader who marked it, audit metadata.
- **AvailabilityWindow**: user, start, end, activity types, max level, notes, recurrence, sharing consent.
- **TripInvitation**: event, user, source, status.
- **SavedFilter**: user, filter JSON, notification setting.
- **NotificationPreference / NotificationLog**: category, channel, quiet hours; sends, with OneSignal message id and outcome.
- **School / CourseRun / Application / GraduationRecord**: see 4.9.
- **GearListing / GearPhoto / GearMessage / GearReport**: see 4.10.
- **Document**: forms and policies with versions.
- **Post / Comment / Message**.
- **Booking** (Chalet).
- **AuditLog**: endorsements, waivers, roster views, approvals, scale edits, report runs, imports, instructor assignments.
- **Attendance**: event, person (member, guest or historic participant), attended (yes, no-show, excused), confirmed by.
- **Guest / Plusone**: registration, name, phone, emergency contact, member or prospect flag, waiver link.
- **WaiverSignature** adds: method (online, on leader's device, paper photo, manual check-off, imported), source image or import row, extraction confidence, reviewed by, reviewed at.
- **WaiverImportBatch / ImportedRecord**: source file, mapping, status, rows created, errors, link to historic participant or member.
- **PaperWaiverPhoto / ExtractionResult**: image, extracted rows (name, signature present, phone), confidence flags, matches, reviewer.
- **CourseRun staff**: course run, user, role (director, instructor, assistant), start and end; instructors can be on several runs.
- **Requirement / RequirementProgress**: per course run, type (attendance, club event, overnight, service hours, test, checklist), counts or hours needed, mandatory sessions; per student progress with source (session, event, trail work entry), status and approver.
- **ClassSession / SessionAttendance**: session, student, present, excused or absent.
- **EventRequirementTag**: event, course run, requirement, confirmed by.
- **ServiceEntry**: student, date, hours or start and end time, supervisor, organization, description, proof, status, approver.
- **CarpoolOffer / CarpoolRequest / CarpoolMatch**: event, user, seats, area or meeting point, times, cost-share note.
- **ParkingInfo**: event, issues, permit required, permit type, cost, responsibility, notes.
- **EventFeedback**: event, author (nullable for anonymous), anonymity flag, recipients (leader, group leader), ratings, text, escalation flag, reply thread.
- **ShareLink / ShareEvent**: event, channel, tracking parameters, preview settings (optional).
- **InterestIcon**: user, activity, display flag.
- **TripReport** adds: export package (text, GPX, photos).

## 6. Non-functional requirements

- Web-first, mobile-friendly and installable (PWA or thin wrapper), since leaders use phones at trailheads. Roster and waiver check-off work offline.
- Accessibility: WCAG 2.1 AA.
- Privacy: members control visibility; minors get extra protection; contact info and availability visible only to the relevant leaders; access logged; exportable and deletable on request.
- Security: role-based access; audit logging; SSO via Google and Microsoft; secrets (OneSignal key) server-side only.
- Migration path from Salesforce: users, groups, events, registrations, documents, posts, school records (scope TBD).
- Performance: handle a burst at school application opening.

## 7. Phasing (proposal)

1. **Foundation**: accounts, profiles, **membership categories and bylaws rules (4.16)**, groups, events with approval, RSVP with plus-ones, carpool and parking (4.19), **unified filtering and persistent sort (4.2)**, duplicate event, approval-only attendance, share (4.17), event feedback (4.18), gear lists, role badges and interest icons, notification preferences and "Notify me when..." rules.
2. **Waivers and roster**: waiver templates, **online signing**, signing on the leader's device, manual check-off, paper photo with AI reading (spike first), leader roster with contact info, attendance, **leadership reports**, **import of past waiver records**, offline.
3. **Ratings and qualifications**: activity types, scales, self-rating and interests, endorsements, warn-only checks.
4. **Notifications**: OneSignal integration, RSVP alerts to leaders, preferences.
5. **Availability and matching**, including the 10-person threshold alert.
6. **Schools**: structured courses, applications, cohorts, multiple instructors per run, **requirement tracking** (attendance, events that count, trail work entries), progress dashboards, graduation.
7. **Gear swap marketplace.**
8. **AI layer**: conversational search, fit check, drafting, Q&A, listing assistant.
9. **Chalet booking, feed and messaging parity, leader pipeline, data migration and cutover.**

## 8. Open questions

1. **Waiver:** the Trip waiver is the club's only waiver (decided). Who owns its text and who approves changes? Is the minor path (guardian signature plus Form 4) unchanged?
1a. **Retention and delivery:** how long must signed waivers be kept, and who receives them (the secretary today)?
1b. **Approval-only events:** (decided: any leader who creates an event can make it approval-only.) Should declined members be told why by default?
1c. (Resolved: activity group leaders edit difficulty scales; no Board approval.)
1d. **Leader directory visibility:** can all members see the active leaders list and who can see training detail?
1e. **Badge set:** (decided: 🧭 activity leader, 🎖️ officer, 🛡️ activity group leader, any color.) Which icons for the other roles (director, instructor, leader in training)? Kayak icon: custom or the canoe emoji?
1f. **Notification defaults:** should new members default to "events that match my interests" for every group?
2. Legal and insurer review of e-signature, minors, retention and per-trip waivers.
3. Who owns the difficulty scales? The scales in Appendix C are research-based starting points; the Hiking, Climbing, Biking, Paddling and Ski committees should adopt or change them.
4. How many endorsements, if any, are needed; do they expire?
5. Who counts as a leader who can endorse?
6. Roster contact data: collect an emergency contact and phone number for every member? Retention period after an event?
7. Threshold alert: default N=10, by activity, by level band? Should it count members across all difficulty levels?
8. Do leaders see availability of all opted-in members, or only members already qualified for the activity?
9. OneSignal plan and budget; which channels (push, email, SMS)? Native app or PWA?
10. Gear swap: allow shipping, price caps, or featured club consignment sales? Any prohibited items beyond recalled safety gear?
11. What exactly is inconsistent in filtering today (desktop vs phone)? Please collect examples.
12. Which Salesforce data must be migrated and can it be exported?
13. Donorbox integration depth (status sync only, or more)?
14. Minor handling: guardian accounts and in-app consent forms?
15. **Past waiver records:** what is the layout of the Secretary's spreadsheet, how far back does it go, and are the photographed waivers archived anywhere? Can we get redacted samples to test import and the AI reader?
16. **AI waiver reader:** how accurate must it be before leaders may rely on it, and who reviews flagged rows (the leader only, or also the Secretary)? Legal and insurer review of on-device signing and AI-read paper waivers.
17. **Instructors:** are instructors assigned only by the director, or can an activity group leader assign them? Do assistants get attendance-only rights?
18. **Guests and plus-ones:** do guests need to be members or prospective members, is the number of non-member guests per trip limited, and is there a guest fee? How many plus-ones can one member add?
19. **Anonymous feedback:** can any administrator see the author (for abuse handling), and under what process?
20. **Carpools:** any club policy or insurance language about drivers, passengers and cost sharing?
21. **Sharing:** should members-only events show any public preview (title, date, general area) to non-members, or nothing?
22. **Trip report export:** does the club want a partnership conversation with AllTrails or WTA, or is a manual export enough?
23. **Elections:** keep the current external electronic platform, or bring elections into the app?
24. **Membership:** please provide Form 1 and the Membership terms and conditions for review; confirm current dues and category rules, since the Board can change them.

## 9. Appendices

### Appendix A: Current-site inventory

Top-level navigation: Home, My Mountaineers, Activity Groups, Calendar of Events, Schools & Clinics (18 pages including the directors' page), Resources (9 pages), Help (help center, contact support, my cases).

Activity groups: Clubwide, Chalet, Conservation, Gravel and Road Biking, Climb, Hike, Mountain Bike, Paddle, Ski, plus committees, leader groups (Hiking Leaders has a Files area with three files), school cohorts, Families, Orienteering, Gear Swap and others.

Technical notes: Salesforce Lightning Experience Cloud (record pages for Event Registration, Group, Profile; list views; Chatter; approval processes). Event URLs `/s/event-registration/<id>`, groups `/s/group/<id>`, profiles `/s/profile/<id>`.

### Appendix B: Schools and seminars (reviewed 2026-12-21)

| Course | Tuition | Size | Min age | Key prerequisites | Notes |
|---|---|---|---|---|---|
| Backpack School | $80 | 50 | 15 (12 to 14 at director's discretion) | Member | 8 weeks, 50+ hours; opens Feb 2, 2027 at 5 pm; filled within an hour last year; graduation 2-night trip |
| Mountain School | $350 | 32 | 15 | Member, backpacking foundation, fitness test (1,200 to 1,500 vertical feet in 2 h with 25 lb) | Feb 24 to May 31, 2027; 120+ hours; graduation climb in Canada |
| Rock School | $110 | 16 | 15 | Member | Top-rope outdoors; applications not yet open |
| Sport Lead School | $110 | 12 | 18 (15 to 17 with guardian) | Top-rope 5.8 comfortably | Q'emiln Park and gym |
| Multipitch Sport School | $100 | 8 | 18 | Sport Lead or equivalent; lead 5.8; listed knots | Runs in September; applications in July |
| Trad Lead School | $160 | 10 | 18 | Rock or Mountain School; sport lead 5.8 within the last year; knots; rappel backup | Late May to early June |
| Alpine Climbing School | $275 | 2 to 4 | 18 | Mountain School, Ice Seminar and Trad Lead School | 12-month mentorship |
| Ice Climbing Seminar | $135 | 12 | 18 | Beginner: rock and belay experience; Intermediate: ice experience | Hyalite Canyon, MLK weekend; two levels chosen at application |
| Aid Climbing Seminar | $150 | 4 | none listed | Mountain School; trad lead 5.8 to 5.9 | Index or Smith Rock |
| High Angle Rescue Seminar | $110 ($55 refresher within 3 years) | 10 | 18 | Trad Lead School or director discretion | October |
| Scramble School | $65 | 12 | 18 | Hiker ready for several miles with 2,000+ ft gain | Graduation scramble (example: 7.8 mi, 2,600 ft) |
| Wilderness First Aid | $226 members / $276 non-members | 30 | none listed | none | Longleaf Wilderness Medicine; certification valid 2 years; Oct 24 to 25, 2026 |
| Leadership Development Seminar | Free for members | 10 | none listed | Member | 3 hours, spring and fall |
| Backcountry Skiing 101 | $15 | 10 to 12 | 18 (15 to 18 with guardian) | Comfortable in ungroomed terrain | Jan 28 to 30, 2027; applications closed |
| Backcountry Ski School | $150 | 9 | 18 | Advanced skier; Level 1 avalanche course before touring | 8 sessions; peer-led, not guided |
| Mountain Bike Fundamentals | n/a | n/a | n/a | n/a | Not offered right now |
| Mountain Bike Intermediate | n/a | n/a | n/a | n/a | Not offered right now |
| For School Directors and Chairs | n/a | n/a | n/a | n/a | Guidance for editing school pages; pages come from Salesforce records |

### Appendix C: Candidate rating scales by discipline

No single universal standard exists for most of these. Treat them as seed values for each activity committee to adopt or change. Where numbers are given they come from the cited sources and must be verified by the committee. The app stores each scale as editable data with a version.

| Discipline | Proposed scale | Notes and sources |
|---|---|---|
| Hiking, snowshoe | Easy, Moderate, Strenuous (Very Strenuous for snowshoe), with a pace and terrain modifier | Mountaineers (Seattle) rate a trip by the lowest level that satisfies both distance and elevation gain, then adjust with a leader rating for pace and route features. Cited thresholds: Easy up to 8 mi and 1,200 ft; Moderate up to 12 mi and 1,200 to 2,500 ft; Strenuous up to 14 mi and 2,500 to 3,500 ft (older versions of the policy may differ). Other agencies use different numbers; the [NPS Shenandoah formula](https://home.nps.gov/shen/planyourvisit/how-to-determine-hiking-difficulty.htm) is distance and gain based. See [Mountaineers activity difficulties](https://www.mountaineers.org/activities/difficulties), [Sierra Club](https://sierraclub.org/san-gorgonio/big-bear/hike-rating-system), [AllTrails](https://support.alltrails.com/hc/en-us/articles/16596491196436-Difficulty-ratings-on-AllTrails). |
| Backpacking | Hiking scale plus nights and pack weight | The club's Backpack School graduation benchmark is a 30 to 45 lb pack for up to 6 miles. |
| Scrambling | Class 1 to 4 (Yosemite Decimal System), with exposure | Classes 3 and 4 are scrambling; Class 5 is technical climbing. See [Yosemite Decimal System](https://en.wikipedia.org/wiki/Yosemite_Decimal_System). Club example: Harrison Peak, 7.8 mi and 2,600 ft. |
| Rock climbing | YDS 5.x by style: top rope, sport lead, trad lead, multipitch | The club already uses 5.8 as a gate for Sport Lead, Multipitch, Trad and Aid. See the [REI overview](https://www.rei.com/learn/expert-advice/climbing-bouldering-rating.html). |
| Ice climbing | WI1 to WI7, beginner or intermediate, top rope or lead | The seminar uses Beginner and Intermediate. See [Ice climbing ratings](https://advnture.com/features/ice-climbing-ratings). |
| Alpine climbing | Commitment grade I to VII plus technical grades | See [Alpine Institute on class and commitment grades](https://www.alpineinstitute.com/articles/climbing-class-and-commitment-grade/). |
| Mountain biking | IMBA trail ratings: Easiest (white circle), Easy (green), More Difficult (blue), Very Difficult (black), Extremely Difficult (double black), plus distance and gain | IMBA rates technical difficulty, not physical effort, so add a fitness or distance field. See [IMBA Canada](https://imbacanada.com/trail-difficulty-rating-system/) and [Singletracks](https://www.singletracks.com/blog/mtb-trails/mountain-bike-trail-difficulty-ratings/). |
| Gravel and road biking | Club pace categories (for example A, B, C, D by average speed) plus drop or no-drop | Clubs define these themselves and the numbers differ; examples run from about 10 to 12 mph (D) to 18+ mph (A) on flat terrain. See [Ride Intensity Levels (Fort Collins Cycling Club)](https://fortcollinscyclingclub.wildapricot.org/Ride-Intensity-Levels). The club should define its own bands, and terrain should shift them. |
| Whitewater paddling | International Scale of River Difficulty, Class I to VI | See [American Whitewater](https://americanwhitewater.org/content/Wiki/safety:internation_scale_of_river_difficulty). |
| Flatwater and lake paddling | Beginner, Intermediate, Advanced based on wind, waves, distance and exposure | No official lake standard found. Sea kayak examples: beginner trips under about 7 knots of wind and 1 ft waves; advanced up to about 25 knots and 6 ft (AMC Boston Paddlers). ACA coastal kayaking Levels 2 to 5 can count as evidence. See [AMC Boston Paddlers](https://amcbostonpaddlers.org/?p=141). |
| Resort skiing and snowboarding | Green, Blue, Black, Double Black | Ratings are relative to each resort and not standardized across resorts; typical slope ranges are about 6 to 25% green, 25 to 40% blue, steeper for black. See [Piste (Wikipedia)](https://en.wikipedia.org/wiki/Piste). |
| Backcountry skiing | ATES terrain class: Simple, Challenging, Complex (version 2 adds 0 and 4) plus avalanche training level | ATES rates terrain exposure, independent of daily avalanche hazard. Club courses require a Level 1 avalanche course. See [Parks Canada ATES](https://parks.canada.ca/pn-np/bc/glacier/visit/hiver-winter/ski/ates) and [avalanche.org](https://avalanche.org/avalanche-encyclopedia/terrain/avalanche-terrain-exposure/avalanche-terrain-exposure-scale-ates/). |

Sources for OneSignal (checked 2026-12-21): [Create message API](https://documentation.onesignal.com/reference/create-message), [Aliases and external IDs](https://documentation.onesignal.com/docs/aliases), [Data tags](https://documentation.onesignal.com/docs/data-tags), [Custom events](https://documentation.onesignal.com/docs/custom-events). Verify current plan limits and platform behavior before building.

### Appendix D: Club documents reviewed (Member Resources, 2026-12-21)

Read in detail or in part (visual preview, since the PDFs are not text-extractable in the browser):
- **Trip waiver:** read in full (one page).
- **Form 2, Activity information:** read in full. Fields: committee, committee chair approval, event, meet, date, time, day, round-trip drive, coordinator, backup, leader and assistant leader with phones, cost, map, description. The chair must approve every sanctioned activity before it goes on the calendar; a trip coordinator is only a contact person.
- **Leader and activity guide:** table of contents, leadership selection and qualifications, leader responsibilities, group dynamics (trip pace, introductions, decision-making), the 12-step planning process (get an idea, gather information, plan, chair approval, choose companions, file a trip plan, drive time, trailhead, on the trail, camp, return, trip report), submitting the waiver form, risk management, Leave No Trace, the 13 Essentials, activity policies and the description of administrative forms. Not read page by page: some leadership-theory sections.
- **Form 4, Consent for treatment of a minor:** first page.
- **Dog policy with Form 9:** first page of two.
- **Form 5, Accident or incident report:** first page.
- **Leadership retreat outcomes 2022-23:** SWOT and part of the leadership-role notes. Weaknesses listed include poor membership retention after intro schools, leadership burnout, vacant roles, siloed activity groups, lack of communication to members and low website usage; opportunities include recognition of skill and instruction level and tangible rewards for trip leading.
- **Big hairy audacious goals (five-year plan):** mind map reviewed (membership and marketing goals include electronic membership processing, automatic renewal and reduced churn; risk management goals include trained leaders, mentor programs, a leader packet and a liability waiver).
- **Member benefits summary:** mind map reviewed (desirable items include elevation badges for leaders, electronic communications and an easier reimbursement process).
- **Creating and maintaining an appropriate environment in club activities:** first page.
- **Member code of conduct and ethics:** first page of three.
- **Guide to the Spokane Mountaineers:** cover and one page of 16 (a scanned older document); not read further.

- **Bylaws, amended October 2026:** read from Article I through the start of Article IX (see 4.16). The signature page and past versions (2003 to 2025) were not read.

Not read: Form 1 (membership application and release), Membership terms and conditions, Non-discrimination and anti-harassment policy, Forms 3 (2002), 6, 8a and 8b, the Reimbursement request form, the Leader and activity guide addendum 1 and its 2021 versions, and most of the Guide to the Spokane Mountaineers. Read Form 1 and the Membership terms before building the membership features (4.16), and the non-discrimination policy before the concern-reporting path.

The leadership, mission, history, logo gear and member benefits pages were reviewed on 2026-12-22. Still not reviewed: profile pages, the New Event form, group management screens and contact-support.
