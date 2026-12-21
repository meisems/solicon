import { useEffect, useState } from "react";
import { BrandMark } from "./BrandMark";

const SESSION_KEY = "solicon-booted";

const FINAL_STAGE = "03 · SYNCING D1 VOTES";

interface BootSequenceProps {
  /** Real count of dictionary terms to display accurately. */
  termCount: number;
  /** Real count of encyclopedia guides to display accurately. */
  guideCount: number;
}

/**
 * Solicon Folio Calibration / Slot Sync boot curtain (R04).
 * - Runs at most once per browser session (never replays on SPA navigation).
 * - Automatically bypassed under prefers-reduced-motion: reduce.
 * - Non-blocking (~750ms) with accessible Skip button and split folio exit reveal.
 */
export function BootSequence({ termCount, guideCount }: BootSequenceProps) {
  const [phase, setPhase] = useState<"hidden" | "active" | "parting">(() => {
    if (typeof window === "undefined") return "hidden";
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") return "hidden";
      if (
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        window.sessionStorage.setItem(SESSION_KEY, "1");
        return "hidden";
      }
    } catch {
      return "hidden";
    }
    return "active";
  });

  const [stageIndex, setStageIndex] = useState(0);

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* ignore session storage errors */
    }
    setPhase("parting");
  };

  useEffect(() => {
    if (phase === "active") {
      const t1 = window.setTimeout(() => setStageIndex(1), 220);
      const t2 = window.setTimeout(() => setStageIndex(2), 470);
      const t3 = window.setTimeout(() => {
        try {
          window.sessionStorage.setItem(SESSION_KEY, "1");
        } catch {
          /* ignore */
        }
        setPhase("parting");
      }, 760);

      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
        window.clearTimeout(t3);
      };
    }

    if (phase === "parting") {
      const t4 = window.setTimeout(() => setPhase("hidden"), 420);
      return () => window.clearTimeout(t4);
    }
  }, [phase]);

  if (phase === "hidden") return null;

  const dynamicStages = [
    `01 · INDEXING ${termCount} TERMS`,
    `02 · LINKING ${guideCount} GUIDES`,
    FINAL_STAGE,
  ];

  return (
    <div
      className={`boot-curtain ${phase === "parting" ? "is-parting" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Solicon initializing workspace"
    >
      <div className="boot-leaf boot-leaf-left" aria-hidden="true" />
      <div className="boot-leaf boot-leaf-right" aria-hidden="true" />

      <div className="boot-plate">
        <div className="boot-plate-corner boot-tl" aria-hidden="true" />
        <div className="boot-plate-corner boot-tr" aria-hidden="true" />
        <div className="boot-plate-corner boot-bl" aria-hidden="true" />
        <div className="boot-plate-corner boot-br" aria-hidden="true" />
        <div className="boot-scanline" aria-hidden="true" />

        <div className="boot-emblem">
          <BrandMark size={40} />
          <span className="boot-wordmark">SOLICON</span>
          <span className="boot-ticker">$LEX</span>
        </div>

        <p className="boot-stage">{dynamicStages[stageIndex]}</p>

        <div className="boot-progress-track" aria-hidden="true">
          <span
            className="boot-progress-fill"
            style={{ width: `${((stageIndex + 1) / dynamicStages.length) * 100}%` }}
          />
        </div>

        <button type="button" className="boot-skip" onClick={dismiss}>
          Skip intro
        </button>
      </div>
    </div>
  );
}
