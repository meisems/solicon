export interface OfflineCallbacks {
  onReady?: () => void;
  onUpdateReady?: (applyUpdate: () => void) => void;
}

/** Register Solicon's R09-compliant Service Worker for offline viewing. */
export function registerOfflineSupport(callbacks: OfflineCallbacks = {}): () => void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return () => {};
  }

  let disposed = false;

  const notifyWaiting = (reg: ServiceWorkerRegistration) => {
    if (!reg.waiting || disposed) return;
    callbacks.onUpdateReady?.(() => {
      reg.waiting?.postMessage({ type: "SKIP_WAITING" });
    });
  };

  const register = async () => {
    try {
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      if (disposed) return;

      if (reg.active || navigator.serviceWorker.controller) {
        callbacks.onReady?.();
      }
      if (reg.waiting) {
        notifyWaiting(reg);
      }

      reg.addEventListener("updatefound", () => {
        const next = reg.installing;
        if (!next) return;
        next.addEventListener("statechange", () => {
          if (next.state === "installed") {
            if (navigator.serviceWorker.controller) {
              notifyWaiting(reg);
            } else {
              callbacks.onReady?.();
            }
          }
        });
      });

      await navigator.serviceWorker.ready;
      if (!disposed) callbacks.onReady?.();
    } catch {
      // Silently tolerate environments blocking SW (e.g. strict private browsing).
    }
  };

  if (document.readyState === "complete") {
    void register();
  } else {
    window.addEventListener("load", () => void register(), { once: true });
  }

  return () => {
    disposed = true;
  };
}

export async function clearOfflineCache(): Promise<void> {
  if (typeof window === "undefined" || !("caches" in window)) return;
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter((k) => k.startsWith("solicon-offline-") || k === "solicon-meta-v1")
      .map((k) => caches.delete(k)),
  );
}
