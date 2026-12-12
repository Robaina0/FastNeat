/* FastNeat — sw.js
   Service Worker: la web completa funciona sin conexión y actualiza limpio en GitHub Pages. */
'use strict';

let CFG = {};
try {
  importScripts('./config.js');
  CFG = self.FN_CONFIG || {};
} catch (e) {
  CFG = {};
}

const CACHE_NAME = 'fastneat-v4-' + (CFG.version || '0.1.0');
const NETWORK_TIMEOUT_MS = 2500;

const DATA_PATH = CFG.dataPath || 'data/';
const DATA_FILES = (CFG.dataFiles && CFG.dataFiles.length) ? CFG.dataFiles : [
  'schema.json', 'profile-options.json', 'blocks.json', 'kits.json',
  'fichas.windows-modern.json', 'fichas.windows-legacy.json', 'fichas.linux.json', 'fichas.macos.json',
  'linux-bases.json', 'backup.json', 'hardware.json', 'rescue.json',
  'laptop-brands.json', 'software.json', 'drivers.json', 'bios.json',
  'smoke-translator.json', 'benchmark.json', 'changelog.json', 'i18n.json', 'reviews.json'
];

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
  './assets/logo/fastneat-inverse-64.png',
  './assets/logo/favicon.ico',
  './assets/logo/apple-touch-icon.png',
  './assets/logo/icon-192.png',
  './assets/logo/icon-512.png'
].concat(DATA_FILES.map((f) => './' + DATA_PATH + f));

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        PRECACHE_ASSETS.map((url) =>
          fetch(new Request(url, { cache: 'reload' }))
            .then((res) => (res && res.ok && !res.redirected ? cache.put(url, res) : null))
            .catch(() => null)
        )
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

function cacheKeyFor(request, url) {
  if (request.mode === 'navigate') return url.origin + url.pathname;
  return request;
}

function cachedOrIndex(request, cacheKey) {
  return caches.match(cacheKey, { ignoreSearch: true }).then((cached) => {
    if (cached) return cached;
    if (request.mode !== 'navigate') return undefined;
    return caches.match('./index.html').then((idx) => idx || caches.match('./'));
  });
}

function networkFirst(event, request, url) {
  const cacheKey = cacheKeyFor(request, url);
  const netReq = request.mode === 'navigate'
    ? request
    : new Request(request, { cache: 'no-cache' });

  return new Promise((resolve) => {
    let settled = false;
    const finish = (response) => {
      if (settled) return;
      settled = true;
      resolve(response || Response.error());
    };

    const timer = setTimeout(() => {
      cachedOrIndex(request, cacheKey).then((cached) => {
        if (cached) finish(cached);
      });
    }, NETWORK_TIMEOUT_MS);

    fetch(netReq)
      .then((response) => {
        clearTimeout(timer);
        if (response && response.ok && !response.redirected) {
          const copy = response.clone();
          const putP = caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
          if (event.waitUntil) event.waitUntil(putP);
          finish(response);
          return;
        }
        if (response && response.status >= 500) {
          cachedOrIndex(request, cacheKey).then((cached) => finish(cached || response));
          return;
        }
        finish(response);
      })
      .catch(() => {
        clearTimeout(timer);
        cachedOrIndex(request, cacheKey).then(finish);
      });
  });
}

function cacheFirst(event, request) {
  return caches.match(request).then((cached) => {
    if (cached) return cached;
    return fetch(request)
      .then((response) => {
        if (response && response.ok && !response.redirected) {
          const copy = response.clone();
          const putP = caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          if (event.waitUntil) event.waitUntil(putP);
        }
        return response;
      })
      .catch(() => Response.error());
  });
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isCodeOrData =
    event.request.mode === 'navigate' ||
    /\.(json|html|js|css)$/i.test(url.pathname) ||
    url.pathname.endsWith('/');

  event.respondWith(
    isCodeOrData
      ? networkFirst(event, event.request, url)
      : cacheFirst(event, event.request)
  );
});