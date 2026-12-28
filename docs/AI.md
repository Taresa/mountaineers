# AI features

What AI does in this app today and what is planned. **AI assists and suggests. People decide.**

## Built

All use Claude through the Anthropic SDK, and all are off unless `ANTHROPIC_API_KEY` is set (and `AI_MODE` isn't `sample`). All three were run against the real model between December 22 and 24, 2026, in test runs listed with their cost in [AI-SPEND.md](AI-SPEND.md). [The README](../README.md#choosing-the-model-with-evidence) compares Haiku 5.5 with the Opus 5.6 default.

| | Plain-language search | Reading partner event pages |
|---|---|---|
| Who uses it | Anyone on the Events page | Officers, on "Events from partners" |
| What it does | Turns a sentence such as "easy snowshoe this Saturday" into the normal search filters | Lists the dated events on another organization's page when it has no calendar feed |
| What is sent to the model | The sentence, today's date and the list of areas | The text of the public page, its address and today's date |
| What keeps it in check | It only fills in filters, which show as chips people can change. Ordinary code runs the search, so it can't invent an event. | Code checks each date and keeps only links to that organization. An officer must publish each listing. |
| With AI off or failing | Simple pattern matching reads the sentence | Those sources are skipped. Sources with calendar feeds still work, without AI. |
| Daily limit | 50 searches (`AI_DAILY_LIMIT`) | 40 pages |
| Model override | `SEARCH_MODEL` | `IMPORT_MODEL` |
| Code | `src/lib/ai/search.ts` | `src/lib/ai/extract-events.ts` |

The default model for both is Claude Opus 5.6, which needs an account with 30-day data retention. Pages are not read by AI where the site's `robots.txt` asks AI readers to stay out.

### Help answers

| | |
|---|---|
| Who uses it | Anyone on the Help page |
| What it does | Answers a question about using the app, and links the articles it used |
| What is sent to the model | The question and the help articles |
| What keeps it in check | Code drops any answer that doesn't cite a real article. The model is told to say when the articles don't cover something. |
| With AI off or failing | The closest articles by keyword, with no written answer |
| Daily limit | 50 questions (`AI_DAILY_LIMIT`, counted apart from search) |
| Model override | `HELP_MODEL` |
| Code | `src/lib/ai/help.ts` |

## Planned

None of these is built. Section numbers refer to [SPEC.md](SPEC.md), and phases to [ROADMAP.md](ROADMAP.md). The phase is the earliest one where the thing the feature works on would exist.

| Feature | What it would do | Guardrail | Phase |
|---|---|---|---|
| Waiver photo reader (4.6) | Read a photo of a paper waiver into the roster, and batch-read archived ones | Test with real samples first. A person confirms every row, the model never judges a signature, and the photo is kept. | 3 |
| Demand summary for leaders (4.11) | Summarize who is free when and suggest a trip | The leader chooses | 3 |
| Safety paperwork helper (4.11) | Help fill in incident report fields and pick the right forms | A person reviews and submits. No medical advice. | 3 |
| Requirement matching (4.9, 4.11) | Suggest whether an event counts toward a school requirement | An instructor or leader confirms | 4 |
| Fit check (4.11) | Compare a member's qualifications with an event's level and explain gaps | Advice only. It warns and never blocks. | 4 |
| Event drafting (4.11) | Draft a description, gear list and prerequisites from notes or a past event | The leader edits before submitting | 5 |
| Suggested trips and weekly digest (4.11) | Point members to events matching their level, interests and availability | Members can tune it or turn it off | 5 |
| Club Q&A (4.11) | Extend help answers to questions about bylaws, cabin rules, school requirements and newsletters | Cites the documents, and says when it doesn't know | 5 |
| Feedback summary (4.18) | Summarize event feedback for leaders over time | Never reveals anonymous authors. Leaders can read the originals. | 5 |
| Gear listing assistant (4.10) | Draft a swap listing from photos, suggest a price range, flag possibly recalled or expired safety gear | The seller confirms every field | 5 |

## Rules for any AI feature

- No autonomous approvals of events, qualifications or waivers.
- No AI-created endorsements and no waiver decisions.
- Show why a suggestion was made.
- Keep member data out of third-party model training.
- Log AI-assisted actions.
- Let members opt out.

The last two are not built yet: the app only counts calls, to enforce the daily limits. Both belong in phase 1, before real members use it.
