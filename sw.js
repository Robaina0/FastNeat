/* FastNeat — sw.js
   Service Worker: la web completa funciona sin conexión.
   - Precachea la app, los scripts, los logos y TODOS los JSON de data/.
     La lista de JSON se lee de config.js (dataFiles): si agregas uno allí, se cachea solo.
   - Código y datos (.html .js .css .json): "red primero" con 4 s de espera; si la red
     tarda o falla, sirve la copia guardada. Así los cambios nuevos llegan en cuanto hay conexión.
   - Imágenes y demás: "caché primero".
   Al publicar cambios, sube el número de CACHE_NAME para que todos descarguen la versión nueva. */
'use strict';

const CACHE_NAME = 'fastneat-v3';
const NETWORK_TIMEOUT_MS = 4000;

let CFG = {};
try {
  importScripts('./config.js');
  CFG = self.FN_CONFIG || {};
} catch (e) {
  CFG = {};
}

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
  './assets/logo/fastneat-inverse-2048.png',
  './assets/logo/fastneat-color-2048.png',
  './assets/logo/fastneat-icon-color-2048.png',
  './assets/logo/fastneat-mono-2048.png',
  './assets/logo/favicon.ico',
  './assets/logo/apple-touch-icon.png',
  './assets/logo/icon-192.png',
  './assets/logo/icon-512.png'
].concat(DATA_FILES.map((f) => './' + DATA_PATH + f));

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

function cachedOrIndex(request) {
  return caches.match(request, { ignoreSearch: true }).then((cached) => {
    if (cached) return cached;
    return request.mode === 'navigate' ? caches.match('./index.html') : undefined;
  });
}

function networkFirst(request) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (response) => {
      if (settled) return;
      settled = true;
      resolve(response || Response.error());
    };

    const timer = setTimeout(() => {
      cachedOrIndex(request).then((cached) => { if (cached) finish(cached); });
    }, NETWORK_TIMEOUT_MS);

    fetch(request)
      .then((response) => {
        clearTimeout(timer);
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        finish(response);
      })
      .catch(() => {
        clearTimeout(timer);
        cachedOrIndex(request).then(finish);
      });
  });
}

function cacheFirst(request) {
  return caches.match(request).then((cached) => {
    if (cached) return cached;
    return fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    });
  });
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isCodeOrData =
    event.request.mode === 'navigate' ||
    /\.(json|html|js|css)$/.test(url.pathname) ||
    url.pathname.endsWith('/');

  event.respondWith(isCodeOrData ? networkFirst(event.request) : cacheFirst(event.request));
});
