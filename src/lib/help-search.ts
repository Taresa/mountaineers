// Finds help articles by their words. This is the whole search when the AI is off.
import { ARTICLES, type Article } from "@/content/help";

const STOP = new Set("a an and are at be can do does for from get how i if in is it me my of on or the to up what when where with you your change".split(" "));
// People say "trip" or "hike" where the articles say "event".
const SAME: Record<string, string> = { trip: "event", hike: "event" };
const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g)?.map((w) => w.replace(/(ing|ed|s)$/, "")).filter((w) => w.length > 1 && !STOP.has(w)).map((w) => SAME[w] ?? w) ?? [];

/** The closest articles, best first. Empty when nothing matches. */
export function findArticles(question: string, articles: Article[] = ARTICLES, limit = 3): Article[] {
  const asked = [...new Set(words(question))];
  return articles
    .map((article) => {
      const title = new Set(words(article.title));
      const rest = new Set(words(`${article.keywords} ${article.summary}`));
      const score = asked.reduce((n, w) => n + (title.has(w) ? 3 : rest.has(w) ? 1 : 0), 0);
      // Between close matches, the article whose title is mostly what was asked comes first.
      return { article, score: score && score + asked.filter((w) => title.has(w)).length / title.size };
    })
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map((r) => r.article);
}

/** An answer counts only if it points at real articles. Anything else is treated as "not covered". */
export function checkAnswer(answer: string, cited: string[], articles: Article[] = ARTICLES): { answer: string; slugs: string[] } | null {
  const slugs = articles.filter((a) => cited.includes(a.slug)).map((a) => a.slug);
  return slugs.length && answer.trim() ? { answer: answer.trim().slice(0, 1200), slugs } : null;
}
