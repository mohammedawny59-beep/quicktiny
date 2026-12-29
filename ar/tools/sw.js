/* QuickTiny Arabic tools service worker — safe, scoped to /ar/tools/
   Assets: cache-first. Pages: network-first with cache fallback.
   Never caches ads/analytics/measurement or non-GET requests. */
const QT_CACHE = "qt-tools-v2-invalidfix20261228";
const QT_ASSETS = ["/ar/tools/assets/style.css", "/ar/tools/assets/calculators.js?v=invalidfix20261228", "/ar/tools"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(QT_CACHE).then((c) => c.addAll(QT_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== QT_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith("/ar/tools")) return;
  if (url.pathname.includes("measurement.js")) return;
  const isAsset = /\.(css|js|woff2|svg|png|jpg|webp)$/.test(url.pathname);
  if (isAsset) {
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(QT_CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      }))
    );
  } else {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(QT_CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      }).catch(() => caches.match(e.request).then((hit) => hit || caches.match("/ar/tools")))
    );
  }
});
