/* Solicon ($LEX) Service Worker — R09-compliant offline support.
 * - Precaches static app shell, fonts (.woff2), and both WebP backgrounds.
 * - Strictly EXCLUDES /api/* from all caches (network-only; returns 503 offline JSON).
 * - Cleans up older solicon-offline-* caches on activate.
 */

const CACHE_PREFIX = "solicon-offline-";
const PRECACHE_MANIFEST_URL = "/precache-manifest.json";
const ACTIVE_META_CACHE = "solicon-meta-v1";

async function loadManifest() {
  const res = await fetch(PRECACHE_MANIFEST_URL, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch precache manifest: ${res.status}`);
  return res.json();
}

async function getActiveCacheName() {
  try {
    const meta = await caches.open(ACTIVE_META_CACHE);
    const saved = await meta.match("/__active-cache-name");
    if (saved) {
      const name = (await saved.text()).trim();
      if (name && name.startsWith(CACHE_PREFIX)) return name;
    }
  } catch {
    /* ignore */
  }
  const keys = await caches.keys();
  const matching = keys.filter((k) => k.startsWith(CACHE_PREFIX)).sort();
  return matching[matching.length - 1] || null;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const manifest = await loadManifest();
        const version = String(manifest.version || "v1");
        const cacheName = `${CACHE_PREFIX}${version}`;
        const assets = Array.isArray(manifest.assets) ? manifest.assets : ["/"];
        const cache = await caches.open(cacheName);
        await cache.addAll(assets);

        const meta = await caches.open(ACTIVE_META_CACHE);
        await meta.put("/__active-cache-name", new Response(cacheName));
      } catch {
        // Keep install resilient even if offline mid-install
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const activeName = await getActiveCacheName();
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== activeName)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
  } else if (data.type === "CLEAR_OFFLINE_CACHE") {
    event.waitUntil(
      (async () => {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((k) => k.startsWith(CACHE_PREFIX) || k === ACTIVE_META_CACHE)
            .map((k) => caches.delete(k)),
        );
      })(),
    );
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache /api/* responses (R09).
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            JSON.stringify({
              error: "Offline — live votes and submissions require a connection.",
              offline: true,
            }),
            {
              status: 503,
              headers: {
                "Content-Type": "application/json; charset=utf-8",
                "Cache-Control": "no-store",
                "X-Content-Type-Options": "nosniff",
              },
            },
          ),
      ),
    );
    return;
  }

  // Always bypass cache for service worker scripts and manifest discovery files.
  if (
    url.pathname === "/sw.js" ||
    url.pathname === PRECACHE_MANIFEST_URL ||
    url.pathname === "/manifest.webmanifest"
  ) {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

  // SPA navigation requests: network-first, falling back to cached /index.html offline.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const networkResp = await fetch(request);
          if (networkResp && networkResp.ok) return networkResp;
        } catch {
          // Offline — fall through to cached app shell.
        }
        const activeName = await getActiveCacheName();
        if (activeName) {
          const cache = await caches.open(activeName);
          const cached =
            (await cache.match("/index.html")) || (await cache.match("/"));
          if (cached) return cached;
        }
        return new Response("Offline — Solicon shell not cached yet.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      })(),
    );
    return;
  }

  // Same-origin static assets: cache-first with network fallback.
  event.respondWith(
    (async () => {
      const activeName = await getActiveCacheName();
      if (activeName) {
        const cache = await caches.open(activeName);
        const cached = await cache.match(request);
        if (cached) return cached;
      }

      const networkResp = await fetch(request);
      if (
        networkResp &&
        networkResp.ok &&
        networkResp.type === "basic" &&
        activeName
      ) {
        try {
          const cache = await caches.open(activeName);
          await cache.put(request, networkResp.clone());
        } catch {
          /* ignore quota errors */
        }
      }
      return networkResp;
    })(),
  );
});
