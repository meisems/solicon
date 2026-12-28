import { useState } from "react";
import { approveSubmission, type AppConfig, type SubmissionRecord } from "../lib/api";
import { bytesToBase64, truncateAddress, type DetectedSolanaWallet } from "../lib/wallet";
import { CopyButton } from "./CopyButton";

interface TokenViewProps {
  config: AppConfig;
  loaded: boolean;
  walletAddress: string | null;
  walletName: string | null;
  walletSigner: DetectedSolanaWallet | null;
  pendingSubmissions: SubmissionRecord[];
  approvedSubmissions: SubmissionRecord[];
  onRefreshSubmissions: () => void;
}

const IDEAS = [
  {
    title: "Weighted editorial governance",
    text: "Holders could vote on disputed definitions, duplicate merges, and which encyclopedia guides to write next.",
  },
  {
    title: "Contributor rewards",
    text: "People whose suggested entries reach auto-listing could receive occasional rewards.",
  },
  {
    title: "Editor profiles",
    text: "An on-chain record for contributors who keep entries accurate over time.",
  },
  {
    title: "Decoder for other sites",
    text: "Embeddable decoders and higher API limits for bots and communities. Reading would stay free.",
  },
];

export function TokenView({
  config,
  loaded,
  walletAddress,
  walletName,
  walletSigner,
  pendingSubmissions,
  approvedSubmissions,
  onRefreshSubmissions,
}: TokenViewProps) {
  const launched = Boolean(config.tokenLaunched && config.tokenMint);
  const threshold = config.approvalThreshold || 5;
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function handleApprove(sub: SubmissionRecord) {
    setNotice(null);
    if (!launched) {
      setNotice({
        kind: "error",
        text: `${config.tokenSymbol} has not launched yet. Holder approval voting activates once the official mint is live.`,
      });
      return;
    }
    if (!walletAddress || !walletSigner?.signMessage) {
      setNotice({
        kind: "error",
        text: "Connect a Solana wallet that supports message signing to approve submissions.",
      });
      return;
    }

    setBusyId(sub.id);
    try {
      const message = `Solicon: approve submission ${sub.id}`;
      const sigBytes = await walletSigner.signMessage(new TextEncoder().encode(message));
      const res = await approveSubmission(sub.id, {
        wallet: walletAddress,
        signature: bytesToBase64(sigBytes),
        message,
      });
      onRefreshSubmissions();
      if (res.listed) {
        setNotice({
          kind: "ok",
          text: `"${sub.term}" reached ${res.approvals}/${res.threshold} ${config.tokenSymbol} holder approvals and was automatically listed!`,
        });
      } else if (res.alreadyApproved) {
        setNotice({
          kind: "ok",
          text: `Your wallet already approved "${sub.term}" (${res.approvals}/${res.threshold}).`,
        });
      } else {
        setNotice({
          kind: "ok",
          text: `Approved "${sub.term}" (${res.approvals}/${res.threshold} ${config.tokenSymbol} holder approvals).`,
        });
      }
    } catch (err) {
      setNotice({
        kind: "error",
        text: err instanceof Error ? err.message : "Could not record approval.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section aria-labelledby="token-heading">
      <header className="page-head">
        <h1 id="token-heading" className="page-title" tabIndex={-1}>
          {!loaded
            ? `${config.tokenSymbol} token`
            : launched
              ? `${config.tokenSymbol} is live`
              : `${config.tokenSymbol} has not launched`}
        </h1>
        <p className="page-lead">
          {!loaded
            ? "The current status could not be loaded, so this page is not claiming one. Check again when you are online."
            : launched
              ? "The official mint address is below. Holders review community suggestions and auto-list approved entries."
              : "There is no mint address yet. Anything trading under this name today is not ours."}
        </p>
      </header>

      <div className="folio">
        <dl className="facts">
          <div>
            <dt>Symbol</dt>
            <dd>{config.tokenSymbol}</dd>
          </div>
          <div>
            <dt>Network</dt>
            <dd>Solana (SPL token)</dd>
          </div>
          <div>
            <dt>Mint address</dt>
            <dd className={launched ? "mono" : undefined}>
              {!loaded ? "Unknown" : launched ? config.tokenMint : "None yet"}
            </dd>
          </div>
          <div>
            <dt>Auto-list rule</dt>
            <dd>{threshold} approved votes from {config.tokenSymbol} holders</dd>
          </div>
          <div>
            <dt>Your wallet</dt>
            <dd className={walletAddress ? "mono" : undefined}>
              {walletAddress
                ? `${truncateAddress(walletAddress)} (${walletName ?? "Solana wallet"})`
                : "Not connected. Reading works without one."}
            </dd>
          </div>
        </dl>

        {launched && (
          <div className="button-row">
            <CopyButton label="Copy address" text={() => config.tokenMint} />
            <a
              className="btn-secondary btn-compact"
              href={`https://explorer.solana.com/address/${encodeURIComponent(config.tokenMint)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              View on Solana Explorer
            </a>
          </div>
        )}

        <section className="article-section" aria-labelledby="review-queue-heading">
          <h2 id="review-queue-heading">Holder review queue</h2>
          <p>
            Every submitted slang term or guide topic goes into this queue for {config.tokenSymbol} holders to review.
            Once an entry reaches <strong>{threshold} approved holder votes</strong>, it is listed automatically.
          </p>
          {notice && (
            <p className={`notice ${notice.kind === "ok" ? "is-ok" : "is-error"}`} role="status">
              {notice.text}
            </p>
          )}
          {pendingSubmissions.length === 0 ? (
            <p className="muted">
              No pending suggestions in the queue right now. Use “Suggest an entry” in the menu to propose a new term.
            </p>
          ) : (
            <ul className="review-list">
              {pendingSubmissions.map((sub) => {
                const pct = Math.min(100, Math.round((sub.approvals / threshold) * 100));
                return (
                  <li key={sub.id} className="review-card">
                    <div className="review-head">
                      <div>
                        <strong className="review-term">{sub.term}</strong>
                        <span className="review-meta">
                          {sub.category} · {sub.entryType === "encyclopedia" ? "guide topic" : sub.partOfSpeech}
                        </span>
                      </div>
                      <span className="review-count mono">
                        {sub.approvals}/{threshold} votes
                      </span>
                    </div>
                    <p className="review-def">{sub.definition}</p>
                    <p className="review-example">“{sub.example}”</p>
                    <div className="review-bar" aria-hidden="true">
                      <div className="review-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="review-actions">
                      <span className="muted">
                        {launched
                          ? "Sign a free message to verify your wallet and $SOLICON balance."
                          : `Activates when ${config.tokenSymbol} launches`}
                      </span>
                      <button
                        type="button"
                        className="btn-secondary btn-compact"
                        disabled={!launched || busyId === sub.id}
                        onClick={() => void handleApprove(sub)}
                      >
                        {busyId === sub.id ? "Checking…" : "Approve"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {approvedSubmissions.length > 0 && (
            <div style={{ marginTop: "1.5rem" }}>
              <h3>Recently auto-listed</h3>
              <ul className="term-rows">
                {approvedSubmissions.slice(0, 10).map((sub) => (
                  <li key={sub.id}>
                    <div className="term-row">
                      <span className="term-row-word">{sub.term}</span>
                      <span className="term-row-gloss">
                        {sub.definition} · auto-listed at {sub.approvals} votes
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="article-section">
          <h2>Ideas, not promises</h2>
          <p>
            Beyond the built-in holder review queue above, these ideas do not exist yet and have no dates. The
            dictionary, decoder and guides work without any token.
          </p>
          <ul className="idea-list">
            {IDEAS.map((idea) => (
              <li key={idea.title}>
                <strong>{idea.title}</strong>
                <span>{idea.text}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
