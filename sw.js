"use strict";
var cacheName = "rostand-" + self.registration.scope + "-1.2.0";
var files = [
  "./index.html",
  "./css/main.css",
  "./js/app.js",
  "./js/admin.js",
  "./js/export.js",
  "./js/storage.js",
  "./js/lottery.js",
  "./js/effects.js",
  "./js/wheel.js",
  "./manifest.json",
  "./assets/icon.png",
  "./assets/lights.svg",
  "./assets/snow.svg",
  "./assets/forest.svg",
  "./assets/pointer.svg"
];
self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(cacheName).then(function (c) {
      return c.addAll(files);
    })
  );
});
self.addEventListener("activate", function (e) {
  e.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var key =
    e.request.url.split(/[?#]/)[0] === self.registration.scope
      ? "./index.html"
      : e.request;
  e.respondWith(
    caches
      .open(cacheName)
      .then(function (c) {
        return c.match(key);
      })
      .then(
        function (r) {
          return r || fetch(e.request);
        },
        function () {
          return fetch(e.request);
        }
      )
  );
});
self.addEventListener("message", function (e) {
  if (e.data !== "verify") return;
  var source = e.source;
  e.waitUntil(
    caches
      .open(cacheName)
      .then(function (c) {
        return Promise.all(
          files.map(function (file) {
            return c.match(file);
          })
        );
      })
      .then(function (responses) {
        source.postMessage(
          responses.every(function (r) {
            return r && r.ok;
          })
            ? "ready"
            : "missing"
        );
      })
  );
});
