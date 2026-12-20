/* network-first so a new deploy shows up when online; cache keeps it usable offline */
const CACHE = "craps-play-pages-v10";
const ASSETS = ["./","index.html","roll-play.html","bubble.html","crapless-hop.html","tracker.html","interblock-sim.html","manifest.webmanifest","icon-192.png","icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
        var fallback = "./index.html";
        if (/crapless-hop\.html$/.test(url.pathname)) fallback = "./crapless-hop.html";
        else if (/bubble\.html$/.test(url.pathname)) fallback = "./bubble.html";
        else if (/tracker\.html$/.test(url.pathname)) fallback = "./tracker.html";
        else if (/interblock-sim\.html$/.test(url.pathname)) fallback = "./interblock-sim.html";
        return hit || caches.match(fallback);
      });
    })
  );
});
