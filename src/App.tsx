import { useCallback, useEffect, useRef, useState } from "react";
import { BrandMark } from "./components/BrandMark";
import { BootSequence } from "./components/BootSequence";
import { ThemeToggle } from "./components/ThemeToggle";
import { WalletButton } from "./components/WalletButton";
import { LexiconIndexer } from "./components/LexiconIndexer";
import { DashboardView } from "./components/DashboardView";
import { LexiconView } from "./components/LexiconView";
import { EncyclopediaView } from "./components/EncyclopediaView";
import { DecoderView } from "./components/DecoderView";
import { TokenView } from "./components/TokenView";
import { DocsView } from "./components/DocsView";
import { LEXICON_ENTRIES } from "./data/lexicon";
import { ENCYCLOPEDIA_ARTICLES } from "./data/encyclopedia";
import { registerOfflineSupport } from "./lib/offline";
import {
  DEFAULT_CONFIG,
  fetchConfig,
  fetchTermsState,
  postVote,
  type AppConfig,
} from "./lib/api";

type RouteKey =
  | "dashboard"
  | "dictionary"
  | "encyclopedia"
  | "decoder"
  | "token"
  | "docs";

interface ParsedRoute {
  key: RouteKey;
  subSlug: string | null;
}

function parseLocation(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/dictionary") return { key: "dictionary", subSlug: null };
  if (clean === "/encyclopedia") return { key: "encyclopedia", subSlug: null };
  if (clean.startsWith("/encyclopedia/")) {
    return {
      key: "encyclopedia",
      subSlug: decodeURIComponent(clean.slice("/encyclopedia/".length)),
    };
  }
  if (clean === "/decoder") return { key: "decoder", subSlug: null };
  if (clean === "/token") return { key: "token", subSlug: null };
  if (clean === "/docs") return { key: "docs", subSlug: null };
  if (clean.startsWith("/docs/")) {
    return {
      key: "docs",
      subSlug: decodeURIComponent(clean.slice("/docs/".length)),
    };
  }
  return { key: "dashboard", subSlug: null };
}

function buildPath(key: RouteKey, subSlug: string | null = null): string {
  if (key === "dashboard") return "/";
  if (key === "dictionary") return "/dictionary";
  if (key === "encyclopedia") {
    return subSlug ? `/encyclopedia/${encodeURIComponent(subSlug)}` : "/encyclopedia";
  }
  if (key === "decoder") return "/decoder";
  if (key === "token") return "/token";
  if (key === "docs") {
    return subSlug ? `/docs/${encodeURIComponent(subSlug)}` : "/docs";
  }
  return "/";
}

const NAV_ITEMS: { key: RouteKey; label: string; badge?: string }[] = [
  { key: "dashboard", label: "Dashboard" },
  { key: "dictionary", label: "Dictionary", badge: String(LEXICON_ENTRIES.length) },
  { key: "encyclopedia", label: "Encyclopedia", badge: String(ENCYCLOPEDIA_ARTICLES.length) },
  { key: "decoder", label: "Slang Decoder" },
  { key: "token", label: "Token & Utility" },
  { key: "docs", label: "Docs" },
];

export default function App() {
  const initial = parseLocation(window.location.pathname);
  const [route, setRoute] = useState<RouteKey>(initial.key);
  const [selectedArticleSlug, setSelectedArticleSlug] = useState<string | null>(
    initial.key === "encyclopedia" ? initial.subSlug : null,
  );
  const [selectedDocSlug, setSelectedDocSlug] = useState<string | null>(
    initial.key === "docs" ? initial.subSlug : null,
  );
  const [selectedTermSlug, setSelectedTermSlug] = useState<string | null>(null);
  const [openSubmitOnDict, setOpenSubmitOnDict] = useState(false);
  const [railOpen, setRailOpen] = useState(false);

  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [votedSlugs, setVotedSlugs] = useState<Set<string>>(() => new Set());
  const [pendingCount, setPendingCount] = useState(0);
  const [storageMode, setStorageMode] = useState<"d1" | "seed-only" | "loading">("loading");

  const [indexerLoading, setIndexerLoading] = useState(false);
  const [indexerStage, setIndexerStage] = useState("");
  const [indexerError, setIndexerError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [offlineReady, setOfflineReady] = useState(false);
  const [applyUpdateFn, setApplyUpdateFn] = useState<(() => void) | null>(null);

  const navigate = useCallback((next: RouteKey, subSlug: string | null = null) => {
    setRoute(next);
    setRailOpen(false);
    if (next === "encyclopedia") {
      setSelectedArticleSlug(subSlug);
    } else if (next === "docs") {
      setSelectedDocSlug(subSlug);
    }
    const targetPath = buildPath(next, subSlug);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ route: next, subSlug }, "", targetPath);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const onPop = () => {
      const parsed = parseLocation(window.location.pathname);
      setRoute(parsed.key);
      setSelectedArticleSlug(parsed.key === "encyclopedia" ? parsed.subSlug : null);
      setSelectedDocSlug(parsed.key === "docs" ? parsed.subSlug : null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && railOpen) setRailOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [railOpen]);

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

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      void syncRemote();
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    const disposeSw = registerOfflineSupport({
      onReady: () => setOfflineReady(true),
      onUpdateReady: (apply) => setApplyUpdateFn(() => apply),
    });

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      disposeSw();
    };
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

  const handleOpenDictionary = useCallback(
    (termSlug?: string) => {
      setSelectedTermSlug(termSlug ?? null);
      navigate("dictionary");
    },
    [navigate],
  );

  const handleOpenEncyclopedia = useCallback(
    (articleSlug?: string) => {
      navigate("encyclopedia", articleSlug ?? null);
    },
    [navigate],
  );

  const handleOpenSubmit = useCallback(() => {
    setOpenSubmitOnDict(true);
    navigate("dictionary");
  }, [navigate]);

  return (
    <>
      <div className="ambient-backdrop" aria-hidden="true" />
      <BootSequence
        termCount={LEXICON_ENTRIES.length}
        guideCount={ENCYCLOPEDIA_ARTICLES.length}
      />

      <div className="workbench-shell">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>

        {/* Mobile overlay backdrop */}
        <div
          className={`rail-backdrop ${railOpen ? "is-open" : ""}`}
          onClick={() => setRailOpen(false)}
          aria-hidden="true"
        />

        {/* Left Editorial Rail / Sidebar */}
        <aside
          id="editorial-rail"
          className={`editorial-rail ${railOpen ? "is-open" : ""}`}
          aria-label="Solicon workspace sidebar"
        >
          <a
            href="/"
            className="rail-brand"
            onClick={(e) => {
              e.preventDefault();
              navigate("dashboard");
            }}
          >
            <BrandMark size={28} />
            <span className="brand-title-wrap">
              <span className="brand-name">{config.siteName}</span>
              <span className="brand-ticker">{config.tokenSymbol}</span>
            </span>
          </a>

          <p className="rail-nav-label">Workspace</p>
          <nav className="rail-nav" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`rail-nav-btn ${route === item.key ? "is-active" : ""}`}
                aria-current={route === item.key ? "page" : undefined}
                onClick={() => navigate(item.key)}
              >
                <span>{item.label}</span>
                {item.badge && <span className="rail-badge">{item.badge}</span>}
              </button>
            ))}
          </nav>

          <button
            type="button"
            className="btn-primary rail-cta"
            onClick={handleOpenSubmit}
          >
            + Submit Entry
          </button>

          <div className="rail-footer">
            <div className="rail-status">
              <span
                className={`status-dot ${isOnline && storageMode === "d1" ? "is-live" : ""}`}
                aria-hidden="true"
              />
              <span>
                {!isOnline
                  ? "Offline mode"
                  : storageMode === "d1"
                    ? offlineReady
                      ? "D1 live · Offline ready"
                      : "D1 database live"
                    : storageMode === "loading"
                      ? "Syncing D1…"
                      : offlineReady
                        ? "Offline ready"
                        : "Seed catalog mode"}
              </span>
            </div>
            <div className="rail-controls">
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
            </div>
          </div>
        </aside>

        {/* Right Workspace Column */}
        <div className="workspace-pane">
          <header className="mobile-topbar">
            <a
              href="/"
              className="brand-title-wrap"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
              onClick={(e) => {
                e.preventDefault();
                navigate("dashboard");
              }}
            >
              <BrandMark size={24} />
              <span className="brand-name" style={{ fontSize: "1.2rem" }}>
                {config.siteName}
              </span>
            </a>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-expanded={railOpen}
              aria-controls="editorial-rail"
              aria-label={railOpen ? "Close workspace menu" : "Open workspace menu"}
              onClick={() => setRailOpen((v) => !v)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {railOpen ? (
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
          </header>

          <main id="main-content" className="main-content">
            {!isOnline && (
              <div className="offline-banner" role="status" aria-live="polite">
                <span>
                  You are viewing Solicon offline. All {LEXICON_ENTRIES.length} Dictionary terms,{" "}
                  {ENCYCLOPEDIA_ARTICLES.length} Encyclopedia guides, and Slang Decoder work
                  normally. Live votes and submissions resume when reconnected.
                </span>
              </div>
            )}

            {applyUpdateFn && (
              <div className="update-banner" role="status" aria-live="polite">
                <span>A newer offline edition of Solicon is ready.</span>
                <button
                  type="button"
                  className="btn-secondary btn-compact"
                  onClick={() => {
                    applyUpdateFn();
                    window.location.reload();
                  }}
                >
                  Refresh for update
                </button>
              </div>
            )}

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

            {route === "dashboard" && (
              <DashboardView
                config={config}
                votes={votes}
                votedSlugs={votedSlugs}
                storageMode={storageMode}
                onUpvote={handleUpvote}
                onOpenDictionary={handleOpenDictionary}
                onOpenEncyclopedia={handleOpenEncyclopedia}
                onOpenDecoder={() => navigate("decoder")}
                onOpenSubmit={handleOpenSubmit}
              />
            )}

            {route === "dictionary" && (
              <LexiconView
                votes={votes}
                votedSlugs={votedSlugs}
                storageMode={storageMode}
                pendingCount={pendingCount}
                selectedSlug={selectedTermSlug}
                onSelectSlug={setSelectedTermSlug}
                onUpvote={handleUpvote}
                onOpenArticle={(slug) => navigate("encyclopedia", slug)}
                walletAddress={walletAddress}
                initialSubmitOpen={openSubmitOnDict}
                onSubmitModalClosed={() => setOpenSubmitOnDict(false)}
              />
            )}

            {route === "encyclopedia" && (
              <EncyclopediaView
                activeArticleSlug={selectedArticleSlug}
                onSelectArticle={(slug) => navigate("encyclopedia", slug)}
                onOpenTerm={(slug) => handleOpenDictionary(slug)}
              />
            )}

            {route === "decoder" && (
              <DecoderView
                onOpenTerm={(slug) => handleOpenDictionary(slug)}
                onRequestSubmitTerm={handleOpenSubmit}
              />
            )}

            {route === "token" && (
              <TokenView
                config={config}
                walletAddress={walletAddress}
                walletName={walletName}
              />
            )}

            {route === "docs" && (
              <DocsView
                activeDocSlug={selectedDocSlug}
                onSelectDoc={(slug) => navigate("docs", slug)}
              />
            )}
          </main>

          <footer className="site-footer">
            <div className="footer-inner">
              <span>
                {config.siteName} ({config.tokenSymbol}) · Educational reference only — not financial
                advice.
              </span>
              <div className="footer-links">
                <button type="button" onClick={() => navigate("docs")}>
                  Docs
                </button>
                <button type="button" onClick={() => navigate("docs", "privacy-caching")}>
                  Privacy &amp; Caching
                </button>
                <button type="button" onClick={() => navigate("docs", "api")}>
                  API
                </button>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}
