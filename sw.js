// WEBCO service worker: lets the site open offline and load fast once installed.
var VERSION = "webco-v2";
var CORE = [
  "/", "/index.html", "/styles.css", "/script.js",
  "/web-design-jamaica.html", "/ecommerce-website-jamaica.html",
  "/web-applications-jamaica.html", "/mobile-app-development-jamaica.html", "/templates.html",
  "/images/hero-devices.svg", "/images/storefront.svg",
  "/images/service-web.svg", "/images/service-store.svg", "/images/service-app.svg", "/images/service-mobile.svg",
  "/icons/icon-192.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (cache) {
      // add one by one so a single missing file cannot block the install
      return Promise.all(CORE.map(function (u) { return cache.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // leave photos and WhatsApp links alone

  // Pages: try the network first so updates show up, fall back to the saved copy offline
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) { return hit || caches.match("/index.html"); });
      })
    );
    return;
  }

  // Everything else: show the saved copy now, refresh it in the background
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
