interface LexiconIndexerProps {
  loading: boolean;
  stageLabel: string;
  error: string | null;
  onCancel?: () => void;
  onRetry?: () => void;
}

/**
 * Utility-specific Microfiche Index Scan loader (R04).
 * Shows real network stages without artificial delay and preserves local seed content.
 */
export function LexiconIndexer({
  loading,
  stageLabel,
  error,
  onCancel,
  onRetry,
}: LexiconIndexerProps) {
  if (!loading && !error) return null;

  return (
    <div
      className={`indexer-bar ${error ? "is-error" : ""}`}
      role={error ? "alert" : "status"}
      aria-live="polite"
    >
      <div className="indexer-status">
        {loading && (
          <span className="microfiche-strip" aria-hidden="true">
            <span className="microfiche-cell" />
            <span className="microfiche-cell" />
            <span className="microfiche-cell" />
            <span className="microfiche-cell" />
            <span className="microfiche-cell" />
          </span>
        )}
        <span>{error ? error : stageLabel}</span>
      </div>
      <div className="indexer-actions">
        {loading && onCancel && (
          <button type="button" className="btn-secondary btn-compact" onClick={onCancel}>
            Cancel
          </button>
        )}
        {error && onRetry && (
          <button type="button" className="btn-secondary btn-compact" onClick={onRetry}>
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
