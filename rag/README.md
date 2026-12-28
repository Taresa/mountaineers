# Retrieval experiment: club documents

A synthetic document set and question set for testing retrieval-augmented generation (RAG). **Only the baseline has been run (December 28). No retrieval has been built.**

Every document is invented for Mountaineers. The kinds of documents (bylaws with past versions, leader guides, forms, minutes) follow what an outdoor club typically keeps; none of the wording or figures comes from a real club.

- `corpus/`: 17 Markdown documents. Each starts with a title, `status` (`current` or `superseded`), effective date and audience.
- `questions.jsonl`: 26 questions, each with a reference answer and the passage that supports it.

| Type | What it tests |
|---|---|
| lookup | One fact in one document |
| paraphrase | The question uses different words from the document |
| version | An older document gives a different answer, and the current one must win |
| history | The question asks about an older version on purpose |
| multi-hop | The answer needs two facts, sometimes from two documents |
| unanswerable | The documents don't say, so the right answer is to say that |

## Planned comparison

1. Whole corpus in the prompt, as the baseline. The set is small enough, so retrieval has to earn its place.
2. Keyword retrieval (BM25).
3. Embedding retrieval.
4. Either of those with superseded documents filtered out using `status`.

Score each on whether the right passage was retrieved, whether the answer was correct and cited it, whether unanswerable questions were declined, and cost per question.

## Results

Baseline: all 17 documents in the prompt, Claude Opus 5.6 at medium effort, one run. `baseline.mjs` runs it and `results/baseline.json` holds every answer.

| Measure | Result |
|---|---|
| Correct answers | 26 of 26, judged by Claude reading each against its reference |
| Cited every expected document | 25 of 26 (question 19 left out the bylaws' quorum rule) |
| Unanswerable questions declined | 4 of 4 |
| Cost | $0.13 for the run, about half a cent a question, with prompt caching |
| Time per answer | 1.4 s median, 1.8 s slowest |

The baseline leaves almost no room to do better on accuracy. On this set, retrieval could only win on cost or speed. To test accuracy, the set needs harder questions or many more documents.
