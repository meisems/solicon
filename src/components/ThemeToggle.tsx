import { useCallback, useState } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "solicon-theme";

function getCurrentTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function applyTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  document
    .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    ?.setAttribute("content", next === "dark" ? "#0B0D10" : "#F4EFE6");
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore storage quota/privacy mode errors */
  }
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => getCurrentTheme());

  const toggle = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    // Direction drives the diagonal Folio Page-Turn Wipe in tokens.css
    document.documentElement.dataset.themeDir = next === "dark" ? "to-dark" : "to-light";

    if (!prefersReduced && typeof doc.startViewTransition === "function") {
      const transition = doc.startViewTransition(() => {
        applyTheme(next);
        setTheme(next);
      });
      transition.finished.finally(() => {
        delete document.documentElement.dataset.themeDir;
      });
    } else {
      applyTheme(next);
      setTheme(next);
      delete document.documentElement.dataset.themeDir;
    }
  }, [theme]);

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className={`folio-switch ${isDark ? "is-dark" : "is-light"}`}
      onClick={toggle}
      aria-label={
        isDark
          ? "Switch to the light Folio theme"
          : "Switch to the dark Obsidian theme"
      }
      title={isDark ? "Light theme" : "Dark theme"}
    >
      <span className="folio-switch-track" aria-hidden="true">
        <span className="folio-switch-thumb">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            {isDark ? (
              <>
                <path
                  d="M19.2 14.5A7.4 7.4 0 0 1 9.5 4.8a7.8 7.8 0 1 0 9.7 9.7Z"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                <path
                  d="M16 6l2.5-1.5"
                  stroke="var(--solana)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </>
            )}
          </svg>
        </span>
      </span>
      <span className="folio-switch-label">{isDark ? "Obsidian" : "Folio"}</span>
    </button>
  );
}
