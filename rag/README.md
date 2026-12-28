# Retrieval experiment: club documents

A synthetic document set and question set for testing retrieval-augmented generation (RAG). **The experiment has not been built or run, so there are no results yet.**

Every document is invented for Trailhead Club. The kinds of documents (bylaws with past versions, leader guides, forms, minutes) follow what an outdoor club typically keeps; none of the wording or figures comes from a real club.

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
