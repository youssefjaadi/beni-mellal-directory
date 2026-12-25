/* دليل بني ملال - service worker (built bm2-2026-12-25-48bca729) */
var VERSION = 'bm2-2026-12-25-48bca729';
var SHELL = ['./', 'karama.html', 'naql.html', 'manifest.json', 'data.json', 'garde.json', 'ads.json', 'wata2iq.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png']
  .concat('images/cat-boulangerie.jpg','images/cat-bus.jpg','images/cat-cafe.jpg','images/cat-cafe2.jpg','images/cat-cafe3.jpg','images/cat-clinique.jpg','images/cat-clinique2.jpg','images/cat-coiffure.jpg','images/cat-ecole.jpg','images/cat-ecole2.jpg','images/cat-ecole3.jpg','images/cat-epicerie1.jpg','images/cat-epicerie2.jpg','images/cat-fastfood1.jpg','images/cat-fastfood2.jpg','images/cat-fastfood3.jpg','images/cat-hammam.jpg','images/cat-hotel.jpg','images/cat-hotel2.jpg','images/cat-hotel3.jpg','images/cat-location1.jpg','images/cat-optique.jpg','images/cat-pharmacie.jpg','images/cat-pharmacie2.jpg','images/cat-pharmacie3.jpg','images/cat-presse.jpg','images/cat-quincaillerie.jpg','images/cat-restaurant.jpg','images/cat-restaurant2.jpg','images/cat-restaurant3.jpg','images/cat-sport.jpg','images/cat-taxi.jpg','images/cat-universite.jpg','images/cat-vetements1.jpg','images/cat-vetements2.jpg','images/cat-vetements3.jpg');

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      return k === VERSION ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;      /* never touch cross-origin (visit counter) */

  /* Navigations are the only thing allowed to own the './' key, and the offline
     fallback only ever serves a cached document that is really HTML. A JSON file
     must never land under './' or a failed navigation shows raw JSON. */
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok && (res.headers.get('content-type') || '').indexOf('text/html') > -1) {
        var cp = res.clone();
        caches.open(VERSION).then(function (c) { c.put('./', cp); });
      }
      return res;
    }).catch(function () {
      return caches.match('./').then(function (hit) {
        if (hit && (hit.headers.get('content-type') || '').indexOf('text/html') > -1) return hit;
        return caches.match(req).then(function (alt) {
          if (alt && (alt.headers.get('content-type') || '').indexOf('text/html') > -1) return alt;
          return new Response('', { status: 503, statusText: 'offline' });
        });
      });
    }));
    return;
  }

  /* everything else keeps its own key */
  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      if (res && res.ok) {
        var cp = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, cp); });
      }
      return res;
    });
  }));
});
