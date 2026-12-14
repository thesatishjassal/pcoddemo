/* Service worker: lets the app open instantly and work offline with the
   last loaded data. Bump VERSION after changing any file. */
var VERSION = "crm-v1";
var FILES = [
  "./",
  "./index.html",
  "./css/admin.css",
  "./js/data.js",
  "./js/app.js",
  "./icon.svg",
  "./manifest.webmanifest",
  "../assets/js/config.js",
  "../assets/js/core.js",
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// App files: network first, fall back to cache (so updates show up).
// Other sites (Google Sheet, fonts): never cached here.
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(e.request, copy); });
        return res;
      })
      .catch(function () { return caches.match(e.request); })
  );
});
