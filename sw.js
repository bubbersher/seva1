// Bump this version string whenever you update any file in the app,
// so the service worker knows to fetch fresh copies instead of serving stale ones.
const CACHE_VERSION = "seva-niyojan-v1";

const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./react.js",
  "./react-dom.js",
  "./babel.js",
  "./styles.css",
  "./app.js",
  "./icon-192.png",
  "./icon-512.png",
];

// Cache every app-shell file the moment the service worker installs.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// Remove any old-versioned caches left over from a previous install.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

// Cache-first: serve from cache instantly (works with zero network), and only
// go to the network if something wasn't cached yet — then cache that too.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
    })
  );
});
