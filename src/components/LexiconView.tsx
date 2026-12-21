import { useEffect, useMemo, useRef, useState } from "react";
import {
  LEXICON_CATEGORIES,
  LEXICON_CHAINS,
  LEXICON_ENTRIES,
  getAlphabetLetters,
  getEntryBySlug,
  getWordOfTheDay,
  type ChainScope,
  type LexiconCategory,
  type LexiconEntry,
} from "../data/lexicon";
import { getArticlesReferencingTerm } from "../data/encyclopedia";
import { postSubmission } from "../lib/api";

interface LexiconViewProps {
  votes: Record<string, number>;
  votedSlugs: Set<string>;
  storageMode: "d1" | "seed-only" | "loading";
  pendingCount: number;
  selectedSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
  onUpvote: (slug: string) => void;
  onOpenArticle: (articleSlug: string) => void;
  walletAddress: string | null;
  initialSubmitOpen?: boolean;
  onSubmitModalClosed?: () => void;
}

const SIGNAL_LABELS: Record<LexiconEntry["signal"], string> = {
  "solana-core": "Solana Core",
  caution: "Caution",
  neutral: "Slang",
};

export function LexiconView({
  votes,
  votedSlugs,
  storageMode,
  pendingCount,
  selectedSlug,
  onSelectSlug,
  onUpvote,
  onOpenArticle,
  walletAddress,
  initialSubmitOpen = false,
  onSubmitModalClosed,
}: LexiconViewProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<LexiconCategory | "All">("All");
  const [chain, setChain] = useState<ChainScope | "All Chains">("All Chains");
  const [letter, setLetter] = useState<string | null>(null);
  const [submitOpen, setSubmitOpen] = useState(initialSubmitOpen);
  const searchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialSubmitOpen) setSubmitOpen(true);
  }, [initialSubmitOpen]);

  const utcDate = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const wotd = useMemo(() => getWordOfTheDay(utcDate), [utcDate]);
  const alphabet = useMemo(() => getAlphabetLetters(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "/" && !inField && !selectedSlug && !submitOpen) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "Escape") {
        if (submitOpen) {
          setSubmitOpen(false);
          onSubmitModalClosed?.();
        } else if (selectedSlug) {
          onSelectSlug(null);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedSlug, submitOpen, onSelectSlug, onSubmitModalClosed]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEXICON_ENTRIES.filter((entry) => {
      if (category !== "All" && entry.category !== category) return false;
      if (chain !== "All Chains" && entry.chain !== chain) return false;
      if (letter && entry.term[0].toUpperCase() !== letter) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.aliases.some((a) => a.toLowerCase().includes(q)) ||
        entry.definition.toLowerCase().includes(q) ||
        entry.chainContext.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.chain.toLowerCase().includes(q)
      );
    }).sort((a, b) => a.term.localeCompare(b.term));
  }, [query, category, chain, letter]);

  const activeEntry = selectedSlug ? getEntryBySlug(selectedSlug) : undefined;
  const referencingArticles = activeEntry
    ? getArticlesReferencingTerm(activeEntry.slug)
    : [];

  return (
    <section aria-labelledby="lexicon-heading">
      <div className="edition-hero">
        <div>
          <p className="kicker">
            <span>Volume I · Multi-Chain Dictionary</span>
            <span aria-hidden="true">·</span>
            <span>{LEXICON_ENTRIES.length} curated entries</span>
            <span aria-hidden="true">·</span>
            <span>{LEXICON_CHAINS.length} ecosystems</span>
          </p>
          <h1 id="lexicon-heading" className="page-title">
            The living lexicon of every chain’s crypto slang.
          </h1>
          <p className="page-lead">
            Plain-English definitions across Solana, Bitcoin, Ethereum &amp; L2s, BNB Chain,
            Hyperliquid, Sui, Cosmos, and TON — cross-linked to our Encyclopedia and live Slang
            Decoder.
          </p>
        </div>

        <aside className="wotd-card" aria-label="Word of the day">
          <div className="wotd-meta">
            <span className="wotd-label">Word of the Day</span>
            <span className="wotd-date">{utcDate} UTC</span>
          </div>
          <div className="wotd-term-row">
            <h2 className="wotd-term">{wotd.term}</h2>
            <span className="wotd-phonetic">{wotd.phonetic}</span>
          </div>
          <p className="wotd-def">{wotd.definition}</p>
          <button
            type="button"
            className="link-btn"
            onClick={() => onSelectSlug(wotd.slug)}
          >
            Inspect full entry &amp; context →
          </button>
        </aside>
      </div>

      <div className="lexicon-controls">
        <div className="search-row">
          <div className="search-input-wrap">
            <label htmlFor="lexicon-search" className="sr-only">
              Search Solana and crypto slang
            </label>
            <input
              ref={searchRef}
              id="lexicon-search"
              type="search"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search terms, aliases, or definitions (e.g. jito, jeet, ATA, rug)…"
            />
            <span className="search-kbd" aria-hidden="true">
              /
            </span>
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setSubmitOpen(true)}
          >
            + Submit Term
          </button>
        </div>

        <div className="filter-pills" role="group" aria-label="Filter by chain ecosystem">
          {(["All Chains", ...LEXICON_CHAINS] as const).map((c) => (
            <button
              key={c}
              type="button"
              className={`pill-btn pill-compact ${chain === c ? "is-active" : ""}`}
              aria-pressed={chain === c}
              onClick={() => setChain(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="filter-pills" role="group" aria-label="Filter by category">
          {(["All", ...LEXICON_CATEGORIES] as const).map((cat) => (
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

        <div className="az-rail" role="group" aria-label="Filter by starting letter">
          {alphabet.map((ltr) => (
            <button
              key={ltr}
              type="button"
              className={`az-btn ${letter === ltr ? "is-active" : ""}`}
              aria-pressed={letter === ltr}
              onClick={() => setLetter((prev) => (prev === ltr ? null : ltr))}
            >
              {ltr}
            </button>
          ))}
        </div>

        <div className="results-summary">
          <span>
            Showing {filtered.length} of {LEXICON_ENTRIES.length} entries
            {chain !== "All Chains" ? ` · ${chain}` : ""}
            {letter ? ` · Letter ${letter}` : ""}
            {category !== "All" ? ` · ${category}` : ""}
          </span>
          <span>
            {storageMode === "d1"
              ? `Live D1 votes · ${pendingCount} pending review`
              : storageMode === "loading"
                ? "Syncing community votes…"
                : "Seed catalog mode (no D1 attached)"}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>No dictionary entries matched your current filters.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setChain("All Chains");
              setLetter(null);
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="lexicon-grid">
          {filtered.map((entry) => {
            const count = votes[entry.slug] ?? 0;
            const voted = votedSlugs.has(entry.slug);
            return (
              <article key={entry.slug} className="entry-card">
                <div className="entry-top">
                  <div>
                    <button
                      type="button"
                      className="entry-headword-btn"
                      onClick={() => onSelectSlug(entry.slug)}
                    >
                      <h2 className="entry-headword">{entry.term}</h2>
                    </button>
                    <div className="entry-phonetic">
                      <span className="ipa">{entry.phonetic}</span>
                      <span className="entry-pos">{entry.partOfSpeech}</span>
                      <span className="chain-tag">{entry.chain}</span>
                    </div>
                  </div>
                  <span className={`signal-tag signal-${entry.signal}`}>
                    {SIGNAL_LABELS[entry.signal]}
                  </span>
                </div>

                <p className="entry-def">{entry.definition}</p>
                <blockquote className="entry-quote">“{entry.example}”</blockquote>

                {entry.related.length > 0 && (
                  <div className="entry-related" aria-label="Related terms">
                    {entry.related.slice(0, 4).map((relSlug) => {
                      const rel = getEntryBySlug(relSlug);
                      if (!rel) return null;
                      return (
                        <button
                          key={relSlug}
                          type="button"
                          className="related-chip"
                          onClick={() => onSelectSlug(relSlug)}
                        >
                          {rel.term}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="entry-footer">
                  <button
                    type="button"
                    className={`vote-btn ${voted ? "is-voted" : ""}`}
                    aria-pressed={voted}
                    aria-label={`Upvote ${entry.term}, ${count} votes`}
                    onClick={() => onUpvote(entry.slug)}
                  >
                    <span aria-hidden="true">▲</span>
                    <span>{count}</span>
                  </button>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => onSelectSlug(entry.slug)}
                  >
                    Read entry →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Entry Detail Modal */}
      {activeEntry && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="entry-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onSelectSlug(null);
          }}
        >
          <div className="modal-panel">
            <div className="modal-head">
              <div>
                <p className="kicker" style={{ marginBottom: "0.3rem" }}>
                  {activeEntry.chain} · {activeEntry.category} · {activeEntry.partOfSpeech}
                </p>
                <h2 id="entry-modal-title" className="entry-headword" style={{ fontSize: "2rem" }}>
                  {activeEntry.term}
                </h2>
                <p className="entry-phonetic" style={{ marginTop: "0.25rem" }}>
                  <span className="ipa">{activeEntry.phonetic}</span>
                  {activeEntry.aliases.length > 0 && (
                    <span>Also: {activeEntry.aliases.join(", ")}</span>
                  )}
                </p>
              </div>
              <button
                type="button"
                className="modal-close"
                aria-label="Close entry dialog"
                onClick={() => onSelectSlug(null)}
              >
                ×
              </button>
            </div>

            <div className="detail-section">
              <span className="detail-label">Definition</span>
              <p className="detail-text">{activeEntry.definition}</p>
            </div>

            <div className="detail-section">
              <span className="detail-label">{activeEntry.chain} Context</span>
              <p className="detail-text">{activeEntry.chainContext}</p>
            </div>

            <div className="detail-section">
              <span className="detail-label">Usage Example</span>
              <blockquote className="entry-quote" style={{ marginBottom: 0 }}>
                “{activeEntry.example}”
              </blockquote>
            </div>

            <div className="detail-section">
              <span className="detail-label">Etymology</span>
              <p className="detail-text">{activeEntry.etymology}</p>
            </div>

            {activeEntry.related.length > 0 && (
              <div className="detail-section">
                <span className="detail-label">Related Terms</span>
                <div className="entry-related" style={{ marginBottom: 0 }}>
                  {activeEntry.related.map((relSlug) => {
                    const rel = getEntryBySlug(relSlug);
                    if (!rel) return null;
                    return (
                      <button
                        key={relSlug}
                        type="button"
                        className="related-chip"
                        onClick={() => onSelectSlug(relSlug)}
                      >
                        {rel.term}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {referencingArticles.length > 0 && (
              <div className="detail-section">
                <span className="detail-label">Featured in Encyclopedia</span>
                <div className="entry-related" style={{ marginBottom: 0 }}>
                  {referencingArticles.map((art) => (
                    <button
                      key={art.slug}
                      type="button"
                      className="btn-secondary btn-compact"
                      onClick={() => {
                        onSelectSlug(null);
                        onOpenArticle(art.slug);
                      }}
                    >
                      {art.title} →
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="entry-footer">
              <button
                type="button"
                className={`vote-btn ${votedSlugs.has(activeEntry.slug) ? "is-voted" : ""}`}
                onClick={() => onUpvote(activeEntry.slug)}
              >
                <span aria-hidden="true">▲</span>
                <span>{votes[activeEntry.slug] ?? 0} votes</span>
              </button>
              <button
                type="button"
                className="btn-secondary btn-compact"
                onClick={() => onSelectSlug(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Community Submission Modal */}
      {submitOpen && (
        <SubmissionModal
          walletAddress={walletAddress}
          onClose={() => {
            setSubmitOpen(false);
            onSubmitModalClosed?.();
          }}
        />
      )}
    </section>
  );
}

interface SubmissionModalProps {
  walletAddress: string | null;
  onClose: () => void;
}

function SubmissionModal({ walletAddress, onClose }: SubmissionModalProps) {
  const [entryType, setEntryType] = useState<"term" | "encyclopedia">("term");
  const [term, setTerm] = useState("");
  const [phonetic, setPhonetic] = useState("");
  const [partOfSpeech, setPartOfSpeech] = useState("noun");
  const [category, setCategory] = useState<LexiconCategory>("Memecoins");
  const [definition, setDefinition] = useState("");
  const [example, setExample] = useState("");
  const [aliases, setAliases] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessId(null);

    try {
      const res = await postSubmission({
        entryType,
        term: term.trim(),
        phonetic: phonetic.trim() || undefined,
        partOfSpeech,
        category,
        definition: definition.trim(),
        example: example.trim(),
        aliases: aliases.trim() || undefined,
        submittedBy: walletAddress || undefined,
      });
      setSuccessId(res.id);
      setTerm("");
      setPhonetic("");
      setDefinition("");
      setExample("");
      setAliases("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit entry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-head">
          <div>
            <p className="kicker" style={{ marginBottom: "0.3rem" }}>
              Community Queue
            </p>
            <h2 id="submit-modal-title" className="entry-headword" style={{ fontSize: "1.75rem" }}>
              Suggest a term or encyclopedia topic
            </h2>
          </div>
          <button
            type="button"
            className="modal-close"
            aria-label="Close submission dialog"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {successId ? (
          <div className="form-grid">
            <div className="form-notice is-ok" role="status">
              Received and queued for editorial review (status: <strong>pending</strong>). Reference
              ID: <code>{successId.slice(0, 8)}</code>
            </div>
            <button type="button" className="btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-row-2">
              <div>
                <label htmlFor="sub-type" className="field-label">
                  Entry type
                </label>
                <select
                  id="sub-type"
                  className="field-select"
                  value={entryType}
                  onChange={(e) =>
                    setEntryType(e.target.value === "encyclopedia" ? "encyclopedia" : "term")
                  }
                >
                  <option value="term">Dictionary term / slang</option>
                  <option value="encyclopedia">Encyclopedia topic suggestion</option>
                </select>
              </div>
              <div>
                <label htmlFor="sub-cat" className="field-label">
                  Category
                </label>
                <select
                  id="sub-cat"
                  className="field-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as LexiconCategory)}
                >
                  {LEXICON_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div>
                <label htmlFor="sub-term" className="field-label">
                  {entryType === "term" ? "Term or phrase *" : "Topic title *"}
                </label>
                <input
                  id="sub-term"
                  type="text"
                  className="field-input"
                  required
                  minLength={2}
                  maxLength={60}
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder={entryType === "term" ? "e.g. side-wallet" : "e.g. State Compression"}
                />
              </div>
              <div>
                <label htmlFor="sub-pos" className="field-label">
                  Part of speech
                </label>
                <select
                  id="sub-pos"
                  className="field-select"
                  value={partOfSpeech}
                  onChange={(e) => setPartOfSpeech(e.target.value)}
                >
                  <option value="noun">noun</option>
                  <option value="verb">verb</option>
                  <option value="adjective">adjective</option>
                  <option value="phrase">phrase</option>
                  <option value="acronym">acronym</option>
                  <option value="interjection">interjection</option>
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div>
                <label htmlFor="sub-phonetic" className="field-label">
                  Phonetic spelling (optional)
                </label>
                <input
                  id="sub-phonetic"
                  type="text"
                  className="field-input"
                  maxLength={40}
                  value={phonetic}
                  onChange={(e) => setPhonetic(e.target.value)}
                  placeholder="e.g. /saɪd ˈwɒl.ɪt/"
                />
              </div>
              <div>
                <label htmlFor="sub-aliases" className="field-label">
                  Aliases (optional)
                </label>
                <input
                  id="sub-aliases"
                  type="text"
                  className="field-input"
                  maxLength={120}
                  value={aliases}
                  onChange={(e) => setAliases(e.target.value)}
                  placeholder="comma-separated"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sub-def" className="field-label">
                {entryType === "term" ? "Definition *" : "Topic summary / scope *"}
              </label>
              <textarea
                id="sub-def"
                className="field-textarea"
                required
                minLength={12}
                maxLength={400}
                value={definition}
                onChange={(e) => setDefinition(e.target.value)}
                placeholder="Write a clear, neutral plain-English explanation (12–400 characters)."
              />
            </div>

            <div>
              <label htmlFor="sub-example" className="field-label">
                {entryType === "term" ? "Usage example *" : "Key questions to cover *"}
              </label>
              <textarea
                id="sub-example"
                className="field-textarea"
                required
                minLength={6}
                maxLength={280}
                value={example}
                onChange={(e) => setExample(e.target.value)}
                placeholder="How is it actually used on Solana CT or inside docs?"
              />
            </div>

            {walletAddress && (
              <p className="detail-text" style={{ fontSize: "0.8rem" }}>
                Attributing suggestion to connected wallet:{" "}
                <code>{walletAddress.slice(0, 6)}…{walletAddress.slice(-4)}</code>
              </p>
            )}

            {error && (
              <div className="form-notice is-error" role="alert">
                {error}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem" }}>
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit for review"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
