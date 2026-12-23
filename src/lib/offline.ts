export interface OfflineCallbacks {
  /** Every page is saved and will open without a connection. */
  onReady: () => void;
  /** A newer edition is downloaded and waiting. */
  onUpdateReady: (applyUpdate: () => void) => void;
}

export function registerOfflineSupport({ onReady, onUpdateReady }: OfflineCallbacks): () => void {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return () => {};
  const { serviceWorker } = navigator;
  let disposed = false;

  const offerUpdate = (waiting: ServiceWorker) => {
    if (disposed) return;
    onUpdateReady(() => {
      // Reload only once the new worker is in charge, or the old one answers again.
      serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
      waiting.postMessage({ type: "SKIP_WAITING" });
    });
  };

  const register = async () => {
    try {
      const reg = await serviceWorker.register("/sw.js", { updateViaCache: "none" });
      if (reg.waiting && serviceWorker.controller) offerUpdate(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const next = reg.installing;
        next?.addEventListener("statechange", () => {
          if (next.state === "installed" && serviceWorker.controller) offerUpdate(next);
        });
      });
      await serviceWorker.ready;
      if (!disposed) onReady();
    } catch {
      // Private windows and some webviews block service workers; the site still works online.
    }
  };

  if (document.readyState === "complete") void register();
  else window.addEventListener("load", () => void register(), { once: true });

  return () => {
    disposed = true;
  };
}
