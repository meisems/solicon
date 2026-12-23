import { useEffect, useState } from "react";

export function CopyButton({ text, label }: { text: () => string; label: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const t = window.setTimeout(() => setState("idle"), 2000);
    return () => window.clearTimeout(t);
  }, [state]);
  return (
    <button
      type="button"
      className="btn-secondary btn-compact"
      onClick={() =>
        navigator.clipboard?.writeText(text()).then(
          () => setState("done"),
          () => setState("failed"),
        ) ?? setState("failed")
      }
    >
      <span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Copy blocked" : label}</span>
    </button>
  );
}
