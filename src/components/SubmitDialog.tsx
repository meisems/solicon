import { useEffect, useRef, useState, type FormEvent } from "react";
import { LEXICON_CATEGORIES } from "../data/lexicon";
import { postSubmission } from "../lib/api";
import { truncateAddress } from "../lib/wallet";

interface SubmitDialogProps {
  walletAddress: string | null;
  available: boolean;
  threshold: number;
  holderThreshold: number;
  onSubmitted?: () => void;
  onClose: () => void;
}

const PARTS = ["noun", "verb", "adjective", "phrase", "acronym", "interjection"];

export function SubmitDialog({ walletAddress, available, threshold, holderThreshold, onSubmitted, onClose }: SubmitDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [isTerm, setIsTerm] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<string | null>(null);

  // showModal gives the focus trap, Escape and background blocking for free.
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    setBusy(true);
    setError(null);
    try {
      const res = await postSubmission({
        entryType: isTerm ? "term" : "encyclopedia",
        term: field("term"),
        phonetic: field("phonetic") || undefined,
        partOfSpeech: field("partOfSpeech") || "noun",
        category: field("category"),
        definition: field("definition"),
        example: field("example"),
        aliases: field("aliases") || undefined,
        submittedBy: data.get("attribute") && walletAddress ? walletAddress : undefined,
      });
      setReceipt(res.id);
      onSubmitted?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the suggestion.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="submit-heading"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) ref.current?.close();
      }}
    >
      <div className="dialog-body">
        <div className="panel-head">
          <h2 id="submit-heading" className="headword is-small">
            Suggest an entry
          </h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={() => ref.current?.close()}>
            ×
          </button>
        </div>

        {receipt ? (
          <div className="form-grid" role="status">
            <p className="notice is-ok">
              Thank you. Your suggestion is now in the review queue. It lists automatically at {threshold} community
              votes (or {holderThreshold} verified $SOLICON holder votes). Reference: <code>{receipt.slice(0, 8)}</code>
            </p>
            <button type="button" className="btn-primary" onClick={() => ref.current?.close()}>
              Done
            </button>
          </div>
        ) : (
          <form className="form-grid" onSubmit={submit}>
            {!available && (
              <p className="notice is-error">Suggestions cannot be saved right now. Please try again later.</p>
            )}
            <div className="segmented" role="group" aria-label="What are you suggesting?">
              <button type="button" aria-pressed={isTerm} onClick={() => setIsTerm(true)}>
                A word or phrase
              </button>
              <button type="button" aria-pressed={!isTerm} onClick={() => setIsTerm(false)}>
                A guide topic
              </button>
            </div>
            <label>
              {isTerm ? "Word or phrase" : "Topic"}
              <input name="term" required minLength={2} maxLength={60} autoComplete="off" />
            </label>
            <label>
              {isTerm ? "What it means" : "What it should cover"}
              <textarea name="definition" required minLength={12} maxLength={400} rows={3} />
            </label>
            <label>
              {isTerm ? "Used in a sentence" : "Questions it should answer"}
              <textarea name="example" required minLength={6} maxLength={280} rows={2} />
            </label>
            <div className="form-row">
              <label>
                Topic area
                <select name="category" defaultValue="CT Culture">
                  {LEXICON_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              {isTerm && (
                <label>
                  Part of speech
                  <select name="partOfSpeech">
                    {PARTS.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {isTerm && (
              <div className="form-row">
                <label>
                  Other spellings (optional)
                  <input name="aliases" maxLength={120} autoComplete="off" placeholder="Separated by commas" />
                </label>
                <label>
                  Pronunciation (optional)
                  <input name="phonetic" maxLength={40} autoComplete="off" />
                </label>
              </div>
            )}
            {walletAddress && (
              <label className="check-label">
                <input type="checkbox" name="attribute" />
                Attach my wallet address ({truncateAddress(walletAddress)})
              </label>
            )}
            {error && (
              <p className="notice is-error" role="alert">
                {error}
              </p>
            )}
            <div className="button-row is-end">
              <button type="button" className="btn-secondary" onClick={() => ref.current?.close()}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={busy || !available}>
                {busy ? "Sending…" : "Send for review"}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
