import { useCallback, useEffect, useRef, useState } from "react";
import { BrandMark } from "./components/BrandMark";
import { ThemeToggle } from "./components/ThemeToggle";
import { WalletButton } from "./components/WalletButton";
import { LexiconIndexer } from "./components/LexiconIndexer";
import { LexiconView } from "./components/LexiconView";
import { EncyclopediaView } from "./components/EncyclopediaView";
import { DecoderView } from "./components/DecoderView";
import { TokenView } from "./components/TokenView";
import { DocsView } from "./components/DocsView";
import {
  DEFAULT_CONFIG,
  fetchConfig,
  fetchTermsState,
  postVote,
  type AppConfig,
} from "./lib/api";

type RouteKey = "dictionary" | "encyclopedia" | "decoder" | "token" | "docs";

const ROUTE_PATHS: Record<RouteKey, string> = {
  dictionary: "/",
  encyclopedia: "/encyclopedia",
  decoder: "/decoder",
  token: "/token",
  docs: "/docs",
};

const NAV_ITEMS: { key: RouteKey; label: string }[] = [
  { key: "dictionary", label: "Dictionary" },
  { key: "encyclopedia", label: "Encyclopedia" },
  { key: "decoder", label: "Decoder" },
  { key: "token", label: "Token" },
  { key: "docs", label: "Docs" },
];

function pathToRoute(pathname: string): RouteKey {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/encyclopedia") return "encyclopedia";
  if (clean === "/decoder") return "decoder";
  if (clean === "/token") return "token";
  if (clean === "/docs") return "docs";
  return "dictionary";
}

export default function App() {
  const [route, setRoute] = useState<RouteKey>(() => pathToRoute(window.location.pathname));
  const [menuOpen, setMenuOpen] = useState(false);

  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [votedSlugs, setVotedSlugs] = useState<Set<string>>(() => new Set());
  const [pendingCount, setPendingCount] = useState(0);
  const [storageMode, setStorageMode] = useState<"d1" | "seed-only" | "loading">("loading");

  const [indexerLoading, setIndexerLoading] = useState(false);
  const [indexerStage, setIndexerStage] = useState("");
  const [indexerError, setIndexerError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [selectedTermSlug, setSelectedTermSlug] = useState<string | null>(null);
  const [selectedArticleSlug, setSelectedArticleSlug] = useState<string | null>(null);
  const [openSubmitOnDict, setOpenSubmitOnDict] = useState(false);

  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);

  const navigate = useCallback((next: RouteKey) => {
    setRoute(next);
    setMenuOpen(false);
    const targetPath = ROUTE_PATHS[next];
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ route: next }, "", targetPath);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const onPop = () => {
      setRoute(pathToRoute(window.location.pathname));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const syncRemote = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIndexerLoading(true);
    setIndexerError(null);
    setIndexerStage("Reading site configuration…");

    try {
      const cfg = await fetchConfig(controller.signal);
      setConfig(cfg);

      setIndexerStage("Syncing community votes…");
      const termsState = await fetchTermsState(controller.signal);
      setVotes(termsState.votes);
      setPendingCount(termsState.pendingCount);
      setStorageMode(termsState.storageMode);
      setIndexerLoading(false);
      setIndexerStage("");
    } catch (err) {
      if (controller.signal.aborted) {
        setIndexerLoading(false);
        setStorageMode("seed-only");
        return;
      }
      setIndexerLoading(false);
      setStorageMode("seed-only");
      setIndexerError(
        err instanceof Error
          ? `Live vote sync unavailable (${err.message}). Showing offline curated catalog.`
          : "Live vote sync unavailable. Showing offline curated catalog.",
      );
    }
  }, []);

  useEffect(() => {
    void syncRemote();
    return () => abortRef.current?.abort();
  }, [syncRemote]);

  const handleUpvote = useCallback(async (slug: string) => {
    setIndexerError(null);
    setIndexerLoading(true);
    setIndexerStage(`Recording upvote for "${slug}"…`);

    try {
      const res = await postVote(slug);
      setVotes((prev) => ({ ...prev, [slug]: res.votes }));
      setVotedSlugs((prev) => {
        const next = new Set(prev);
        next.add(slug);
        return next;
      });
      setIndexerLoading(false);
      setIndexerStage("");
    } catch (err) {
      setIndexerLoading(false);
      setIndexerError(
        err instanceof Error ? err.message : "Could not record upvote right now.",
      );
    }
  }, []);

  const handleOpenTermFromAnywhere = useCallback(
    (termSlug: string) => {
      setSelectedTermSlug(termSlug);
      navigate("dictionary");
    },
    [navigate],
  );

  const handleOpenArticleFromAnywhere = useCallback(
    (articleSlug: string) => {
      setSelectedArticleSlug(articleSlug);
      navigate("encyclopedia");
    },
    [navigate],
  );

  const handleRequestSubmitTerm = useCallback(() => {
    setOpenSubmitOnDict(true);
    navigate("dictionary");
  }, [navigate]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="masthead">
        <div className="masthead-inner">
          <a
            href="/"
            className="brand-link"
            onClick={(e) => {
              e.preventDefault();
              setSelectedTermSlug(null);
              navigate("dictionary");
            }}
          >
            <BrandMark size={28} />
            <span className="brand-title-wrap">
              <span className="brand-name">{config.siteName}</span>
              <span className="brand-ticker">{config.tokenSymbol}</span>
            </span>
          </a>

          <nav
            id="primary-nav"
            className={`primary-nav ${menuOpen ? "is-open" : ""}`}
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`nav-btn ${route === item.key ? "is-active" : ""}`}
                aria-current={route === item.key ? "page" : undefined}
                onClick={() => navigate(item.key)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="masthead-actions">
            <WalletButton
              address={walletAddress}
              walletName={walletName}
              onConnect={(addr, name) => {
                setWalletAddress(addr);
                setWalletName(name);
              }}
              onDisconnect={() => {
                setWalletAddress(null);
                setWalletName(null);
              }}
            />
            <ThemeToggle />
            <button
              type="button"
              className="mobile-menu-btn"
              aria-expanded={menuOpen}
              aria-controls="primary-nav"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {menuOpen ? (
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M4 7h16M4 12h16M4 17h16"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="main-content">
        <LexiconIndexer
          loading={indexerLoading}
          stageLabel={indexerStage}
          error={indexerError}
          onCancel={() => {
            abortRef.current?.abort();
            setIndexerLoading(false);
          }}
          onRetry={() => void syncRemote()}
        />

        {route === "dictionary" && (
          <LexiconView
            votes={votes}
            votedSlugs={votedSlugs}
            storageMode={storageMode}
            pendingCount={pendingCount}
            selectedSlug={selectedTermSlug}
            onSelectSlug={setSelectedTermSlug}
            onUpvote={handleUpvote}
            onOpenArticle={handleOpenArticleFromAnywhere}
            walletAddress={walletAddress}
            initialSubmitOpen={openSubmitOnDict}
            onSubmitModalClosed={() => setOpenSubmitOnDict(false)}
          />
        )}

        {route === "encyclopedia" && (
          <EncyclopediaView
            activeArticleSlug={selectedArticleSlug}
            onSelectArticle={setSelectedArticleSlug}
            onOpenTerm={handleOpenTermFromAnywhere}
          />
        )}

        {route === "decoder" && (
          <DecoderView
            onOpenTerm={handleOpenTermFromAnywhere}
            onRequestSubmitTerm={handleRequestSubmitTerm}
          />
        )}

        {route === "token" && (
          <TokenView
            config={config}
            walletAddress={walletAddress}
            walletName={walletName}
          />
        )}

        {route === "docs" && <DocsView />}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>
            {config.siteName} ({config.tokenSymbol}) · Interactive Solana dictionary, slang decoder
            &amp; encyclopedia. Educational reference only — not financial advice.
          </span>
          <div className="footer-links">
            <button type="button" onClick={() => navigate("dictionary")}>
              Dictionary
            </button>
            <button type="button" onClick={() => navigate("encyclopedia")}>
              Encyclopedia
            </button>
            <button type="button" onClick={() => navigate("decoder")}>
              Decoder
            </button>
            <button type="button" onClick={() => navigate("token")}>
              Token
            </button>
            <button type="button" onClick={() => navigate("docs")}>
              Docs
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
