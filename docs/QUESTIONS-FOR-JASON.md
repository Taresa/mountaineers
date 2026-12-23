# Questions for Jason

For the meeting on December 23, 2026. Targets: feature complete January 20, data migrated and live January 30.

If time is short, ask the first section.

## Ask first: these can change the plan

1. What exactly renews on January 30: all of Salesforce, or only the member-site (Experience Cloud) licenses?
   - Answer:
2. What does it cost, when is the last day to cancel, and what is the shortest renewal term if we aren't ready?
   - Answer:
3. Should Salesforce stay as the place the club's records live, or is the goal to leave it completely?
   - Answer:
4. Who administers Salesforce, and can we have a sandbox (a test copy) by December 30?
   - Answer:
5. Is January 30 a firm date for real members, or would a test version on January 20 and a later switch be acceptable?
   - Answer:

## Salesforce and data

6. Which edition and licenses does the club have, including any free nonprofit or integration licenses?
   - Answer:
7. Which objects and custom fields hold members, memberships, events, sign-ups and schools? Can we get the full field list by December 30? The repository holds only some of them.
   - Answer:
8. What runs automatically inside Salesforce (approvals, emails, DonorBox sync) and must keep working?
   - Answer:
9. Which old posts, group files and documents must carry over?
   - Answer:
10. Can past waivers be exported, and how long must they be kept?
    - Answer:
11. How clean are member email addresses? Are there duplicates or members with none?
    - Answer:
12. Do chairs approve events on the new site or in Salesforce?
    - Answer:
13. Do members or staff need reports?
    - Answer:
14. What do "All Events" and "Event Requests" show today?
    - Answer:

## Brand, web address and accounts

15. Can you send the logo file and club colors by December 28?
    - Answer:
16. Is the Green Ring look acceptable, or do you want the Alpine Field Guide look from the requirements?
    - Answer:
17. Which web address can the site and its sign-in emails use?
    - Answer:
18. Who should own the accounts for Google and Microsoft sign-in, email, hosting, AI and alerts: the club or me?
    - Answer:
19. Who pays for those, and is there a budget limit?
    - Answer:

## Approval, testing and upkeep

20. Who asks the Board to approve the name, logo, wording and photos, and when does the Board next meet?
    - Answer:
21. Who will test from January 20, and how should they report problems?
    - Answer:
22. Who maintains the site after launch, and are they comfortable with Go?
    - Answer:
23. When you write code, should it deploy to the live site? Vercel's free plan can block that on a private repository. The choices are a paid plan, a public repository, or only I commit to the live version.
    - Answer:

## Product choices

24. Should member messages stay in the app, or move to Slack?
    - Answer:
25. When a members-only event is shared, should outsiders see nothing (as now), or the title, date and general area (as the spec says)?
    - Answer:
26. Anyone tagged in a chat can read that message, even outside the group. Is that acceptable to the club?
    - Answer:
27. If January 20 gets tight, which can wait: Open to go, five-year goals, partner events, page editing, AI search and AI help?
    - Answer:

## From the club's repositories (ask early: these affect the build)

28. Will the Go app read and write Salesforce records directly, or will you add web service endpoints in Apex? The existing code serves Salesforce screens.
    - Answer:
29. Should the Go app's code go in the club's GitHub organization, and should it be hosted on Google Cloud?
    - Answer:
