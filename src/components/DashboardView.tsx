import { useMemo, useState, type MouseEvent } from "react";
import { ENCYCLOPEDIA_ARTICLES, readingMinutes } from "../data/encyclopedia";
import { GLOSSES } from "../data/glosses";
import { ALPHABETICAL_ENTRIES, LEXICON_ENTRIES, getEntryBySlug, getWordOfTheDay } from "../data/lexicon";
import { SAMPLE_TWEETS, decodeSlangText } from "../lib/decoder";
import { guidePath, termPath } from "../lib/routes";
import { Link, navigate } from "../lib/router";
import { searchGuides, searchTerms } from "../lib/search";
import { DecodedText } from "./DecodedText";
import { setDecoderText } from "./DecoderView";
import { EntryMeta, EntrySections } from "./EntrySections";
import { VoteButton, useVotes } from "./VoteButton";

const SHELVES = [
  { key: "useful", label: "Most useful" },
  { key: "caution", label: "Know the risks" },
  { key: "solana", label: "Solana" },
  { key: "memecoins", label: "Memecoins" },
] as const;

/** Where the entry panel sits beside the lists instead of far below them. */
const SIDE_BY_SIDE = "(min-width: 1081px)";

export function DashboardView() {
  const { status, counts } = useVotes();
  const today = new Date().toISOString().slice(0, 10);
  const wotd = getWordOfTheDay(today);

  const [query, setQuery] = useState("");
  const [shelf, setShelf] = useState<(typeof SHELVES)[number]["key"]>("useful");
  const [openSlug, setOpenSlug] = useState(wotd.slug);
  const [text, setText] = useState(SAMPLE_TWEETS[1].text);

  const terms = useMemo(() => searchTerms(query), [query]);
  const guides = useMemo(() => searchGuides(query).slice(0, 3), [query]);
  const decoded = useMemo(() => decodeSlangText(text), [text]);
  const searching = query.trim() !== "";

  const votedCount = Object.values(counts).filter((n) => n > 0).length;
  const shelfEntries = useMemo(
    () =>
      ALPHABETICAL_ENTRIES.filter((e) => {
        if (shelf === "caution") return e.signal === "caution";
        if (shelf === "solana") return e.chain === "Solana";
        if (shelf === "memecoins") return e.category === "Memecoins";
        return true;
      })
        .sort((a, b) => (counts[b.slug] ?? 0) - (counts[a.slug] ?? 0))
        .slice(0, 8),
    [shelf, counts],
  );

  const open = getEntryBySlug(openSlug) ?? wotd;
  const pick = (slug: string) => {
    if (window.matchMedia(SIDE_BY_SIDE).matches) setOpenSlug(slug);
    else navigate(termPath(slug));
  };
  /** Rows are real links; on wide screens a plain click opens the side panel instead. */
  const peek = (slug: string) => (e: MouseEvent) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!window.matchMedia(SIDE_BY_SIDE).matches) return;
    e.preventDefault();
    setOpenSlug(slug);
  };

  return (
    <section aria-labelledby="dashboard-heading">
      <h1 id="dashboard-heading" className="dash-title" tabIndex={-1}>
        Crypto slang, in plain English.
      </h1>

      <form
        className="search-field dash-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!searching) return;
          navigate(terms.entries[0] && !terms.fuzzy ? termPath(terms.entries[0].slug) : `/dictionary?q=${encodeURIComponent(query.trim())}`);
        }}
      >
        <label htmlFor="dash-search" className="sr-only">
          Search terms and guides
        </label>
        <input
          id="dash-search"
          data-search
          type="search"
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Look up any of ${LEXICON_ENTRIES.length} terms`}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        <kbd aria-hidden="true">/</kbd>
      </form>

      {searching && (
        <div className="panel dash-results" role="region" aria-label="Search results">
          {terms.fuzzy && <p className="muted">No exact match. Did you mean:</p>}
          {terms.entries.length > 0 && (
            <ul className="term-rows is-results">
              {terms.entries.slice(0, 6).map((e) => (
                <li key={e.slug}>
                  <Link href={termPath(e.slug)} className="term-row">
                    <span className="term-row-word">{e.term}</span>
                    <span className="term-row-gloss">{GLOSSES[e.slug]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {guides.length > 0 && (
            <ul className="guide-links">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link href={guidePath(g.slug)}>{g.title}</Link>
                  <span>guide</span>
                </li>
              ))}
            </ul>
          )}
          {terms.entries.length === 0 && guides.length === 0 && (
            <p className="muted">Nothing matches “{query.trim()}”.</p>
          )}
          {terms.entries.length > 6 && (
            <Link className="text-link" href={`/dictionary?q=${encodeURIComponent(query.trim())}`}>
              All {terms.entries.length} matches →
            </Link>
          )}
        </div>
      )}

      <div className="dash-grid">
        <div className="stack">
          <section className="panel" aria-labelledby="dash-decoder">
            <div className="panel-head">
              <h2 id="dash-decoder" className="panel-title">
                Decode a post
              </h2>
              <Link href="/decoder" className="text-link" onClick={() => setDecoderText(text)}>
                Open decoder →
              </Link>
            </div>
            <label htmlFor="dash-decoder-input" className="sr-only">
              Text to decode
            </label>
            <textarea
              id="dash-decoder-input"
              className="decoder-textarea is-short"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste a post here"
            />
            {text.trim() && <DecodedText result={decoded} mode="gloss" selectedSlug={openSlug} onPick={pick} />}
          </section>

          <section className="panel" aria-labelledby="dash-shelf">
            <div className="panel-head">
              <h2 id="dash-shelf" className="panel-title">
                Browse
              </h2>
              <Link href="/dictionary" className="text-link">
                Full A–Z →
              </Link>
            </div>
            <div className="chip-row" role="group" aria-label="Choose a list">
              {SHELVES.map((s) => (
                <button key={s.key} type="button" className="chip" aria-pressed={shelf === s.key} onClick={() => setShelf(s.key)}>
                  {s.label}
                </button>
              ))}
            </div>
            {shelf === "useful" && votedCount < 8 && status !== "loading" && (
              <p className="muted">
                {status !== "live"
                  ? "Votes are unavailable right now, so this list is alphabetical."
                  : votedCount === 0
                    ? "Nobody has voted yet, so this list is alphabetical."
                    : "Few entries have votes yet. Those come first; the rest are alphabetical."}
              </p>
            )}
            <ul className="term-rows has-votes">
              {shelfEntries.map((e) => (
                <li key={e.slug} className={open.slug === e.slug ? "is-open" : ""}>
                  <Link href={termPath(e.slug)} className="term-row" onClick={peek(e.slug)}>
                    <span className="term-row-word">{e.term}</span>
                    <span className="term-row-gloss">{GLOSSES[e.slug]}</span>
                  </Link>
                  <VoteButton slug={e.slug} term={e.term} />
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="stack">
          <article className="folio" aria-labelledby="dash-entry">
            <div className="folio-head">
              <p>{open.slug === wotd.slug ? "Word of the day" : "Entry"}</p>
              <Link href={termPath(open.slug)}>Open page →</Link>
            </div>
            <div className="term-body" aria-live="polite">
              <h2 id="dash-entry" className="headword">
                {open.term}
              </h2>
              <EntryMeta entry={open} />
              <EntrySections entry={open} brief />
            </div>
          </article>

          <section className="panel" aria-labelledby="dash-guides">
            <div className="panel-head">
              <h2 id="dash-guides" className="panel-title">
                Guides
              </h2>
              <Link href="/encyclopedia" className="text-link">
                All {ENCYCLOPEDIA_ARTICLES.length} →
              </Link>
            </div>
            <ul className="guide-links">
              {ENCYCLOPEDIA_ARTICLES.slice(0, 5).map((g) => (
                <li key={g.slug}>
                  <Link href={guidePath(g.slug)}>{g.title}</Link>
                  <span>{readingMinutes(g)} min</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </section>
  );
}
