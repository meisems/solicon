/* Solicon service worker.
 * The build replaces the two placeholders below, so this file changes whenever
 * any shipped file changes. That is what makes browsers install the new edition.
 * /api/* is never cached. */
const VERSION = "__VERSION__";
const PRECACHE = "__PRECACHE__";
const CACHE = `solicon-offline-${VERSION}`;

self.addEventListener("install", (event) => {
  // If any file fails, the install fails and the browser retries later:
  // a half-filled cache is worse than none. The page decides when to switch.
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: "reload" })))),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        // "solicon-meta-v1" was used by the first version of this worker.
        if ((key.startsWith("solicon-offline-") && key !== CACHE) || key === "solicon-meta-v1") {
          await caches.delete(key);
        }
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

async function page(request) {
  const shell = async () => (await caches.open(CACHE)).match("/");
  try {
    // On a connection that hangs, use the saved shell after five seconds.
    const network = fetch(request);
    network.catch(() => {});
    const winner = await Promise.race([network, new Promise((resolve) => setTimeout(resolve, 5000))]);
    return winner || (await shell()) || (await network);
  } catch (error) {
    const saved = await shell();
    if (saved) return saved;
    throw error;
  }
}

async function hashedAsset(request) {
  return (await (await caches.open(CACHE)).match(request)) || fetch(request);
}

async function otherFile(request) {
  try {
    return await fetch(request);
  } catch (error) {
    const saved = await (await caches.open(CACHE)).match(request);
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return;
  if (request.mode === "navigate") event.respondWith(page(request));
  else if (url.pathname.startsWith("/assets/")) event.respondWith(hashedAsset(request));
  else event.respondWith(otherFile(request));
});
