import { useEffect, useMemo, useRef, useState } from "react";
import { GLOSSES } from "../data/glosses";
import {
  LEXICON_CATEGORIES,
  LEXICON_CHAINS,
  LEXICON_ENTRIES,
  firstLetter,
  getAlphabetLetters,
  type LexiconEntry,
} from "../data/lexicon";
import type { SubmissionRecord } from "../lib/api";
import { searchTerms } from "../lib/search";
import { termPath } from "../lib/routes";
import { Link, navigate } from "../lib/router";

function Row({ entry }: { entry: LexiconEntry }) {
  return (
    <li>
      <Link href={termPath(entry.slug)} className="term-row">
        <span className="term-row-word">
          {entry.term}
          {entry.signal === "caution" && (
            <>
              <span className="dagger" aria-hidden="true">
                †
              </span>
              <span className="sr-only"> (caution)</span>
            </>
          )}
        </span>
        <span className="term-row-gloss">{GLOSSES[entry.slug]}</span>
      </Link>
    </li>
  );
}

export function DictionaryView({
  search,
  onSubmit,
  communityEntries = [],
}: {
  search: string;
  onSubmit: () => void;
  communityEntries?: SubmissionRecord[];
}) {
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const urlQuery = params.get("q") ?? "";
  const chain = LEXICON_CHAINS.find((c) => c === params.get("chain"));
  const category = LEXICON_CATEGORIES.find((c) => c === params.get("topic"));

  // Typing updates the list at once and the address shortly after:
  // Safari limits how often a page may rewrite its URL.
  const [query, setQuery] = useState(urlQuery);
  const written = useRef(urlQuery);
  useEffect(() => {
    if (urlQuery !== written.current) {
      written.current = urlQuery;
      setQuery(urlQuery);
    }
  }, [urlQuery]);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    written.current = next.get("q") ?? "";
    const qs = next.toString();
    navigate(`/dictionary${qs ? `?${qs}` : ""}`, { replace: true });
  };

  useEffect(() => {
    if (query === written.current) return;
    const t = window.setTimeout(() => update({ q: query }), 250);
    return () => window.clearTimeout(t);
  }, [query]);

  const { entries, fuzzy } = useMemo(
    () => searchTerms(query, (e) => (!chain || e.chain === chain) && (!category || e.category === category)),
    [query, chain, category],
  );
  const searching = query.trim() !== "";
  const groups = useMemo(() => {
    const map = new Map<string, LexiconEntry[]>();
    for (const e of entries) map.set(firstLetter(e), [...(map.get(firstLetter(e)) ?? []), e]);
    return map;
  }, [entries]);
  const filtered = searching || chain || category;

  const reset = () => {
    setQuery("");
    update({ q: "", chain: "", topic: "" });
  };

  return (
    <section aria-labelledby="lexicon-heading">
      <header className="page-head">
        <h1 id="lexicon-heading" className="page-title" tabIndex={-1}>
          Dictionary
        </h1>
        <p className="page-lead">
          {LEXICON_ENTRIES.length} terms from Solana, Bitcoin, Ethereum and beyond, in plain English.
        </p>
      </header>

      <div className="dict-controls">
        <div className="search-field">
          <label htmlFor="lexicon-search" className="sr-only">
            Search the dictionary
          </label>
          <input
            id="lexicon-search"
            data-search
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && searching && entries[0]) navigate(termPath(entries[0].slug));
            }}
            placeholder="Search a word, nickname or meaning"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <kbd aria-hidden="true">/</kbd>
        </div>
        <label className="select-field">
          <span>Chain</span>
          <select value={chain ?? ""} onChange={(e) => update({ q: query, chain: e.target.value })}>
            <option value="">Any</option>
            {LEXICON_CHAINS.map((c) => (
              <option key={c} value={c}>
                {c === "Multi-Chain" ? "Used on all chains" : c}
              </option>
            ))}
          </select>
        </label>
        <label className="select-field">
          <span>Topic</span>
          <select value={category ?? ""} onChange={(e) => update({ q: query, topic: e.target.value })}>
            <option value="">Any</option>
            {LEXICON_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="folio">
        <div className="folio-head">
          <p role="status">
            {fuzzy
              ? `No exact match for “${query.trim()}”. Did you mean:`
              : filtered
                ? `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`
                : `${entries[0].term} – ${entries[entries.length - 1].term}`}
          </p>
          <p>
            <span className="dagger" aria-hidden="true">
              †
            </span>{" "}
            involves risk
          </p>
        </div>

        {entries.length === 0 ? (
          <div className="empty-state">
            <p>Nothing here yet{searching ? ` for “${query.trim()}”` : ""}.</p>
            <div className="button-row">
              <button type="button" className="btn-secondary" onClick={reset}>
                Clear search
              </button>
              <button type="button" className="btn-primary" onClick={onSubmit}>
                Suggest a term
              </button>
            </div>
          </div>
        ) : searching ? (
          <ul className="term-rows is-results">
            {entries.map((e) => (
              <Row key={e.slug} entry={e} />
            ))}
          </ul>
        ) : (
          <>
            <nav className="az-rail" aria-label="Jump to letter">
              {getAlphabetLetters().map((l) =>
                groups.has(l) ? (
                  <a key={l} href={`#letter-${l}`}>
                    {l}
                  </a>
                ) : (
                  <span key={l} aria-hidden="true">
                    {l}
                  </span>
                ),
              )}
            </nav>
            {Array.from(groups, ([letter, items]) => (
              <section key={letter} id={`letter-${letter}`} className="letter-group" aria-label={letter}>
                <h2>{letter}</h2>
                <ul className="term-rows">
                  {items.map((e) => (
                    <Row key={e.slug} entry={e} />
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </div>

      {communityEntries.length > 0 && !filtered && (
        <section className="folio" style={{ marginTop: "1.25rem" }} aria-labelledby="community-heading">
          <div className="folio-head">
            <p id="community-heading">Approved by $SOLICON holders</p>
            <p>{communityEntries.length} auto-listed</p>
          </div>
          <ul className="term-rows">
            {communityEntries.map((entry) => (
              <li key={entry.id}>
                <div className="term-row">
                  <span className="term-row-word">{entry.term}</span>
                  <span className="term-row-gloss">{entry.definition}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
