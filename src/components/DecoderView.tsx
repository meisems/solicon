import { useMemo, useState } from "react";
import { SAMPLE_TWEETS, decodeSlangText } from "../lib/decoder";

interface DecoderViewProps {
  onOpenTerm: (slug: string) => void;
  onRequestSubmitTerm: () => void;
}

export function DecoderView({ onOpenTerm, onRequestSubmitTerm }: DecoderViewProps) {
  const [input, setInput] = useState(SAMPLE_TWEETS[0].text);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const decoded = useMemo(() => decodeSlangText(input), [input]);

  const activeEntry = useMemo(() => {
    if (!selectedSlug) return decoded.uniqueEntries[0] ?? null;
    return (
      decoded.uniqueEntries.find((e) => e.slug === selectedSlug) ??
      decoded.uniqueEntries[0] ??
      null
    );
  }, [selectedSlug, decoded.uniqueEntries]);

  return (
    <section aria-labelledby="decoder-heading">
      <div className="edition-hero" style={{ gridTemplateColumns: "1fr" }}>
        <div>
          <p className="kicker">
            <span>Live Utility · Client-Side Only</span>
            <span aria-hidden="true">·</span>
            <span>Zero text sent to servers</span>
          </p>
          <h1 id="decoder-heading" className="page-title">
            Slang Decoder
          </h1>
          <p className="page-lead">
            Paste any Crypto Twitter post, Telegram message, or launchpad alert below. Every
            recognized Solana term is highlighted in place — click, tap, or focus any phrase to
            inspect its plain-English meaning.
          </p>
        </div>
      </div>

      <div className="decoder-grid">
        <div className="panel">
          <div className="panel-label">
            <label htmlFor="decoder-input">Input text</label>
            <button
              type="button"
              className="btn-ghost btn-compact"
              onClick={() => {
                setInput("");
                setSelectedSlug(null);
              }}
            >
              Clear
            </button>
          </div>
          <textarea
            id="decoder-input"
            className="decoder-textarea"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste a CT tweet or Solana slang sentence here…"
          />

          <div className="sample-row" role="group" aria-label="Try a sample CT tweet">
            {SAMPLE_TWEETS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                className="pill-btn"
                onClick={() => {
                  setInput(sample.text);
                  setSelectedSlug(null);
                }}
              >
                Sample: {sample.label}
              </button>
            ))}
          </div>

          <div className="panel-label" style={{ marginTop: "1.25rem", marginBottom: "0.45rem" }}>
            <span>Annotated transcript</span>
          </div>
          <div className="decoder-transcript" aria-live="polite">
            {decoded.segments.length === 0 ? (
              <span style={{ color: "var(--ink-muted)" }}>
                Enter text above or pick a sample tweet to decode slang instantly.
              </span>
            ) : (
              decoded.segments.map((seg, idx) => {
                if (seg.type === "text" || !seg.entry) {
                  return <span key={idx}>{seg.value}</span>;
                }
                const entry = seg.entry;
                const isSelected = activeEntry?.slug === entry.slug;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`slang-mark ${isSelected ? "is-selected" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSlug(entry.slug)}
                    onFocus={() => setSelectedSlug(entry.slug)}
                  >
                    {seg.value}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="panel">
          <div className="decoder-stats">
            <span>
              Matched mentions: <strong>{decoded.totalMatches}</strong>
            </span>
            <span>
              Unique terms: <strong>{decoded.uniqueEntries.length}</strong>
            </span>
          </div>

          {decoded.uniqueEntries.length === 0 ? (
            <div className="empty-state" style={{ padding: "1.4rem 1rem" }}>
              <p style={{ marginTop: 0 }}>
                No recognized Solana or crypto slang detected in this snippet yet.
              </p>
              <button type="button" className="btn-primary btn-compact" onClick={onRequestSubmitTerm}>
                Submit missing slang
              </button>
            </div>
          ) : (
            <>
              <div className="gloss-list">
                {decoded.uniqueEntries.map((entry) => {
                  const selected = activeEntry?.slug === entry.slug;
                  return (
                    <div
                      key={entry.slug}
                      className={`gloss-item ${selected ? "is-selected" : ""}`}
                    >
                      <div className="gloss-head">
                        <span className="gloss-term">{entry.term}</span>
                        <span className="entry-phonetic" style={{ marginTop: 0 }}>
                          <span className="chain-tag">{entry.chain}</span>
                          <span className="ipa">{entry.phonetic}</span>
                        </span>
                      </div>
                      <p className="gloss-def">{entry.definition}</p>
                      <button
                        type="button"
                        className="link-btn"
                        style={{ minHeight: "30px", marginTop: "0.25rem" }}
                        onClick={() => onOpenTerm(entry.slug)}
                      >
                        Full dictionary entry →
                      </button>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: "1.1rem",
                  paddingTop: "0.9rem",
                  borderTop: "1px solid var(--border)",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.6rem",
                }}
              >
                <span style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>
                  Spot a term we missed?
                </span>
                <button
                  type="button"
                  className="btn-secondary btn-compact"
                  onClick={onRequestSubmitTerm}
                >
                  Submit missing slang
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
