# Questions for Jason

Updated after our call on December 23, 2026. Open questions come first, in order of priority. What we covered on the call is at the bottom, so you can correct anything I got wrong.

Targets: feature complete January 20, live January 30.

## 1. Can change the plan

1. If our own front end calls Salesforce through the API, do members still use up paid logins? What exactly counts as a billable login?
   - So far: you're going to look into this.
   - Answer:
2. Is January 30 the last day to cancel the user licenses with no further charge?
   - So far: you think so, and you're going to confirm.
   - Answer:
3. If we aren't ready, what is the shortest renewal term we can buy, and what would it cost?
   - Answer:
4. What should members sign in with: Google, Microsoft, email, or accounts we manage ourselves?
   - So far: undecided. The requirements document asks for Microsoft, Google and email.
   - Answer:
5. Is January 30 firm for real members, or could we test from January 20 and switch some members later?
   - Answer:

## 2. Decides how we build

6. ~~Should we rebuild the front end in Go with Datastar, or keep my prototype's code?~~ **Decided: Go and Datastar.**
   - Answer: the real site uses Go and Datastar, and my prototype stays a separate demo (December 27).
7. Is Salesforce's standard API enough, or will we need our own web service endpoints in Apex (Salesforce's programming language)?
   - So far: the plan is API calls to the existing Salesforce data.
   - Answer:
8. What runs automatically inside Salesforce (approvals, emails, DonorBox) and must keep working? Which call does DonorBox make when someone joins?
   - So far: DonorBox creates the contact record. You want to find the exact call and try mocking it in staging.
   - Answer:
9. How does a contact record (from DonorBox) connect to the user record someone sees when signed in?
   - So far: both exist, and you haven't dug into why.
   - Answer:
10. Where should we host the Go server? It needs hosting that keeps it running. I'll do the work in the club's GitHub organization.
    - Answer:
11. When you commit code, should it deploy to the live site automatically, or should one of us release it?
    - Answer:

12. How should we tell apart changes for the current site and changes for the new one you're building? For example, is `salesforce` for the current site and `member-site` for the new one, or should we use labels? And when something changes on the current site, who makes sure the new site picks it up?
    - Answer:

## 3. Takes time to get, so worth starting now

13. ~~Staging access: can you add me as an admin and send my username?~~ **Provided, but I still need help getting in.**
    - Answer: you emailed the admin login steps and username on December 23.
14. Does the Board need to approve using the name, logo, wording and photos on the new site? If so, when does it next meet?
    - Answer:
15. Which web address can the site and its sign-in emails use?
    - Answer:
16. Who should own the accounts for sign-in, email, hosting, AI and alerts: the club or me?
    - Answer:
17. Who pays for those, and is there a budget limit?
    - Answer:

## 4. Needed before January 20

18. How clean are member email addresses? Are there duplicates, or members with none?
    - Answer:
19. Should chairs approve events on the new site or in Salesforce?
    - Answer:
20. If January 20 gets tight, what can wait? Candidates: Open to go (finding trip partners), five-year goals, partner events, page editing, AI search and AI help.
    - Answer:

## 5. Can wait, or be answered by email

21. In my prototype, anyone tagged in a chat can read that message, even outside the group. Is that acceptable to the club?
    - Answer:
22. When a members-only event is shared, should outsiders see nothing (as in my prototype), or the title, date and general area (as the spec says)?
    - Answer:
23. Should member messages stay on the site, or move to Slack?
    - Answer:

## Covered on the call

| Topic | What I heard |
|---|---|
| What costs money | The user licenses, mostly logins, going up to about $16,000 a year. The Salesforce platform and 10 admin licenses are free to the club as a nonprofit. |
| Does Salesforce stay? | Yes, as the database. The new front end calls its API, so there is no big data migration. What we replace is the paid sign-in. |
| Sandbox | A staging copy exists, and the proof of concept will be built against it. It can be refreshed up to every 5 days, but a refresh may overwrite your custom work there. |
| Code | Salesforce code and deployment tools are in `spokanemountaineers/salesforce`. The development tools load from its Nix flake. |
| Brand | Follow the style guide at docs.spokanemountaineers.org/brand/style-guide/. |
| Maintenance | You want to be replaceable, so every change comes with documentation. |
| WordPress | Ruled out: it can't be kept in a code repository or managed from the command line. |
| My role | Product manager for Website 2.0: user acceptance testing and gathering feedback from members in different roles. |
| Testers | The Website Testing and Feedback activity group. You're presenting Website 2.0 to members on January 11. |
