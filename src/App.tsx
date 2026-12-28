import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BrandMark } from "./components/BrandMark";
import { DashboardView } from "./components/DashboardView";
import { DecoderView } from "./components/DecoderView";
import { DictionaryView } from "./components/DictionaryView";
import { DocsView } from "./components/DocsView";
import { EncyclopediaView, GuideView } from "./components/EncyclopediaView";
import { SubmitDialog } from "./components/SubmitDialog";
import { TermView } from "./components/TermView";
import { ThemeToggle } from "./components/ThemeToggle";
import { TokenView } from "./components/TokenView";
import { VoteContext, type VoteState } from "./components/VoteButton";
import { WalletButton } from "./components/WalletButton";
import { ENCYCLOPEDIA_ARTICLES } from "./data/encyclopedia";
import { LEXICON_ENTRIES } from "./data/lexicon";
import { DEFAULT_CONFIG, fetchConfig, fetchSubmissions, fetchTermsState, postVote, type AppConfig, type SubmissionRecord } from "./lib/api";
import type { DetectedSolanaWallet } from "./lib/wallet";
import { bootDone } from "./lib/boot";
import { registerOfflineSupport } from "./lib/offline";
import { Link, navigate, useLocation } from "./lib/router";
import { docPath, pageMeta, parsePath, type View } from "./lib/routes";

const NAV: { view: View; href: string; label: string; count?: number }[] = [
  { view: "dashboard", href: "/", label: "Home" },
  { view: "decoder", href: "/decoder", label: "Decoder" },
  { view: "dictionary", href: "/dictionary", label: "Dictionary", count: LEXICON_ENTRIES.length },
  { view: "encyclopedia", href: "/encyclopedia", label: "Encyclopedia", count: ENCYCLOPEDIA_ARTICLES.length },
  { view: "token", href: "/token", label: "$SOLICON" },
  { view: "docs", href: "/docs", label: "Docs" },
];

const VOTED_KEY = "solicon-voted";

function readVoted(): Set<string> {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(VOTED_KEY) ?? "[]");
    return new Set(Array.isArray(saved) ? saved.filter((s) => typeof s === "string") : []);
  } catch {
    return new Set();
  }
}

export default function App() {
  const location = useLocation();
  const [pathname, search = ""] = location.split("?");
  const route = useMemo(() => parsePath(pathname), [pathname]);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const rail = useRef<HTMLElement>(null);
  const [submitOpen, setSubmitOpen] = useState(false);

  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [status, setStatus] = useState<VoteState["status"]>("loading");
  const [voted, setVoted] = useState(readVoted);
  const [pending, setPending] = useState<Set<string>>(() => new Set());
  const [voteError, setVoteError] = useState<string | null>(null);

  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);
  const [walletSigner, setWalletSigner] = useState<DetectedSolanaWallet | null>(null);
  const [pendingSubmissions, setPendingSubmissions] = useState<SubmissionRecord[]>([]);
  const [approvedSubmissions, setApprovedSubmissions] = useState<SubmissionRecord[]>([]);

  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [offlineReady, setOfflineReady] = useState(false);
  const [applyUpdate, setApplyUpdate] = useState<(() => void) | null>(null);

  useEffect(() => bootDone(), []);

  useEffect(() => {
    document.title = pageMeta(route).title;
    setMenuOpen(false);
    setVoteError(null);
  }, [route]);

  const request = useRef<AbortController | null>(null);
  const sync = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 12_000);
    setStatus((s) => (s === "live" ? s : "loading"));
    const [cfg, terms, subs] = await Promise.allSettled([
      fetchConfig(controller.signal),
      fetchTermsState(controller.signal),
      fetchSubmissions(controller.signal),
    ]);
    window.clearTimeout(timeout);
    if (request.current !== controller) return; // A newer request took over.
    if (cfg.status === "fulfilled") {
      setConfig(cfg.value);
      setConfigLoaded(true);
    }
    if (terms.status === "fulfilled" && terms.value.storageMode === "d1") {
      setCounts(terms.value.votes);
      setStatus("live");
    } else {
      setStatus("unavailable");
    }
    if (subs.status === "fulfilled") {
      setPendingSubmissions(subs.value.pending);
      setApprovedSubmissions(subs.value.approved);
    }
  }, []);

  useEffect(() => {
    void sync();
    const online = () => {
      setIsOnline(true);
      void sync();
    };
    const offline = () => {
      setIsOnline(false);
      setStatus("unavailable");
    };
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    const stopOffline = registerOfflineSupport({
      onReady: () => setOfflineReady(true),
      onUpdateReady: (apply) => setApplyUpdate(() => apply),
    });
    return () => {
      const last = request.current;
      request.current = null;
      last?.abort();
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
      stopOffline();
    };
  }, [sync]);

  const vote = useCallback(async (slug: string) => {
    setVoteError(null);
    setPending((p) => new Set(p).add(slug));
    try {
      const res = await postVote(slug);
      setCounts((c) => ({ ...c, [slug]: res.votes }));
      setVoted((v) => {
        const next = new Set(v).add(slug);
        try {
          window.localStorage.setItem(VOTED_KEY, JSON.stringify([...next]));
        } catch {
          /* The vote still counts; only this browser's memory of it is lost. */
        }
        return next;
      });
    } catch (err) {
      setVoteError(err instanceof Error ? err.message : "Your vote could not be saved.");
    } finally {
      setPending((p) => {
        const next = new Set(p);
        next.delete(slug);
        return next;
      });
    }
  }, []);

  const votes = useMemo<VoteState>(
    () => ({ status, counts, voted, pending, vote }),
    [status, counts, voted, pending, vote],
  );

  // "/" jumps to the search box on this page, or to the dictionary's.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      const focusSearch = () => document.querySelector<HTMLInputElement>("[data-search]")?.focus();
      if (document.querySelector("[data-search]")) focusSearch();
      else {
        navigate("/dictionary");
        window.setTimeout(focusSearch, 50);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    rail.current?.querySelector<HTMLElement>("nav a")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMenu();
    // Widening the window turns the drawer back into a sidebar.
    const wide = window.matchMedia("(min-width: 961px)");
    const onWide = () => setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    document.documentElement.classList.add("menu-open");
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      document.documentElement.classList.remove("menu-open");
    };
  }, [menuOpen, closeMenu]);

  const openSubmit = useCallback(() => {
    setMenuOpen(false);
    setSubmitOpen(true);
  }, []);

  const refreshSubmissions = useCallback(() => {
    void fetchSubmissions()
      .then((res) => {
        setPendingSubmissions(res.pending);
        setApprovedSubmissions(res.approved);
      })
      .catch(() => {
        /* keep previous state if offline */
      });
  }, []);

  const page = () => {
    const { view, slug } = route;
    switch (view) {
      case "dashboard":
        return <DashboardView />;
      case "dictionary":
        return slug ? (
          <TermView key={slug} slug={slug} />
        ) : (
          <DictionaryView
            search={search}
            onSubmit={openSubmit}
            communityEntries={approvedSubmissions}
          />
        );
      case "encyclopedia":
        return slug ? <GuideView key={slug} slug={slug} /> : <EncyclopediaView />;
      case "decoder":
        return <DecoderView onSubmit={openSubmit} />;
      case "token":
        return (
          <TokenView
            config={config}
            loaded={configLoaded}
            walletAddress={walletAddress}
            walletName={walletName}
            walletSigner={walletSigner}
            pendingSubmissions={pendingSubmissions}
            approvedSubmissions={approvedSubmissions}
            onRefreshSubmissions={refreshSubmissions}
          />
        );
      case "docs":
        return <DocsView slug={slug} />;
      default:
        return (
          <section className="empty-state">
            <h1 className="page-title" tabIndex={-1}>
              No such entry
            </h1>
            <p>There is no page at this address. It may have been a typo.</p>
            <Link href="/dictionary" className="btn-primary">
              Search the dictionary
            </Link>
          </section>
        );
    }
  };

  return (
    <VoteContext.Provider value={votes}>
      <div className="ambient-backdrop" aria-hidden="true" />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="mobile-topbar">
        <Link href="/" className="brand">
          <BrandMark size={26} />
          <span className="brand-name">Solicon</span>
        </Link>
        <button
          ref={menuButton}
          type="button"
          className="icon-btn"
          aria-expanded={menuOpen}
          aria-controls="site-rail"
          aria-label="Menu"
          onClick={() => setMenuOpen(true)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </header>
      {menuOpen && <div className="rail-backdrop" onClick={closeMenu} aria-hidden="true" />}

      <div className="shell">
        <aside ref={rail} id="site-rail" className={`rail ${menuOpen ? "is-open" : ""}`} aria-label="Site">
          <div className="rail-top">
            <Link href="/" className="brand">
              <BrandMark size={28} />
              <span className="brand-name">Solicon</span>
            </Link>
            <button type="button" className="icon-btn rail-close" aria-label="Close menu" onClick={closeMenu}>
              ×
            </button>
          </div>
          <nav className="rail-nav" aria-label="Main">
            {NAV.map((item) => (
              <Link
                key={item.view}
                href={item.href}
                className="rail-link"
                aria-current={route.view === item.view ? (route.slug ? "true" : "page") : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <span>{item.label}</span>
                {item.count && <span className="rail-count">{item.count}</span>}
                {item.view === "token" && configLoaded && !config.tokenLaunched && (
                  <span className="rail-count">not launched</span>
                )}
              </Link>
            ))}
          </nav>
          <button type="button" className="btn-secondary rail-cta" onClick={openSubmit}>
            Suggest an entry
          </button>
          <div className="rail-footer">
            {offlineReady && <p className="rail-status">Saved for offline reading</p>}
            <WalletButton
              address={walletAddress}
              walletName={walletName}
              onConnect={(address, name, wallet) => {
                setWalletAddress(address);
                setWalletName(name);
                setWalletSigner(wallet);
              }}
              onDisconnect={() => {
                setWalletAddress(null);
                setWalletName(null);
                setWalletSigner(null);
              }}
            />
            <ThemeToggle />
          </div>
        </aside>

        <div className="workspace">
          <main id="main-content" tabIndex={-1}>
            {!isOnline && (
              <p className="banner" role="status">
                You are offline. The dictionary, guides and decoder all still work; voting and suggestions will be back
                when you reconnect.
              </p>
            )}
            {applyUpdate && (
              <div className="banner" role="status">
                <span>A newer edition of Solicon is ready.</span>
                <button type="button" className="btn-secondary btn-compact" onClick={applyUpdate}>
                  Update now
                </button>
              </div>
            )}
            {voteError && (
              <div className="banner is-error" role="alert">
                <span>{voteError}</span>
                <button type="button" className="btn-secondary btn-compact" onClick={() => setVoteError(null)}>
                  Dismiss
                </button>
              </div>
            )}
            {page()}
          </main>
          <footer className="site-footer">
            <p>For learning, not financial advice.</p>
            <nav aria-label="Footer">
              <Link href={docPath("privacy-caching")}>Privacy</Link>
              <Link href={docPath("api")}>API</Link>
              <Link href={docPath("troubleshooting")}>Help</Link>
            </nav>
          </footer>
        </div>
      </div>

      {submitOpen && (
        <SubmitDialog
          walletAddress={walletAddress}
          available={status === "live"}
          threshold={config.approvalThreshold || 15}
          holderThreshold={Math.ceil((config.approvalThreshold || 15) / (config.holderVoteWeight || 3))}
          onSubmitted={refreshSubmissions}
          onClose={() => setSubmitOpen(false)}
        />
      )}
    </VoteContext.Provider>
  );
}
