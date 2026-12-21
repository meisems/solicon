import { useCallback, useEffect, useState } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "solicon-theme";

function getCurrentTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function applyTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore storage quota/privacy mode errors */
  }
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => getCurrentTheme());

  useEffect(() => {
    setTheme(getCurrentTheme());
  }, []);

  const toggle = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const next: Theme = theme === "dark" ? "light" : "dark";
      const prefersReduced =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { finished: Promise<void> };
      };

      if (!prefersReduced && typeof doc.startViewTransition === "function") {
        const rect = event.currentTarget.getBoundingClientRect();
        document.documentElement.style.setProperty(
          "--vt-x",
          `${Math.round(rect.left + rect.width / 2)}px`,
        );
        document.documentElement.style.setProperty(
          "--vt-y",
          `${Math.round(rect.top + rect.height / 2)}px`,
        );
        doc.startViewTransition(() => {
          applyTheme(next);
          setTheme(next);
        });
      } else {
        applyTheme(next);
        setTheme(next);
      }
    },
    [theme],
  );

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={isDark ? "Switch to Archival Folio light theme" : "Switch to Obsidian Terminal dark theme"}
      aria-pressed={isDark}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
    >
      {/* Original Folio Aperture mark: sun-page rays vs obsidian terminal crescent */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ transform: isDark ? "rotate(-20deg)" : "rotate(0deg)" }}
      >
        {isDark ? (
          <>
            <path
              d="M19.2 14.5A7.5 7.5 0 0 1 9.5 4.8a7.8 7.8 0 1 0 9.7 9.7Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M15.5 6.5L18.5 4.5"
              stroke="var(--solana)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle
              cx="12"
              cy="12"
              r="4.2"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="1.4" fill="var(--accent)" />
          </>
        )}
      </svg>
    </button>
  );
}
