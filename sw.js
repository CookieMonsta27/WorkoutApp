/* Offline-Cache für die komplette App. Bei Updates diese Versionsnummer erhöhen. */
const CACHE_NAME = "workout-cache-v2";
const APP_FILES = [
  "./",
  "index.html",
  "style.css",
  "css/form.css",
  "css/plan.css",
  "css/responsive.css",
  "app.js",
  "js/config.js",
  "js/utils.js",
  "js/generator.js",
  "js/share.js",
  "js/render.js",
  "js/storage.js",
  "js/form.js",
  "js/service-worker.js",
  "js/main.js",
  "exercises.json",
  "skills.json",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("workout-cache-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Navigationen zuerst aus dem Netz, offline mit der zwischengespeicherten Startseite.
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("index.html", copy));
          return response;
        })
        .catch(() => caches.match("index.html")),
    );
    return;
  }

  // Statische Dateien cache-first, damit Starts und Planerstellung offline funktionieren.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      });
    }),
  );
});
