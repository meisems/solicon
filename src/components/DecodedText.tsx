import { GLOSSES } from "../data/glosses";
import type { DecodedResult, TokenKind } from "../lib/decoder";

export type ReadingMode = "marked" | "gloss";

export const TOKEN_LABELS: Record<TokenKind, string> = {
  "solana-address": "Solana address",
  "evm-address": "Ethereum-style address",
  "bitcoin-address": "Bitcoin address",
  link: "link",
  ticker: "ticker",
};

interface DecodedTextProps {
  result: DecodedResult;
  mode: ReadingMode;
  selectedSlug: string | null;
  onPick: (slug: string) => void;
}

/** Punctuation right after a term. It has to stay on the term's own line, not after the wider gloss. */
const trailing = (value: string) => /^[^\s\p{L}\p{N}$#@([{“‘—–]+/u.exec(value)?.[0] ?? "";

/** The pasted text with slang marked, or with a gloss set under each term. */
export function DecodedText({ result, mode, selectedSlug, onPick }: DecodedTextProps) {
  const { segments } = result;
  return (
    <div className={`transcript is-${mode}`}>
      {segments.map((seg, i) => {
        if (seg.type === "text") {
          const moved = mode === "gloss" && segments[i - 1]?.type === "match" ? trailing(seg.value).length : 0;
          return <span key={i}>{seg.value.slice(moved)}</span>;
        }
        if (seg.type === "token") {
          return (
            <span key={i} className="token-mark" title={TOKEN_LABELS[seg.kind]}>
              {seg.value}
            </span>
          );
        }
        const { entry } = seg;
        const after = segments[i + 1];
        return (
          <button
            key={i}
            type="button"
            className={`slang-mark ${seg.ambiguous ? "is-possible" : ""} ${entry.signal === "caution" ? "is-caution" : ""}`}
            aria-pressed={selectedSlug === entry.slug}
            onClick={() => onPick(entry.slug)}
          >
            <span>
              <span className="slang-word">{seg.value}</span>
              {mode === "gloss" && after?.type === "text" && (
                <span className="slang-after">{trailing(after.value)}</span>
              )}
            </span>
            <span className={mode === "gloss" ? "slang-gloss" : "sr-only"}>
              {mode === "marked" && ": "}
              {GLOSSES[entry.slug]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
