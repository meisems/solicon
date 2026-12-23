import { useMemo, useState } from "react";
import {
  ENCYCLOPEDIA_ARTICLES,
  ENCYCLOPEDIA_CATEGORIES,
  getArticleBySlug,
  readingMinutes,
} from "../data/encyclopedia";
import { GLOSSES } from "../data/glosses";
import { getEntryBySlug } from "../data/lexicon";
import { guidePath, termPath } from "../lib/routes";
import { Link } from "../lib/router";
import { searchGuides } from "../lib/search";

const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export function GuideView({ slug }: { slug: string }) {
  const guide = getArticleBySlug(slug)!;
  return (
    <div className="article-layout">
      <aside className="article-toc">
        <Link href="/encyclopedia" className="text-link">
          ← All guides
        </Link>
        <nav aria-label="In this guide">
          <p className="toc-heading">In this guide</p>
          <ul>
            {guide.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.heading}</a>
              </li>
            ))}
            <li>
              <a href="#sources">Sources</a>
            </li>
          </ul>
        </nav>
      </aside>

      <article className="folio article-body" aria-labelledby="article-title">
        <header>
          <p className="article-kicker">
            {guide.category} · {readingMinutes(guide)} min read
          </p>
          <h1 id="article-title" className="page-title" tabIndex={-1}>
            {guide.title}
          </h1>
          <p className="page-lead">{guide.summary}</p>
        </header>

        {guide.sections.map((s) => (
          <section key={s.id} id={s.id} className="article-section">
            <h2>{s.heading}</h2>
            {s.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
            {s.bullets && (
              <ul>
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
            {s.keyTakeaway && <p className="takeaway">{s.keyTakeaway}</p>}
          </section>
        ))}

        <section id="sources" className="article-section">
          <h2>Sources</h2>
          <ul>
            {guide.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="muted">Last checked {longDate(guide.reviewed)}.</p>
        </section>

        <section className="article-section">
          <h2>Words in this guide</h2>
          <ul className="term-rows">
            {guide.relatedTerms.map((t) => (
              <li key={t}>
                <Link href={termPath(t)} className="term-row">
                  <span className="term-row-word">{getEntryBySlug(t)?.term}</span>
                  <span className="term-row-gloss">{GLOSSES[t]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="article-section">
          <h2>Read next</h2>
          <ul className="guide-links">
            {guide.relatedArticles.map((r) => {
              const next = getArticleBySlug(r)!;
              return (
                <li key={r}>
                  <Link href={guidePath(r)}>{next.title}</Link>
                  <span>{readingMinutes(next)} min</span>
                </li>
              );
            })}
          </ul>
        </section>
      </article>
    </div>
  );
}

export function EncyclopediaView() {
  const [query, setQuery] = useState("");
  const found = useMemo(() => searchGuides(query), [query]);
  return (
    <section aria-labelledby="encyclopedia-heading">
      <header className="page-head">
        <h1 id="encyclopedia-heading" className="page-title" tabIndex={-1}>
          Encyclopedia
        </h1>
        <p className="page-lead">
          {ENCYCLOPEDIA_ARTICLES.length} short guides to how things actually work, each with its sources.
        </p>
      </header>
      <div className="dict-controls">
        <div className="search-field">
          <label htmlFor="ency-search" className="sr-only">
            Search the guides
          </label>
          <input
            id="ency-search"
            data-search
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the guides, e.g. rent, blobs, funding"
          />
          <kbd aria-hidden="true">/</kbd>
        </div>
      </div>
      <div className="folio">
        {found.length === 0 && (
          <div className="empty-state">
            <p>No guide mentions “{query.trim()}”.</p>
            <button type="button" className="btn-secondary" onClick={() => setQuery("")}>
              Clear search
            </button>
          </div>
        )}
        {ENCYCLOPEDIA_CATEGORIES.map((category) => {
          const items = found.filter((g) => g.category === category);
          if (items.length === 0) return null;
          return (
            <section key={category} className="contents-group">
              <h2>{category}</h2>
              <ul>
                {items.map((g) => (
                  <li key={g.slug}>
                    <Link href={guidePath(g.slug)} className="contents-row">
                      <span className="contents-title">{g.title}</span>
                      <span className="contents-min">{readingMinutes(g)} min</span>
                      <span className="contents-sub">{g.subtitle}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
