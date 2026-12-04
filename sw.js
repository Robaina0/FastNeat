const CACHE_NAME = 'fastneat-v2';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './valoraciones.html',
  './manifest.json',
  './config.js',
  './css/styles.css',
  './js/i18n.js',
  './js/data.js',
  './js/app.js',
  './js/profile.js',
  './js/linux-tokens.js',
  './js/render-fichas.js',
  './js/search.js',
  './js/render-info.js',
  './js/support.js',
  './assets/logo/fastneat-inverse-2048.png',
  './assets/logo/fastneat-color-2048.png',
  './assets/logo/fastneat-icon-color-2048.png',
  './assets/logo/fastneat-mono-2048.png',
  './assets/logo/favicon.ico',
  './assets/logo/apple-touch-icon.png',
  './assets/logo/icon-192.png',
  './assets/logo/icon-512.png',
  './data/schema.json',
  './data/profile-options.json',
  './data/blocks.json',
  './data/kits.json',
  './data/linux-bases.json',
  './data/i18n.json',
  './data/fichas.windows-modern.json',
  './data/fichas.windows-legacy.json',
  './data/fichas.macos.json',
  './data/fichas.linux.json',
  './data/backup.json',
  './data/hardware.json',
  './data/rescue.json',
  './data/laptop-brands.json',
  './data/software.json',
  './data/drivers.json',
  './data/bios.json',
  './data/smoke-translator.json',
  './data/benchmark.json',
  './data/changelog.json',
  './data/reviews.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        PRECACHE_ASSETS.map((url) => cache.add(url).catch(() => null))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const networkFirst =
    event.request.mode === 'navigate' ||
    /\.(json|html|js|css)$/.test(url.pathname) ||
    url.pathname.endsWith('/');

  if (networkFirst) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() =>
          caches.match(event.request, { ignoreSearch: true })
            .then((cached) => cached || caches.match('./index.html'))
        )
    );
  } else {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        });
      })
    );
  }
});