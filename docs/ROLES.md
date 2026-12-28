# User roles

What each role in the prototype can and can't do, as the code enforces it today.

There's no sign-in. The role switcher at the top of each page sets who you are, and each role is one made-up person. Anyone can switch to any role, so these rules show how the app would behave but don't protect anything.

| Role | Person | Leads | Heads | Main menu | Behind their picture |
|---|---|---|---|---|---|
| 👋 Visitor | not a member | | | Events, Schools, Get involved, Resources, Help, Join | none |
| 🥾 Member | Robin Vale | | | adds Members, Groups; loses Join | Profile, Notifications, Renew, their Open to go listings |
| 🧭 Trip leader | Marisol Quint | Hiking, snowshoeing, backpacking | | same as Member | adds My trips |
| 🛡️ Group leader | Theo Lindqvist | Hiking, scrambling | Hiking group (hiking, backpacking, snowshoeing, scrambling) | same as Member | adds My trips, Review |
| 🎖️ Officer | June Okafor, Secretary | Meetings, social, service | Clubwide group (social, service, meetings) | same as Member | adds My trips, Review, Applications |

Open to go is a tab on the Events page.

Trip leaders and group leaders can also host social and service events, and edit or cancel the ones they post.

## Co-leaders and group leaders

Whoever posts an event, or its group leader, can add any number of co-leaders from the listed adult members. A co-leader can edit or cancel the event, answer requests, see the roster, check off paper waivers and sign their own. They don't take a spot. They can't add more leaders.

Officers add and remove the leaders of every activity group on the Groups page. A group leader can also choose who leads trips for each activity in their group.

## One-click sign-up

A member with an emergency contact on their profile can sign up and sign the waiver with one button, which says what it signs. "Sign on paper" is offered beside it, and under 18s only get that.

## Who can view and register

The person who creates an event, or its group leader, answers two questions. Officers can also change any meeting.

| Question | Members only | The public |
|---|---|---|
| Who can view it? | Visitors see only that it's members-only | Visitors see the details |
| Who can register for it? | Members | Visitors too, as guests, with a name and email |

Public registration needs public viewing. New events start as members only.

Members and guests can sign the trip waiver online, with an emergency contact and a typed signature, or sign on paper at the meeting spot. Members sign from the event page any time after signing up and before the start; guests sign as they register. The event's leaders and its group leader see who has signed. Only the person leading the trip can mark a paper waiver as received, or undo that mark. A waiver signed online can't be changed. Under 18s sign on paper.

Whoever leads a trip signs a waiver for it too, from the same event page, and can check off their own paper one.

## Profile pictures

Members add one on Profile. It shows beside their name, with initials when there is none, and only to members. In this demo it clears after a day.

## Tagging in chats

Members can type @ and a name in any event, school or group chat. The tagged person gets a notification and can read that message, even if the rest of the chat isn't open to them. People hidden from the directory and visitors can't be tagged, and visitors can't tag.

## Open to go

Members say which activity they're up for (trips, social or service events), on what date, and whether morning, afternoon, evening or all day. Other members see the names and can add their own. People hidden from the directory appear as "A member not in the directory". Names with the same activity, date and time frame count together.

A member can add where, how hard and what they have in mind. That makes it a request: the group head is told and doesn't have to wait for five names. What was typed stops showing after a day.

For a request, or at five names, the head of that activity group gets a button that notifies everyone else who leads the activity. It works once per request, and not if a trip of that activity is already posted for that date and time. Those leaders see it under "Leaders wanted" on My trips, with a shortcut to post the trip. No email is sent. If OneSignal is set up (see DEPLOY.md), those leaders also get a phone or desktop alert, as does a new co-leader.

## At a glance

| Action | Visitor | Member | Trip leader | Group leader | Officer |
|---|---|---|---|---|---|
| See public events, filter and search | Yes | Yes | Yes | Yes | Yes |
| See members-only events | Only that it's members-only, by direct link | Yes | Yes | Yes | Yes |
| See who's going | No, only spots left | Yes | Yes | Yes | Yes |
| Sign up or join a waitlist | As a guest, if the public can register | Yes | Yes | Yes | Yes |
| Cancel own spot | No | Yes | Yes | Yes | Yes |
| Member directory and own profile | No | Yes | Yes | Yes | Yes |
| Post or duplicate events | No | No | Own activities, social, service | Own activities, social, service | Social, service, meetings |
| Edit or cancel events | No | No | Events they lead | Events they lead, and any in their group | Any social, service or meeting |
| See rosters and answer requests | No | No | Events they lead | Events they lead, and any in their group | Any social, service or meeting |
| Approve or send back new events | No | No | No | Hiking group | Clubwide group |
| Review membership applications | No | No | No | No | Yes |
| Apply for membership | Yes | Yes | Yes | Yes | Yes |
| See who's open to go, and add own name | No | Yes | Yes | Yes | Yes |
| Add co-leaders to an event | No | No | Events they posted | Events they posted, and any in their group | Events they posted, and clubwide ones |
| Add or remove group leaders | No | No | No | No | Yes |
| Choose who leads an activity | No | No | No | Hiking group | No |
| Notify leaders when five want to go | No | No | No | Hiking group | No (clubwide activities aren't offered) |

## 👋 Visitor

**Can**
- Browse, filter and search public events, and see how many spots are left.
- Open a public event's details and packing list, and share it.
- Register as a guest where the public can register, and sign the trip waiver online (18 or older).
- Apply for membership.

**Cannot**
- Sign up for members-only registration, or cancel a guest spot themselves.
- See attendee names or the member directory.
- See the details of a members-only event.

## 🥾 Member

**Can**
- Do everything a visitor can, and see members-only events.
- Sign up, leave a note for the leader, and give up the spot. A full event puts you on its waitlist.
- Sign the trip waiver online for an event they've signed up for.
- Ask to join events that need the leader's approval.
- See who's going and browse the directory.
- Edit their introduction, interests, levels and whether they're listed.

**Cannot**
- Post, edit, cancel or review events.
- Sign up again after a leader has declined them for that event.
- Sign up for an event that has started or isn't approved.

A level warning never blocks a sign-up. The member sees it, and so does the leader.

## 🧭 Trip leader

**Can**
- Do everything a member can.
- Post events in the activities they lead, plus social and service events. Each one waits for the group leader's approval.
- Edit, duplicate or cancel their own events.
- Mark each of their events as open to the public or members only.
- See their roster and approve, waitlist, decline or remove people, and change the order of the waitlist. A spot that opens goes to the next person in line.
- Mark paper waivers as received on the trips they lead.
- Sign the trip waiver for their own trips.

**Cannot**
- Post in an activity they don't lead, or post meetings.
- Manage another leader's event.
- Approve their own new event.
- Add someone to a full event without first raising the limit.

Editing an approved event keeps it approved, unless the change moves it to another group.

## 🛡️ Group leader

**Can**
- Do everything a trip leader can, for hiking and scrambling.
- Approve new events in the hiking group, or send them back with a note.
- Edit, cancel and manage the roster of any event in the hiking group, including whether it's open to the public.

**Cannot**
- Review or manage events in other groups.
- Duplicate an event in an activity they don't lead, even within their group.
- Review membership applications.

A group leader can approve events they posted themselves.

## 🎖️ Officer

**Can**
- Do everything a member can.
- Post social, service and meeting events.
- Approve, edit, cancel and manage any social, service or meeting event.
- Read membership applications, then approve them or send them back with a note. Approving adds the person to the member list.

**Cannot**
- Post, manage or review trips in other groups.

## Gaps to know about

- A guest who skips the online waiver can't come back to sign it, and the waiver wording is made up for the demo.
- A paper check-off records who marked it and when, but undoing it leaves no history. There's no photo of the paper. Leaders check off their own paper waivers, with no second person confirming.
- Guests have no sign-in, so they can't cancel. The leader can remove them, and guest details are cleared after a day, the next time a guest registers.
- Unlisted members are left out of the directory, but their names still show on the events they join.
- Sent-back applications aren't returned to the applicant.

## Groups, notifications, help and page editing

| Action | Visitor | Member | Group leader | Officer |
|---|---|---|---|---|
| Read help and ask a question | Yes | Yes | Yes | Yes |
| Join or leave a group, follow, see notifications | No | Yes | Yes | Yes |
| Read and post in a group's discussion and files | No | Groups joined | Also the group they head | All |
| Remove someone else's group message or file | No | No | In their group | Yes |
| Edit school and club pages, restore versions | No | No | No | Yes |

There are nine groups, one per approval route: Hiking, Climbing, Mountain biking, Road biking, Paddling, Skiing, Conservation, Cabin and Clubwide. Every member is in Conservation. Groups other than Hiking and Clubwide have group leaders in the sample data, but the role switcher can't act as them, so their new events stay waiting.

## Where the rules live

`src/lib/roles.ts` (the five roles), `src/lib/viewer.ts` (permission checks) and `src/app/actions.ts` (every change to the data checks permission again on the server).

## Resources, spaces, goals and partner events

| Action | Visitor | Member | Officer |
|---|---|---|---|
| Public resource pages, schools, online links | Yes | Yes | Yes |
| Member resources, newsletters, discounts, goals | No | Yes | Yes |
| Chat on events | Only where the public can register | Yes | Yes |
| Upload pictures and files on events and schools | No | Yes | Yes |
| See event pictures | Only those added by whoever posted it, on events the public can view | Yes | Yes |
| School chat and files | No | Yes | Yes |
| Remove someone else's message or file | No | Only on events they lead or head | Schools; clubwide events |
| Offer to help with a goal | No | Yes | Yes, and sees every offer |
| Bring in and publish partner events | No | No | Yes |

Whoever posted an event can add pictures while it waits for approval. Visitors who chat type a name, and see other members as "A member" unless they lead the event.

In this demo, messages, files and goal offers that people add are cleared after a day. A real version would keep them. Partner events have no sign-ups; they link to the organization's page.

## Profiles and phone numbers

| Who | Sees on a profile |
|---|---|
| Visitor | Name, photo and club roles, only for people they already see by name |
| Member | Photo, introduction, interests, badges and past events, unless hidden |
| The owner | Everything, including their full name and who asked for their number |

A person who left the member directory has a profile only they can see. A display name replaces the full name except on waivers, a trip leader's roster and applications.

Phone numbers go only to members with a current membership, one request at a time, up to 10 people a day. Junior members' numbers are never shown to others. A leader can offer theirs on an event they posted, to all members or only those with a spot, until it ends.

