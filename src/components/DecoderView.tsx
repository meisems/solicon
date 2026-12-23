import { useMemo, useState } from "react";
import { GLOSSES } from "../data/glosses";
import { SAMPLE_TWEETS, decodeSlangText, toGlossedText } from "../lib/decoder";
import { termPath } from "../lib/routes";
import { Link } from "../lib/router";
import { CopyButton } from "./CopyButton";
import { DecodedText, TOKEN_LABELS, type ReadingMode } from "./DecodedText";

// Kept in memory only, so opening an entry and coming back does not lose the text.
let savedText = SAMPLE_TWEETS[0].text;
export const setDecoderText = (text: string) => {
  savedText = text;
};

export function DecoderView({ onSubmit }: { onSubmit: () => void }) {
  const [input, setInputState] = useState(savedText);
  const [mode, setMode] = useState<ReadingMode>("gloss");
  const [picked, setPicked] = useState<string | null>(null);

  const setInput = (text: string) => {
    savedText = text;
    setInputState(text);
    setPicked(null);
  };

  const result = useMemo(() => decodeSlangText(input), [input]);
  const { uniqueEntries, ambiguousSlugs, tokens } = result;
  const active = uniqueEntries.find((e) => e.slug === picked) ?? uniqueEntries[0];
  const cautions = uniqueEntries.filter((e) => e.signal === "caution");
  const addresses = tokens.filter((t) => t.kind.endsWith("address"));
  const links = tokens.filter((t) => t.kind === "link");
  const tickers = tokens.filter((t) => t.kind === "ticker");
  const hasChecks = cautions.length + tokens.length > 0;

  return (
    <section aria-labelledby="decoder-heading">
      <header className="page-head">
        <h1 id="decoder-heading" className="page-title" tabIndex={-1}>
          Slang decoder
        </h1>
        <p className="page-lead">
          Paste a post, chat message or launch alert and read it in plain English. It runs in your
          browser; the text is never sent anywhere.
        </p>
      </header>

      <div className="decoder-grid">
        <div className="stack">
          <div className="panel">
            <div className="panel-head">
              <label htmlFor="decoder-input" className="panel-title">
                Your text
              </label>
              <button type="button" className="btn-ghost btn-compact" disabled={!input} onClick={() => setInput("")}>
                Clear
              </button>
            </div>
            <textarea
              id="decoder-input"
              className="decoder-textarea"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste a post here"
            />
            <div className="chip-row" role="group" aria-label="Load an example">
              <span className="chip-row-label">Examples</span>
              {SAMPLE_TWEETS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  className="chip"
                  aria-pressed={input === sample.text}
                  onClick={() => setInput(sample.text)}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Reading</h2>
              <div className="segmented" role="group" aria-label="How to show the reading">
                <button type="button" aria-pressed={mode === "gloss"} onClick={() => setMode("gloss")}>
                  Word by word
                </button>
                <button type="button" aria-pressed={mode === "marked"} onClick={() => setMode("marked")}>
                  Highlights
                </button>
              </div>
            </div>
            {input.trim() ? (
              <DecodedText result={result} mode={mode} selectedSlug={active?.slug ?? null} onPick={setPicked} />
            ) : (
              <p className="muted">Paste some text above, or load an example.</p>
            )}
            {active && (
              <div className="pick-card" aria-live="polite">
                <p className="pick-head">
                  <strong>{active.term}</strong>
                  <span className="ipa">{active.phonetic}</span>
                </p>
                <p>{active.definition}</p>
                {ambiguousSlugs.has(active.slug) && (
                  <p className="muted">This is also an everyday English word, so check that the slang meaning fits.</p>
                )}
                <Link className="text-link" href={termPath(active.slug)}>
                  Full entry →
                </Link>
              </div>
            )}
            {uniqueEntries.length > 0 && (
              <div className="panel-foot">
                <CopyButton label="Copy with glosses" text={() => toGlossedText(result)} />
              </div>
            )}
          </div>
        </div>

        <div className="stack">
          {hasChecks && (
            <section className="panel check-panel" aria-labelledby="checks-heading">
              <h2 id="checks-heading" className="panel-title">
                Worth checking
              </h2>
              <ul>
                {addresses.length > 0 && (
                  <li>
                    <strong>
                      {addresses.length === 1 ? `A ${TOKEN_LABELS[addresses[0].kind]}` : `${addresses.length} addresses`}
                    </strong>{" "}
                    in the text. Compare every character with one from the project's own site.
                  </li>
                )}
                {links.length > 0 && (
                  <li>
                    <strong>{links.length === 1 ? "A link" : `${links.length} links`}.</strong> Claim and mint links in
                    posts are the most common way wallets get drained.
                  </li>
                )}
                {tickers.length > 0 && (
                  <li>
                    <strong>{Array.from(new Set(tickers.map((t) => t.value))).join(", ")}</strong> — tickers are not
                    unique. Anyone can copy one.
                  </li>
                )}
                {cautions.length > 0 && (
                  <li>
                    <strong>Risk vocabulary:</strong>{" "}
                    {cautions.map((e, i) => (
                      <span key={e.slug}>
                        {i > 0 && ", "}
                        <Link href={termPath(e.slug)}>{e.term}</Link>
                      </span>
                    ))}
                    .
                  </li>
                )}
              </ul>
              <p className="muted">These are reading notes, not a verdict on whether the post is safe.</p>
            </section>
          )}

          <section className="panel" aria-labelledby="terms-heading">
            <h2 id="terms-heading" className="panel-title">
              {uniqueEntries.length === 0
                ? "No slang found"
                : `${uniqueEntries.length} ${uniqueEntries.length === 1 ? "term" : "terms"} in this text`}
            </h2>
            {uniqueEntries.length > 0 && (
              <ul className="term-rows">
                {uniqueEntries.map((entry) => (
                  <li key={entry.slug}>
                    <Link href={termPath(entry.slug)} className="term-row">
                      <span className="term-row-word">{entry.term}</span>
                      <span className="term-row-gloss">{GLOSSES[entry.slug]}</span>
                      {ambiguousSlugs.has(entry.slug) && <span className="possible-tag">possible</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <p className="muted panel-foot">
              Missing a word?{" "}
              <button type="button" className="text-link" onClick={onSubmit}>
                Suggest it
              </button>
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
