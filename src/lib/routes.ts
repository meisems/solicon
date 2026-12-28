import { getArticleBySlug } from "../data/encyclopedia";
import { GLOSSES } from "../data/glosses";
import { LEXICON_ENTRIES, getEntryBySlug } from "../data/lexicon";
import { ENCYCLOPEDIA_ARTICLES } from "../data/encyclopedia";
import { getDocById } from "../data/publicDocs";

// Shared by the app and by the build step that writes one HTML file per page.
export type View =
  | "dashboard"
  | "dictionary"
  | "encyclopedia"
  | "decoder"
  | "token"
  | "docs"
  | "not-found";

export interface Route {
  view: View;
  slug: string | null;
}

const SECTIONS: Record<string, View> = {
  dictionary: "dictionary",
  encyclopedia: "encyclopedia",
  decoder: "decoder",
  token: "token",
  docs: "docs",
};

export function parsePath(pathname: string): Route {
  const lost: Route = { view: "not-found", slug: null };
  const [section, slug, ...rest] = pathname.split("/").filter(Boolean);
  if (!section) return { view: "dashboard", slug: null };
  const view = SECTIONS[section];
  if (!view || rest.length > 0) return lost;
  if (!slug) return { view, slug: null };
  // Slugs are plain ASCII, so anything needing decoding is unknown anyway.
  const known =
    (view === "dictionary" && getEntryBySlug(slug)) ||
    (view === "encyclopedia" && getArticleBySlug(slug)) ||
    (view === "docs" && getDocById(slug));
  return known ? { view, slug } : lost;
}

export const termPath = (slug: string) => `/dictionary/${slug}`;
export const guidePath = (slug: string) => `/encyclopedia/${slug}`;
export const docPath = (slug: string) => `/docs/${slug}`;

export interface PageMeta {
  title: string;
  description: string;
}

export function pageMeta({ view, slug }: Route): PageMeta {
  if (slug && view === "dictionary") {
    const entry = getEntryBySlug(slug)!;
    return {
      title: `${entry.term}: meaning in crypto — Solicon`,
      description: `${entry.term} (${GLOSSES[slug]}). ${entry.definition}`,
    };
  }
  if (slug && view === "encyclopedia") {
    const article = getArticleBySlug(slug)!;
    return { title: `${article.title} — Solicon`, description: article.subtitle };
  }
  if (slug && view === "docs") {
    const doc = getDocById(slug)!;
    return { title: `${doc.title} — Solicon docs`, description: doc.summary };
  }
  switch (view) {
    case "dictionary":
      return {
        title: "Crypto slang dictionary, A–Z — Solicon",
        description: `${LEXICON_ENTRIES.length} crypto terms in plain English, from Solana, Bitcoin, Ethereum, BNB Chain, Hyperliquid, Sui, Cosmos and TON.`,
      };
    case "encyclopedia":
      return {
        title: "Crypto encyclopedia — Solicon",
        description: `${ENCYCLOPEDIA_ARTICLES.length} sourced guides to how Solana, Bitcoin, Ethereum rollups, perps, pools and launches work.`,
      };
    case "decoder":
      return {
        title: "Crypto slang decoder — Solicon",
        description:
          "Paste a crypto post and read it in plain English. Everything runs in your browser; the text is never sent anywhere.",
      };
    case "token":
      return {
        title: "$SOLICON token & holder review — Solicon",
        description: "Whether $SOLICON has launched, its mint address if live, and the holder review queue for auto-listing community entries.",
      };
    case "docs":
      return {
        title: "Docs — Solicon",
        description: "How Solicon works: the decoder, submissions and votes, privacy, caching and the public API.",
      };
    case "not-found":
      return { title: "Page not found — Solicon", description: "There is no page at this address." };
    default:
      return {
        title: "Solicon — crypto slang dictionary, decoder & encyclopedia",
        description: `Look up ${LEXICON_ENTRIES.length} crypto terms, paste a post to decode its slang, and read sourced guides. No login.`,
      };
  }
}
