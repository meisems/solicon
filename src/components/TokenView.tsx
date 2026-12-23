import type { AppConfig } from "../lib/api";
import { CopyButton } from "./CopyButton";

interface TokenViewProps {
  config: AppConfig;
  loaded: boolean;
  walletAddress: string | null;
  walletName: string | null;
}

const IDEAS = [
  {
    title: "Votes on definitions",
    text: "Holders could vote on disputed definitions, merges of duplicate entries, and which guides to write next.",
  },
  {
    title: "Contributor rewards",
    text: "People whose suggested entries pass review could receive occasional rewards.",
  },
  {
    title: "Editor profiles",
    text: "An on-chain record for editors who keep entries accurate over time.",
  },
  {
    title: "Decoder for other sites",
    text: "Embeddable decoders and higher API limits for bots and communities. Reading would stay free.",
  },
];

export function TokenView({ config, loaded, walletAddress, walletName }: TokenViewProps) {
  const launched = config.tokenLaunched && config.tokenMint;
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
              ? "The official mint address is below. Compare every character before you do anything with it."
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
            <dd className={launched ? "mono" : undefined}>{!loaded ? "Unknown" : launched ? config.tokenMint : "None yet"}</dd>
          </div>
          <div>
            <dt>Your wallet</dt>
            <dd className={walletAddress ? "mono" : undefined}>
              {walletAddress ? `${walletAddress} (${walletName ?? "Solana wallet"})` : "Not connected. Nothing here needs one."}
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
        <section className="article-section">
          <h2>Ideas, not promises</h2>
          <p>
            None of this exists yet and there are no dates. The dictionary, decoder and guides work without any token.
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
