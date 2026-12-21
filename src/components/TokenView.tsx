import type { AppConfig } from "../lib/api";

interface TokenViewProps {
  config: AppConfig;
  walletAddress: string | null;
  walletName: string | null;
}

const ROADMAP_ITEMS = [
  {
    phase: "Planned · Phase 1",
    title: "Lexicon Governance Votes",
    description:
      "Proposed snapshot voting allowing verified holders to approve disputed definitions, merge duplicate aliases, and prioritize new Encyclopedia guides.",
  },
  {
    phase: "Planned · Phase 2",
    title: "Lexicographer Contributor Bounties",
    description:
      "Optional periodic rewards for community writers whose submitted slang entries or technical Encyclopedia explainers pass editorial review.",
  },
  {
    phase: "Planned · Phase 3",
    title: "Verified Editor Badges",
    description:
      "On-chain contributor profiles recognizing high-signal editors and Solana researchers who maintain accurate security and protocol entries.",
  },
  {
    phase: "Planned · Phase 4",
    title: "Public API & Embed Tiers",
    description:
      "Higher rate limits and customizable Slang Decoder widgets for Solana Telegram bots, dashboards, and community docs — keeping core browsing free.",
  },
];

export function TokenView({ config, walletAddress, walletName }: TokenViewProps) {
  const launched = config.tokenLaunched && config.tokenMint;

  return (
    <section aria-labelledby="token-heading">
      <div className="edition-hero" style={{ gridTemplateColumns: "1fr" }}>
        <div>
          <p className="kicker">
            <span>Token &amp; Utility</span>
            <span aria-hidden="true">·</span>
            <span>{launched ? "Live Mint Configured" : "Pre-Launch / Not Yet Live"}</span>
          </p>
          <h1 id="token-heading" className="page-title">
            {config.tokenSymbol} — Token Status &amp; Roadmap
          </h1>
          <p className="page-lead">
            Truthful status read straight from <code>/api/config</code>. Solicon displays zero
            fabricated prices, charts, market caps, or holder counts. Token utilities listed below
            are planned future concepts and are not active in v1.
          </p>
        </div>
      </div>

      <div className="token-grid">
        <div className="panel">
          <div className="panel-label">
            <span>On-chain configuration</span>
          </div>
          <dl className="token-kv">
            <div className="token-kv-row">
              <dt>Ticker</dt>
              <dd>{config.tokenSymbol}</dd>
            </div>
            <div className="token-kv-row">
              <dt>Network</dt>
              <dd>Solana (SPL Token)</dd>
            </div>
            <div className="token-kv-row">
              <dt>Launch status</dt>
              <dd>{launched ? "Mint address configured" : "Pre-Launch — TBD"}</dd>
            </div>
            <div className="token-kv-row">
              <dt>Mint / Contract Address (CA)</dt>
              <dd className="mono">{launched ? config.tokenMint : "Not deployed yet (TBD)"}</dd>
            </div>
          </dl>

          {launched && (
            <div className="sample-row" style={{ marginTop: "1rem" }}>
              <a
                className="btn-secondary btn-compact"
                href={`https://solscan.io/token/${encodeURIComponent(config.tokenMint)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                View on Solscan ↗
              </a>
              <a
                className="btn-secondary btn-compact"
                href={`https://explorer.solana.com/address/${encodeURIComponent(config.tokenMint)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Solana Explorer ↗
              </a>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-label">
            <span>Connected wallet session</span>
          </div>
          <dl className="token-kv">
            <div className="token-kv-row">
              <dt>Status</dt>
              <dd>{walletAddress ? `Connected (${walletName || "Solana Wallet"})` : "Not connected"}</dd>
            </div>
            <div className="token-kv-row">
              <dt>Public Address</dt>
              <dd className="mono">{walletAddress || "Use the Wallet button in the header"}</dd>
            </div>
            <div className="token-kv-row">
              <dt>Token Balance Gating</dt>
              <dd>Disabled in v1 (core reference is 100% open)</dd>
            </div>
          </dl>
        </div>
      </div>

      <div style={{ marginBottom: "0.9rem" }}>
        <p className="kicker" style={{ marginBottom: "0.35rem" }}>
          Upcoming Utility Roadmap · Planned / Not Yet Active
        </p>
        <h2 style={{ margin: 0, fontFamily: "var(--font-serif)", fontSize: "1.8rem", fontWeight: 600 }}>
          How {config.tokenSymbol} is designed to connect later
        </h2>
      </div>

      <div className="roadmap-list">
        {ROADMAP_ITEMS.map((item) => (
          <article key={item.title} className="roadmap-item">
            <span className="roadmap-phase">{item.phase}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
