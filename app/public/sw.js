// INSTiWISE service worker: makes the site installable and gives it an offline fallback.
// Deliberately minimal: pages are always fetched from the network first, so a new deploy shows up
// immediately; only when the phone is offline is the last cached page shown (the app then offers "Try again").
// Assets and data are never intercepted (they already carry their own cache headers).
const CACHE = "instiwise-shell-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.add("/")).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("/", copy));
        }
        return res;
      })
      .catch(() => caches.match("/").then((r) => r || Response.error())),
  );
});
