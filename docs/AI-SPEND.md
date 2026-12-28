# Paid AI calls

Calls on the project's Anthropic key. Add a row each time money is spent, and tell the user the amount and the new total. Claude Opus 5.6 costs $4 per million input tokens and $20 per million output tokens (checked 2026-12-22). Claude Code's own usage isn't included.

| Date | What | Cost | Running total | How known |
|---|---|---|---|---|
| 2026-12-22 | AI feature test: 6 searches, 6 help questions, 9 partner pages | about $0.34 | about $0.34 | Estimate: input counted afterwards ($0.24), output assumed |
| 2026-12-22 | Verifying the three fixes: 3 help questions, 1 test page | $0.031 | about $0.37 | Measured from the API's token counts |
| 2026-12-24 | Live test of the public app: 4 searches, 9 partner pages | about $0.30 | about $0.67 | Estimate: token counts not measured |
| 2026-12-24 | Live test of the private app: 2 searches, 4 help questions, 9 partner pages | about $0.33 | about $1.00 | Estimate: token counts not measured |
| 2026-12-24 | Checking the fixes on the public site: 1 search | about $0.01 | about $1.01 | Estimate |
| 2026-12-24 | Partner check on the public site after the time fix: 9 partner pages | about $0.26 | about $1.27 | Estimate |
| 2026-12-24 | Haiku 5.5 vs Opus 5.6, run locally: 8 searches, 6 help questions, 9 partner pages on each | $0.376 | about $1.65 | Measured from the API's token counts |
| 2026-12-24 | Retest after prompt changes: Haiku on all features plus one more import run, Sonnet 5.6 on import | $0.148 | about $1.80 | Measured from the API's token counts |
| 2026-12-24 | Model eval: Haiku 5.5, 5 runs of 8 searches, 6 help questions and 9 partner pages | $0.054 | about $1.85 | Measured from the API's token counts |
| 2026-12-24 | Help prompt fix: Haiku 5.5, 6 help questions, 5 runs | $0.006 | about $1.86 | Measured from the API's token counts |
| 2026-12-28 | RAG baseline: 26 questions with all 17 documents in the prompt, Opus 5.6 | $0.130 | about $1.99 | Measured from the API's token counts |
