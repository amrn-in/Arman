/* ==========================================================================
   service-worker.js — offline caching for "Hell, Yeah!" PWA
   ========================================================================== */

const CACHE_NAME = 'hellyeah-cache-v4';

const PRECACHE_URLS = [
  './',
  './index.html',
  './dashboard.html',
  './workout.html',
  './metrics.html',
  './goals.html',
  './calendar.html',
  './inventory.html',
  './settings.html',
  './css/styles.css',
  './js/app.js',
  './js/storage.js',
  './js/sync.js',
  './js/checklist.js',
  './js/dashboard.js',
  './js/workout.js',
  './js/metrics.js',
  './js/goals.js',
  './js/calendar.js',
  './js/inventory.js',
  './js/settings.js',
  './manifest.json',
  './image/logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Use fresh HTML when online so navigation picks up app updates. Static assets
// remain cache-first for a quick offline experience.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // don't intercept external calls (e.g. Sheets sync)

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match(request));
    })
  );
});
