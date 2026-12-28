// Baseline: every document goes in the prompt, with no retrieval.
// Run: node --env-file=.env.turso rag/baseline.mjs   (spends money on the Anthropic key)
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const MODEL = process.env.RAG_MODEL ?? "claude-opus-5-6";
const here = new URL(".", import.meta.url);
const files = readdirSync(new URL("corpus/", here)).filter((f) => f.endsWith(".md")).sort();
const corpus = files.map((f) => `<document file="${f}">\n${readFileSync(new URL(`corpus/${f}`, here), "utf8")}\n</document>`).join("\n");
const questions = readFileSync(new URL("questions.jsonl", here), "utf8").trim().split("\n").map((l) => JSON.parse(l));

const system = `You answer members' questions about an outdoor club, using only the documents below.

- Answer in one to three short sentences.
- Each document has a status. Answer from current documents unless the question asks about the past.
- List in "sources" the file name of every document the answer came from.
- If the documents don't answer the question, set answered to false, say so, and leave sources empty. Don't fill the gap from general knowledge.

${corpus}`;

const schema = {
  type: "object",
  properties: { answered: { type: "boolean" }, answer: { type: "string" }, sources: { type: "array", items: { type: "string" } } },
  required: ["answered", "answer", "sources"],
  additionalProperties: false,
};

const client = new Anthropic();

async function ask(q) {
  const start = Date.now();
  const r = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: `<question>\n${q.question}\n</question>` }],
    output_config: { effort: "medium", format: { type: "json_schema", schema } },
  });
  const ms = Date.now() - start;
  const text = r.content.find((b) => b.type === "text")?.text;
  const out = r.stop_reason === "end_turn" && text ? JSON.parse(text) : null;
  const expected = [...new Set(q.sources.map((s) => s.file))];
  return {
    id: q.id, type: q.type, question: q.question, reference: q.answer,
    ...out, stop: r.stop_reason, model: r.model, ms, usage: r.usage,
    citedExpected: expected.every((f) => out?.sources.includes(f)),
    declinedRight: out ? out.answered === (q.type !== "unanswerable") : false,
  };
}

// The first question writes the prompt cache; the rest read it.
const results = [await ask(questions[0])];
for (let i = 1; i < questions.length; i += 5) results.push(...(await Promise.all(questions.slice(i, i + 5).map(ask))));

const sum = (k) => results.reduce((n, r) => n + (r.usage[k] ?? 0), 0);
// Claude Opus 5.6 prices per million tokens: input, cache write, cache read, output.
const cost = MODEL === "claude-opus-5-6"
  ? (sum("input_tokens") * 4 + sum("cache_creation_input_tokens") * 5 + sum("cache_read_input_tokens") * 0.2 + sum("output_tokens") * 20) / 1e6
  : null;

writeFileSync(new URL("results/baseline.json", here), JSON.stringify({ model: MODEL, documents: files.length, cost, results }, null, 2) + "\n");

for (const r of results) {
  console.log(`\n#${r.id} ${r.type} | cited:${r.citedExpected ? "ok" : "MISS"} declined:${r.declinedRight ? "ok" : "WRONG"} | ${r.stop}\n  ref: ${r.reference}\n  got: ${r.answer}  [${r.sources?.join(", ")}]`);
}
const times = results.map((r) => r.ms).sort((a, b) => a - b);
console.log(`\ncost $${cost?.toFixed(4)} | median ${times[13]} ms | slowest ${times.at(-1)} ms | tokens in ${sum("input_tokens")}, write ${sum("cache_creation_input_tokens")}, read ${sum("cache_read_input_tokens")}, out ${sum("output_tokens")} | models ${[...new Set(results.map((r) => r.model))]}`);
