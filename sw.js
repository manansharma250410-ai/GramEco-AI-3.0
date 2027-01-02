
/* ============================================
   GRAMECO AI 3.0
   FILE 06 OF 50 — SERVICE WORKER
   Offline Support + Smart Caching
============================================ */

"use strict";

/* Cache versions */
const CACHE_PREFIX = "grameco-ai-";

const STATIC_CACHE = CACHE_PREFIX + "static-v1";
const PAGE_CACHE = CACHE_PREFIX + "pages-v1";

/* Core application files */
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./intro.html",
  "./app.html",
  "./offline.html",
  "./manifest.json"
];

/* Install service worker */
self.addEventListener("install", event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);

      /* Cache available files individually.
         One missing file should not stop installation. */
      await Promise.allSettled(
        CORE_ASSETS.map(async asset => {
          try {
            const response = await fetch(asset, {
              cache: "reload"
            });

            if (response.ok) {
              await cache.put(asset, response);
            }
          } catch (error) {
            console.warn(
              "GramEco AI: Could not cache",
              asset
            );
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

/* Activate service worker */
self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();

      await Promise.all(
        cacheNames.map(cacheName => {
          const isOldGramEcoCache =
            cacheName.startsWith(CACHE_PREFIX) &&
            cacheName !== STATIC_CACHE &&
            cacheName !== PAGE_CACHE;

          if (isOldGramEcoCache) {
            return caches.delete(cacheName);
          }

          return Promise.resolve(false);
        })
      );

      await self.clients.claim();
    })()
  );
});

/* Network-first strategy for HTML pages */
async function handlePageRequest(request) {
  const cache = await caches.open(PAGE_CACHE);

  try {
    const response = await fetch(request);

    if (response.ok) {
      await cache.put(request, response.clone());
    }

    return response;

  } catch (error) {
    const cachedResponse = await caches.match(request);

    if (cachedResponse) {
      return cachedResponse;
    }

    const offlinePage = await caches.match(
      "./offline.html"
    );

    if (offlinePage) {
      return offlinePage;
    }

    return new Response(
      "You are offline. Please reconnect to the internet.",
      {
        status: 503,
        headers: {
          "Content-Type": "text/plain; charset=utf-8"
        }
      }
    );
  }
}

/* Cache-first strategy for local static assets */
async function handleStaticRequest(request) {
  const cachedResponse = await caches.match(request);

  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const response = await fetch(request);

    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE);
      await cache.put(request, response.clone());
    }

    return response;

  } catch (error) {
    return new Response("", {
      status: 503,
      statusText: "Service Unavailable"
    });
  }
}

/* Fetch request handling */
self.addEventListener("fetch", event => {
  const request = event.request;

  /* Only handle GET requests */
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  /* Do not intercept external requests */
  if (url.origin !== self.location.origin) {
    return;
  }

  /* HTML navigation requests */
  if (request.mode === "navigate") {
    event.respondWith(handlePageRequest(request));
    return;
  }

  /* Local static files */
  event.respondWith(handleStaticRequest(request));
});

/* Allow the application to request an update */
self.addEventListener("message", event => {
  if (!event.data) return;

  if (event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }

  if (event.data.type === "CLEAR_GRAMECO_CACHE") {
    event.waitUntil(
      caches.keys().then(cacheNames =>
        Promise.all(
          cacheNames
            .filter(name =>
              name.startsWith(CACHE_PREFIX)
            )
            .map(name => caches.delete(name))
        )
      )
    );
  }
});

/* Background sync placeholder */
self.addEventListener("sync", event => {
  if (event.tag === "grameco-data-sync") {
    event.waitUntil(
      Promise.resolve()
    );
  }
});

console.log("GramEco AI Service Worker loaded.");
