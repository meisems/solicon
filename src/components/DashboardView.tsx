import { useMemo, useRef, useState } from "react";
import {
  LEXICON_CHAINS,
  LEXICON_ENTRIES,
  getEntryBySlug,
  getWordOfTheDay,
  type LexiconEntry,
} from "../data/lexicon";
import {
  ENCYCLOPEDIA_ARTICLES,
  getArticlesReferencingTerm,
} from "../data/encyclopedia";
import { SAMPLE_TWEETS, decodeSlangText } from "../lib/decoder";
import type { AppConfig } from "../lib/api";

interface DashboardViewProps {
  config: AppConfig;
  votes: Record<string, number>;
  votedSlugs: Set<string>;
  storageMode: "d1" | "seed-only" | "loading";
  onUpvote: (slug: string) => void;
  onOpenDictionary: (termSlug?: string) => void;
  onOpenEncyclopedia: (articleSlug?: string) => void;
  onOpenDecoder: () => void;
  onOpenSubmit: () => void;
}

type LedgerTab = "top" | "core" | "caution" | "memecoins";

const LEDGER_TABS: { key: LedgerTab; label: string }[] = [
  { key: "top", label: "Top Voted" },
  { key: "core", label: "Solana Core" },
  { key: "caution", label: "Caution" },
  { key: "memecoins", label: "Memecoins" },
];

export function DashboardView({
  config,
  votes,
  votedSlugs,
  storageMode,
  onUpvote,
  onOpenDictionary,
  onOpenEncyclopedia,
  onOpenDecoder,
  onOpenSubmit,
}: DashboardViewProps) {
  const utcDate = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const wotd = useMemo(() => getWordOfTheDay(utcDate), [utcDate]);

  const [query, setQuery] = useState("");
  const [ledgerTab, setLedgerTab] = useState<LedgerTab>("top");
  const [inspectedSlug, setInspectedSlug] = useState<string>(wotd.slug);
  const [miniInput, setMiniInput] = useState(SAMPLE_TWEETS[0].text);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const totalVotes = useMemo(
    () => Object.values(votes).reduce((acc, n) => acc + (Number(n) || 0), 0),
    [votes],
  );

  const searchHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const terms = LEXICON_ENTRIES.filter(
      (e) =>
        e.term.toLowerCase().includes(q) ||
        e.aliases.some((a) => a.toLowerCase().includes(q)) ||
        e.definition.toLowerCase().includes(q),
    ).slice(0, 6);
    const guides = ENCYCLOPEDIA_ARTICLES.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q),
    ).slice(0, 3);
    return { terms, guides };
  }, [query]);

  const ledgerEntries = useMemo(() => {
    let list: LexiconEntry[] = [...LEXICON_ENTRIES];
    if (ledgerTab === "core") {
      list = list.filter((e) => e.signal === "solana-core");
    } else if (ledgerTab === "caution") {
      list = list.filter((e) => e.signal === "caution");
    } else if (ledgerTab === "memecoins") {
      list = list.filter((e) => e.category === "Memecoins");
    }
    list.sort((a, b) => {
      const diff = (votes[b.slug] ?? 0) - (votes[a.slug] ?? 0);
      return diff !== 0 ? diff : a.term.localeCompare(b.term);
    });
    return list.slice(0, 9);
  }, [ledgerTab, votes]);

  const inspected: LexiconEntry = getEntryBySlug(inspectedSlug) ?? wotd;
  const inspectedGuides = getArticlesReferencingTerm(inspected.slug);
  const miniDecoded = useMemo(() => decodeSlangText(miniInput), [miniInput]);
  const featuredGuides = ENCYCLOPEDIA_ARTICLES.slice(0, 3);

  return (
    <section aria-labelledby="dashboard-heading" className="dashboard">
      {/* Compact Command Header */}
      <header className="dash-header">
        <div className="dash-header-copy">
          <p className="kicker">
            <span>Solicon Workbench</span>
            <span aria-hidden="true">·</span>
            <span>{utcDate} UTC</span>
          </p>
          <h1 id="dashboard-heading" className="dash-title">
            Decode crypto slang across every chain.
          </h1>
        </div>

        <button
          type="button"
          className="wotd-stamp"
          onClick={() => setInspectedSlug(wotd.slug)}
          title="Inspect Word of the Day"
        >
          <span className="wotd-stamp-label">Word of the Day</span>
          <span className="wotd-stamp-word">{wotd.term}</span>
          <span className="wotd-stamp-ipa">{wotd.phonetic}</span>
        </button>
      </header>

      {/* Global Search Bar */}
      <div className="dash-search-wrap">
        <label htmlFor="dash-global-search" className="sr-only">
          Search dictionary terms and encyclopedia guides
        </label>
        <input
          ref={searchRef}
          id="dash-global-search"
          type="search"
          className="dash-search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search all ${LEXICON_ENTRIES.length} terms & ${ENCYCLOPEDIA_ARTICLES.length} encyclopedia guides (e.g. jito, bonding curve, ATA, honeypot)…`}
        />
        <button type="button" className="btn-primary" onClick={onOpenSubmit}>
          + Submit
        </button>
      </div>

      {searchHits && (
        <div className="dash-search-results" role="region" aria-label="Search results">
          <div className="dash-search-col">
            <p className="panel-label" style={{ marginBottom: "0.45rem" }}>
              <span>Dictionary Matches ({searchHits.terms.length})</span>
            </p>
            {searchHits.terms.length === 0 ? (
              <p className="detail-text" style={{ fontSize: "0.86rem" }}>
                No terms matched.
              </p>
            ) : (
              <div className="dash-hit-list">
                {searchHits.terms.map((t) => (
                  <button
                    key={t.slug}
                    type="button"
                    className="dash-hit-btn"
                    onClick={() => {
                      setInspectedSlug(t.slug);
                      setQuery("");
                    }}
                  >
                    <strong>{t.term}</strong>
                    <span>{t.category}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="dash-search-col">
            <p className="panel-label" style={{ marginBottom: "0.45rem" }}>
              <span>Encyclopedia Guides ({searchHits.guides.length})</span>
            </p>
            {searchHits.guides.length === 0 ? (
              <p className="detail-text" style={{ fontSize: "0.86rem" }}>
                No guides matched.
              </p>
            ) : (
              <div className="dash-hit-list">
                {searchHits.guides.map((g) => (
                  <button
                    key={g.slug}
                    type="button"
                    className="dash-hit-btn"
                    onClick={() => onOpenEncyclopedia(g.slug)}
                  >
                    <strong>{g.title}</strong>
                    <span>{g.readingMinutes} min →</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Truthful Telemetry Strip */}
      <div className="telemetry-strip" aria-label="Workspace index summary">
        <button
          type="button"
          className="telemetry-cell"
          onClick={() => onOpenDictionary()}
        >
          <span className="telemetry-label">Dictionary</span>
          <span className="telemetry-value">{LEXICON_ENTRIES.length}</span>
          <span className="telemetry-sub">{LEXICON_CHAINS.length} ecosystems →</span>
        </button>
        <button
          type="button"
          className="telemetry-cell"
          onClick={() => onOpenEncyclopedia()}
        >
          <span className="telemetry-label">Encyclopedia</span>
          <span className="telemetry-value">{ENCYCLOPEDIA_ARTICLES.length}</span>
          <span className="telemetry-sub">in-depth guides →</span>
        </button>
        <div className="telemetry-cell is-static">
          <span className="telemetry-label">Live D1 Votes</span>
          <span className="telemetry-value">
            {storageMode === "loading" ? "…" : totalVotes}
          </span>
          <span className="telemetry-sub">
            {storageMode === "d1" ? "synced from D1" : "seed catalog"}
          </span>
        </div>
        <div className="telemetry-cell is-static">
          <span className="telemetry-label">{config.tokenSymbol} Status</span>
          <span className="telemetry-value is-text">
            {config.tokenLaunched ? "Live" : "Pre-Launch"}
          </span>
          <span className="telemetry-sub">
            {config.tokenLaunched ? "mint configured" : "TBD — not live yet"}
          </span>
        </div>
      </div>

      {/* 2-Column Interactive Workbench */}
      <div className="workbench-grid">
        {/* Left Column: Quick Lexicon Ledger + Inline Mini Decoder */}
        <div className="workbench-col">
          <section className="panel" aria-labelledby="ledger-heading">
            <div className="panel-head-row">
              <h2 id="ledger-heading" className="panel-heading">
                Lexicon Ledger
              </h2>
              <button
                type="button"
                className="link-btn"
                onClick={() => onOpenDictionary()}
              >
                Full A–Z →
              </button>
            </div>

            <div className="ledger-tabs" role="tablist" aria-label="Ledger filter">
              {LEDGER_TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={ledgerTab === t.key}
                  className={`ledger-tab ${ledgerTab === t.key ? "is-active" : ""}`}
                  onClick={() => setLedgerTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="ledger-list">
              {ledgerEntries.map((entry) => {
                const isSelected = inspected.slug === entry.slug;
                const count = votes[entry.slug] ?? 0;
                const voted = votedSlugs.has(entry.slug);
                return (
                  <div
                    key={entry.slug}
                    className={`ledger-row ${isSelected ? "is-selected" : ""}`}
                  >
                    <button
                      type="button"
                      className="ledger-row-main"
                      aria-pressed={isSelected}
                      onClick={() => setInspectedSlug(entry.slug)}
                    >
                      <span className="ledger-term">{entry.term}</span>
                      <span className="ledger-meta">{entry.chain}</span>
                    </button>
                    <button
                      type="button"
                      className={`vote-btn vote-compact ${voted ? "is-voted" : ""}`}
                      aria-label={`Upvote ${entry.term}, ${count} votes`}
                      onClick={() => onUpvote(entry.slug)}
                    >
                      <span aria-hidden="true">▲</span>
                      <span>{count}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel" aria-labelledby="mini-decoder-heading">
            <div className="panel-head-row">
              <h2 id="mini-decoder-heading" className="panel-heading">
                Quick Slang Decoder
              </h2>
              <button type="button" className="link-btn" onClick={onOpenDecoder}>
                Full Decoder →
              </button>
            </div>
            <label htmlFor="dash-mini-decoder" className="sr-only">
              Paste crypto slang text to decode
            </label>
            <textarea
              id="dash-mini-decoder"
              className="mini-decoder-input"
              value={miniInput}
              onChange={(e) => setMiniInput(e.target.value)}
              rows={3}
              placeholder="Paste a CT post or alert…"
            />
            <div className="sample-row" style={{ marginTop: "0.55rem" }}>
              <button
                type="button"
                className="pill-btn pill-compact"
                onClick={() => setMiniInput(SAMPLE_TWEETS[0].text)}
              >
                Launch sample
              </button>
              <button
                type="button"
                className="pill-btn pill-compact"
                onClick={() => setMiniInput(SAMPLE_TWEETS[1].text)}
              >
                Security sample
              </button>
            </div>
            <div className="mini-decoded-chips" aria-live="polite">
              <span className="mini-decoded-count">
                {miniDecoded.uniqueEntries.length} terms detected:
              </span>
              {miniDecoded.uniqueEntries.slice(0, 8).map((entry) => (
                <button
                  key={entry.slug}
                  type="button"
                  className="related-chip"
                  onClick={() => setInspectedSlug(entry.slug)}
                >
                  {entry.term}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Live Term Inspector + Featured Encyclopedia Dossier */}
        <div className="workbench-col">
          <aside className="panel inspector-pane" aria-labelledby="inspector-term">
            <div className="panel-head-row">
              <span className="kicker" style={{ margin: 0 }}>
                Live Term Inspector
              </span>
              <span className={`signal-tag signal-${inspected.signal}`}>
                {inspected.signal === "solana-core"
                  ? "Solana Core"
                  : inspected.signal === "caution"
                    ? "Caution"
                    : "Slang"}
              </span>
            </div>

            <h2 id="inspector-term" className="inspector-headword">
              {inspected.term}
            </h2>
            <p className="entry-phonetic" style={{ marginBottom: "0.95rem" }}>
              <span className="ipa">{inspected.phonetic}</span>
              <span className="entry-pos">{inspected.partOfSpeech}</span>
              <span className="chain-tag">{inspected.chain}</span>
              <span>· {inspected.category}</span>
            </p>

            <div className="detail-section">
              <span className="detail-label">Definition</span>
              <p className="detail-text">{inspected.definition}</p>
            </div>

            <div className="detail-section">
              <span className="detail-label">{inspected.chain} Context</span>
              <p className="detail-text">{inspected.chainContext}</p>
            </div>

            <div className="detail-section">
              <span className="detail-label">In a Sentence</span>
              <blockquote className="entry-quote" style={{ marginBottom: 0 }}>
                “{inspected.example}”
              </blockquote>
            </div>

            {inspected.related.length > 0 && (
              <div className="detail-section">
                <span className="detail-label">Related</span>
                <div className="entry-related" style={{ marginBottom: 0 }}>
                  {inspected.related.map((slug) => {
                    const rel = getEntryBySlug(slug);
                    if (!rel) return null;
                    return (
                      <button
                        key={slug}
                        type="button"
                        className="related-chip"
                        onClick={() => setInspectedSlug(slug)}
                      >
                        {rel.term}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {inspectedGuides.length > 0 && (
              <div className="detail-section">
                <span className="detail-label">In the Encyclopedia</span>
                <div className="dash-guide-links">
                  {inspectedGuides.slice(0, 2).map((g) => (
                    <button
                      key={g.slug}
                      type="button"
                      className="btn-secondary btn-compact"
                      onClick={() => onOpenEncyclopedia(g.slug)}
                    >
                      {g.title} →
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="entry-footer">
              <button
                type="button"
                className={`vote-btn ${votedSlugs.has(inspected.slug) ? "is-voted" : ""}`}
                onClick={() => onUpvote(inspected.slug)}
              >
                <span aria-hidden="true">▲</span>
                <span>{votes[inspected.slug] ?? 0} votes</span>
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={() => onOpenDictionary(inspected.slug)}
              >
                Open in Dictionary →
              </button>
            </div>
          </aside>

          <section className="panel" aria-labelledby="dossier-heading">
            <div className="panel-head-row">
              <h2 id="dossier-heading" className="panel-heading">
                Encyclopedia Dossier
              </h2>
              <button
                type="button"
                className="link-btn"
                onClick={() => onOpenEncyclopedia()}
              >
                All {ENCYCLOPEDIA_ARTICLES.length} Guides →
              </button>
            </div>
            <div className="dossier-list">
              {featuredGuides.map((g) => (
                <button
                  key={g.slug}
                  type="button"
                  className="dossier-item"
                  onClick={() => onOpenEncyclopedia(g.slug)}
                >
                  <span className="dossier-meta">
                    {g.category} · {g.readingMinutes} min
                  </span>
                  <strong className="dossier-title">{g.title}</strong>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
