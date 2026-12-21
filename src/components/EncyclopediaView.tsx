import { useMemo, useState } from "react";
import {
  ENCYCLOPEDIA_ARTICLES,
  ENCYCLOPEDIA_CATEGORIES,
  getArticleBySlug,
  type EncyclopediaCategory,
} from "../data/encyclopedia";
import { getEntryBySlug } from "../data/lexicon";

interface EncyclopediaViewProps {
  activeArticleSlug: string | null;
  onSelectArticle: (slug: string | null) => void;
  onOpenTerm: (termSlug: string) => void;
}

export function EncyclopediaView({
  activeArticleSlug,
  onSelectArticle,
  onOpenTerm,
}: EncyclopediaViewProps) {
  const [category, setCategory] = useState<EncyclopediaCategory | "All">("All");
  const [query, setQuery] = useState("");

  const activeArticle = activeArticleSlug
    ? getArticleBySlug(activeArticleSlug)
    : undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENCYCLOPEDIA_ARTICLES.filter((art) => {
      if (category !== "All" && art.category !== category) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.subtitle.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  if (activeArticle) {
    return (
      <section aria-labelledby="article-title">
        <div style={{ marginBottom: "1.25rem" }}>
          <button
            type="button"
            className="btn-secondary btn-compact"
            onClick={() => onSelectArticle(null)}
          >
            ← Back to Encyclopedia Index
          </button>
        </div>

        <div className="article-layout">
          <aside className="article-toc" aria-label="Article table of contents">
            <p className="toc-heading">In this guide</p>
            <ul className="toc-list">
              {activeArticle.sections.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`}>{sec.heading}</a>
                </li>
              ))}
              <li>
                <a href="#referenced-terms">Referenced Lexicon Terms</a>
              </li>
            </ul>
          </aside>

          <article className="article-body">
            <header className="article-header">
              <p className="kicker">
                <span>{activeArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.readingMinutes} min read</span>
              </p>
              <h1 id="article-title" className="article-title">
                {activeArticle.title}
              </h1>
              <p className="article-subtitle">{activeArticle.subtitle}</p>
            </header>

            {activeArticle.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="article-section">
                <h2>{sec.heading}</h2>
                {sec.body.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
                {sec.keyTakeaway && (
                  <div className="takeaway-box">
                    <span className="takeaway-label">Key Takeaway</span>
                    {sec.keyTakeaway}
                  </div>
                )}
              </section>
            ))}

            <div id="referenced-terms" className="crosslink-panel">
              <h3>Referenced Lexicon Terms</h3>
              <div className="entry-related" style={{ marginBottom: 0 }}>
                {activeArticle.relatedTerms.map((termSlug) => {
                  const entry = getEntryBySlug(termSlug);
                  if (!entry) return null;
                  return (
                    <button
                      key={termSlug}
                      type="button"
                      className="related-chip"
                      onClick={() => onOpenTerm(termSlug)}
                    >
                      {entry.term} →
                    </button>
                  );
                })}
              </div>
            </div>

            {activeArticle.relatedArticles.length > 0 && (
              <div className="crosslink-panel">
                <h3>Continue Reading</h3>
                <div className="entry-related" style={{ marginBottom: 0 }}>
                  {activeArticle.relatedArticles.map((artSlug) => {
                    const art = getArticleBySlug(artSlug);
                    if (!art) return null;
                    return (
                      <button
                        key={artSlug}
                        type="button"
                        className="btn-secondary btn-compact"
                        onClick={() => {
                          onSelectArticle(artSlug);
                          window.scrollTo({ top: 0, behavior: "auto" });
                        }}
                      >
                        {art.title} →
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </article>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="encyclopedia-heading">
      <div className="edition-hero" style={{ gridTemplateColumns: "1fr" }}>
        <div>
          <p className="kicker">
            <span>Volume II · Encyclopedia</span>
            <span aria-hidden="true">·</span>
            <span>{ENCYCLOPEDIA_ARTICLES.length} structured guides</span>
          </p>
          <h1 id="encyclopedia-heading" className="page-title">
            Deep explainers for how Solana really works.
          </h1>
          <p className="page-lead">
            Long-form reference guides covering consensus, Jito MEV, memecoin launch mechanics, SPL
            token hygiene, DeFi liquidity pools, and Crypto Twitter linguistics — every article
            cross-linked back to Dictionary terms.
          </p>
        </div>
      </div>

      <div className="lexicon-controls">
        <div className="search-row">
          <div className="search-input-wrap">
            <label htmlFor="ency-search" className="sr-only">
              Search Encyclopedia guides
            </label>
            <input
              id="ency-search"
              type="search"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides (e.g. slots, Jito, bonding curve, rent, security)…"
            />
          </div>
        </div>

        <div className="filter-pills" role="group" aria-label="Filter guides by topic">
          {(["All", ...ENCYCLOPEDIA_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill-btn ${category === cat ? "is-active" : ""}`}
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>No Encyclopedia guides matched your search.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="ency-grid">
          {filtered.map((art) => (
            <article key={art.slug} className="ency-card">
              <div className="ency-card-meta">
                <span>{art.category}</span>
                <span>{art.readingMinutes} min read</span>
              </div>
              <h2 className="ency-card-title">{art.title}</h2>
              <p className="ency-card-summary">{art.summary}</p>
              <div className="entry-related" style={{ marginBottom: "0.2rem" }}>
                {art.relatedTerms.slice(0, 4).map((termSlug) => {
                  const entry = getEntryBySlug(termSlug);
                  if (!entry) return null;
                  return (
                    <button
                      key={termSlug}
                      type="button"
                      className="related-chip"
                      onClick={() => onOpenTerm(termSlug)}
                    >
                      {entry.term}
                    </button>
                  );
                })}
              </div>
              <div className="ency-card-foot">
                <span>{art.sections.length} sections</span>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    onSelectArticle(art.slug);
                    window.scrollTo({ top: 0, behavior: "auto" });
                  }}
                >
                  Read guide →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
