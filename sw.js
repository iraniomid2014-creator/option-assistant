/* Optionyar: service worker that caches nothing.
   The app is auth-gated, so no copy of it may sit in a browser cache
   where a logged-out user could run it. On activation this worker deletes
   every cache left by the old worker. The fetch handler is a pure
   network pass-through (nothing is cached) — it only exists so the app
   stays installable: Chrome shows the install prompt only when a service
   worker with a fetch handler is registered. */
self.addEventListener("install", function (e) { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener("fetch", function (e) {
  e.respondWith(fetch(e.request));
});
