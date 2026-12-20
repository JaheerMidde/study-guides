// Minimal cache-first service worker for HTTPS / localhost hosting.
// Never registered on file://. Bump CACHE_NAME when releasing new assets.
const CACHE_NAME = 'staff-prep-v1.0.0';
const SHELL = [
  './',
  './index.html',
  './404.html',
  './styles.css?v=1.0.0',
  './data/tracks.js?v=1.0.0',
  './data/manifest.js?v=1.0.0',
  './data/concepts.js?v=1.0.0',
  './data/portal-index.js',
  './highlight.js?v=1.0.0',
  './learn.js?v=1.0.0',
  './app.js?v=1.0.0',
  './site.webmanifest'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      }
      return res;
    }))
  );
});
