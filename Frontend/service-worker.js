const CACHE_NAME = "manga-store-v1";

const urlsToCache = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json"
];
// instalar
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
});

// activar
self.addEventListener("activate", (event) => {
  self.clients.claim();
  event.waitUntil(
    caches.keys().then((names) => {
      return Promise.all(
        names.map((n) => {
          if (n !== CACHE_NAME) {
            return caches.delete(n);
          }
        })
      );
    })
  );
});

// fetch
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // 🚫 NO tocar Stripe ni backend
  if (
    url.origin !== self.location.origin ||
    url.pathname.includes("/create-payment-intent")
  ) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});