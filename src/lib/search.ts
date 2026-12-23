import { ALPHABETICAL_ENTRIES, type LexiconEntry } from "../data/lexicon";
import { ENCYCLOPEDIA_ARTICLES, type EncyclopediaArticle } from "../data/encyclopedia";
import { GLOSSES } from "../data/glosses";

/** Lowercase, straighten quotes, and treat hyphens, slashes and $ as spaces. */
export function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[-_/$]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Edit distance counting a swapped pair as one edit; gives up above `max`. */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j], prev2[j - 2] + 1);
      }
    }
    if (Math.min(...row) > max) return max + 1;
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

const TERM_INDEX = ALPHABETICAL_ENTRIES.map((entry) => ({
  entry,
  term: normalize(entry.term),
  aliases: entry.aliases.map(normalize),
  gloss: ` ${normalize(GLOSSES[entry.slug] ?? "")}`,
  body: ` ${normalize(`${entry.definition} ${entry.chainContext} ${entry.category} ${entry.chain}`)}`,
}));

function scoreName(name: string, q: string): number {
  if (name === q) return 100;
  if (name.startsWith(q)) return 80 - Math.min(10, name.length - q.length);
  if (` ${name}`.includes(` ${q}`)) return 60;
  if (q.length >= 3 && name.includes(q)) return 40;
  return 0;
}

export interface TermSearch {
  entries: LexiconEntry[];
  /** True when nothing matched literally and these are spelling suggestions. */
  fuzzy: boolean;
}

/** Ranked: headword, then alias, then gloss, then definition; typos last. */
export function searchTerms(query: string, pool?: (entry: LexiconEntry) => boolean): TermSearch {
  const q = normalize(query);
  const index = pool ? TERM_INDEX.filter((t) => pool(t.entry)) : TERM_INDEX;
  if (!q) return { entries: index.map((t) => t.entry), fuzzy: false };

  const scored: { entry: LexiconEntry; score: number }[] = [];
  for (const t of index) {
    let score = scoreName(t.term, q);
    for (const alias of t.aliases) score = Math.max(score, scoreName(alias, q) - 5);
    // Text matches start at a word boundary, so "lp" does not match "help".
    if (score <= 0 && t.gloss.includes(` ${q}`)) score = 25;
    if (score <= 0 && t.body.includes(` ${q}`)) score = 15;
    if (score > 0) scored.push({ entry: t.entry, score });
  }
  if (scored.length > 0) {
    scored.sort((a, b) => b.score - a.score); // stable, so ties stay A–Z
    return { entries: scored.map((s) => s.entry), fuzzy: false };
  }

  if (q.length < 4) return { entries: [], fuzzy: false };
  const max = q.length >= 8 ? 2 : 1;
  const near: { entry: LexiconEntry; d: number }[] = [];
  for (const t of index) {
    const d = Math.min(...[t.term, ...t.aliases].map((n) => editDistance(n, q, max)));
    if (d <= max) near.push({ entry: t.entry, d });
  }
  near.sort((a, b) => a.d - b.d);
  return { entries: near.map((n) => n.entry), fuzzy: near.length > 0 };
}

const GUIDE_INDEX = ENCYCLOPEDIA_ARTICLES.map((article) => ({
  article,
  title: normalize(article.title),
  lead: ` ${normalize(`${article.subtitle} ${article.summary} ${article.category} ${article.relatedTerms.join(" ")}`)}`,
  body: ` ${normalize(article.sections.map((s) => `${s.heading} ${s.body.join(" ")}`).join(" "))}`,
}));

export function searchGuides(query: string): EncyclopediaArticle[] {
  const q = normalize(query);
  if (!q) return ENCYCLOPEDIA_ARTICLES;
  return GUIDE_INDEX.map((g) => ({
    article: g.article,
    score: ` ${g.title}`.includes(` ${q}`) ? 3 : g.lead.includes(` ${q}`) ? 2 : g.body.includes(` ${q}`) ? 1 : 0,
  }))
    .filter((g) => g.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((g) => g.article);
}
