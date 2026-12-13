/* ==========================================================================
   Service worker: keeps the whole app on the device so it opens offline.
   Strategy: cache-first for the shell and vendored assets, with a background
   refresh so a new build lands on the next launch. No network is required
   after the first visit.
   ========================================================================== */
"use strict";

var VERSION = "study-zone-v4";
var SHELL = [
  "./",
  "./index.html",
  "./app.css",
  "./app.js",
  "./annotate.js",
  "./sync.js",
  "./manifest.json",
  "./vendor/fonts/fonts.css",
  "./vendor/fonts/plex-ar-arabic-400.woff2",
  "./vendor/fonts/plex-ar-arabic-500.woff2",
  "./vendor/fonts/plex-ar-arabic-700.woff2",
  "./vendor/fonts/plex-ar-latin-400.woff2",
  "./vendor/fonts/plex-ar-latin-500.woff2",
  "./vendor/fonts/plex-ar-latin-700.woff2",
  "./vendor/pdfjs/pdf.min.js",
  "./vendor/pdfjs/pdf.worker.min.js",
  /* the standard-font data has to be on the device for a PDF that does not
     embed its fonts; the cmaps are 1.7 MB and are cached the first time a
     document actually asks for one */
  "./vendor/pdfjs/standard_fonts/LiberationSans-Regular.ttf",
  "./vendor/pdfjs/standard_fonts/LiberationSans-Bold.ttf",
  "./vendor/pdfjs/standard_fonts/LiberationSans-Italic.ttf",
  "./vendor/pdfjs/standard_fonts/LiberationSans-BoldItalic.ttf",
  "./vendor/pdfjs/standard_fonts/FoxitSerif.pfb",
  "./vendor/pdfjs/standard_fonts/FoxitSerifBold.pfb",
  "./vendor/pdfjs/standard_fonts/FoxitSerifItalic.pfb",
  "./vendor/pdfjs/standard_fonts/FoxitSerifBoldItalic.pfb",
  "./vendor/pdfjs/standard_fonts/FoxitFixed.pfb",
  "./vendor/pdfjs/standard_fonts/FoxitFixedBold.pfb",
  "./vendor/pdfjs/standard_fonts/FoxitFixedItalic.pfb",
  "./vendor/pdfjs/standard_fonts/FoxitFixedBoldItalic.pfb",
  "./vendor/pdfjs/standard_fonts/FoxitSymbol.pfb",
  "./vendor/pdfjs/standard_fonts/FoxitDingbats.pfb",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon-180.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      /* one miss must not abort the whole install */
      return Promise.all(SHELL.map(function (url) {
        return cache.add(new Request(url, { cache: "reload" })).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === VERSION ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(VERSION).then(function (cache) {
      return cache.match(req, { ignoreSearch: req.mode === "navigate" }).then(function (hit) {
        var network = fetch(req).then(function (res) {
          if (res && res.ok && res.type === "basic") cache.put(req, res.clone());
          return res;
        }).catch(function () { return null; });

        if (hit) {
          event.waitUntil(network);
          return hit;
        }
        return network.then(function (res) {
          if (res) return res;
          if (req.mode === "navigate") return cache.match("./index.html");
          return new Response("", { status: 504, statusText: "offline" });
        });
      });
    })
  );
});
