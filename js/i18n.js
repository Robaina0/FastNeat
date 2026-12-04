/* FastNeat — js/i18n.js
   Idioma ES/EN. Lee data/i18n.json (claves planas "nav.builder", etc.).
   FALLBACK cubre textos nuevos que todavía no están en i18n.json. */
(function () {
  'use strict';
  var FN = window.FN = window.FN || {};
  var CFG = window.FN_CONFIG || {};
  var KEY = (CFG.storageKeys && CFG.storageKeys.lang) || 'fn.lang';
  var SUPPORTED = ['es', 'en'];

  var FALLBACK = {
    es: {
      'skip': 'Saltar al contenido',
      'nav.label': 'Secciones',
      'search.label': 'Buscar en FastNeat',
      'search.placeholder': 'Buscar fichas, software, trucos o hardware…',
      'search.empty': 'Sin resultados para «{q}».',
      'search.group.ficha': 'Fichas',
      'search.group.software': 'Software',
      'search.group.smoke': 'Traductor de Humo',
      'search.group.hardware': 'Hardware',
      'status.online': 'En línea',
      'status.offline': 'Modo Offline activo',
      'footer.link.issues': 'Reportar error',
      'footer.link.email': 'Correo',
      'footer.link.paypal': 'PayPal',
      'footer.link.license': 'Licencia MIT',
      'footer.link.readme': 'README',
      'footer.opensource': 'Código abierto (MIT). Sin telemetría ni analítica; tus ajustes se guardan solo en tu navegador.',
      'error.data': 'No se pudieron cargar estos datos. Si abriste index.html con doble clic (file://), el navegador lo bloquea: usa un servidor local o GitHub Pages.'
    },
    en: {
      'skip': 'Skip to content',
      'nav.label': 'Sections',
      'search.label': 'Search FastNeat',
      'search.placeholder': 'Search fichas, software, tricks or hardware…',
      'search.empty': 'No results for «{q}».',
      'search.group.ficha': 'Fichas',
      'search.group.software': 'Software',
      'search.group.smoke': 'Smoke Translator',
      'search.group.hardware': 'Hardware',
      'status.online': 'Online',
      'status.offline': 'Offline mode active',
      'footer.link.issues': 'Report a bug',
      'footer.link.email': 'Email',
      'footer.link.paypal': 'PayPal',
      'footer.link.license': 'MIT License',
      'footer.link.readme': 'README',
      'footer.opensource': 'Open source (MIT). No telemetry or analytics; your settings stay in your browser only.',
      'error.data': 'These data files could not be loaded. If you opened index.html by double-click (file://), the browser blocks it: use a local server or GitHub Pages.'
    }
  };

  var dict = { es: {}, en: {} };
  var lang = CFG.defaultLang || 'es';

  function store(get, val) {
    try {
      if (get) return localStorage.getItem(KEY);
      localStorage.setItem(KEY, val);
    } catch (e) { /* almacenamiento bloqueado */ }
    return null;
  }

  function fromUrl() {
    try {
      var p = new URLSearchParams(location.search).get((CFG.urlParams && CFG.urlParams.lang) || 'lang');
      return SUPPORTED.indexOf(p) >= 0 ? p : null;
    } catch (e) { return null; }
  }

  function t(key, vars) {
    var s;
    if (dict[lang] && dict[lang][key] !== undefined) s = dict[lang][key];
    else if (FALLBACK[lang] && FALLBACK[lang][key] !== undefined) s = FALLBACK[lang][key];
    else if (dict.es && dict.es[key] !== undefined) s = dict.es[key];
    else if (FALLBACK.es[key] !== undefined) s = FALLBACK.es[key];
    if (s === undefined) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
    return s;
  }

  /* Elige el idioma de un objeto {es, en}. Si es string, lo devuelve igual. */
  function l(obj) {
    if (obj === null || obj === undefined) return '';
    if (typeof obj === 'string') return obj;
    if (obj[lang] !== undefined) return obj[lang];
    return obj.es !== undefined ? obj.es : (obj.en !== undefined ? obj.en : '');
  }

  function apply(root) {
    root = root || document;
    Array.prototype.forEach.call(root.querySelectorAll('[data-i18n]'), function (n) {
      n.textContent = t(n.getAttribute('data-i18n'));
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-i18n-attr]'), function (n) {
      n.getAttribute('data-i18n-attr').split(',').forEach(function (pair) {
        var i = pair.indexOf(':');
        if (i < 0) return;
        n.setAttribute(pair.slice(0, i).trim(), t(pair.slice(i + 1).trim()));
      });
    });
    if (root === document) {
      document.title = t('meta.title');
      var m = document.querySelector('meta[name="description"]');
      if (m) m.setAttribute('content', t('meta.description'));
    }
  }

  function init() {
    var saved = store(true);
    lang = fromUrl() || (SUPPORTED.indexOf(saved) >= 0 ? saved : null) || CFG.defaultLang || 'es';
    document.documentElement.lang = lang;
    apply();
  }

  function set(next) {
    if (SUPPORTED.indexOf(next) < 0 || next === lang) return;
    lang = next;
    store(false, next);
    document.documentElement.lang = lang;
    apply();
    if (FN.emit) FN.emit('lang:change', { lang: lang });
  }

  function setDict(json) {
    if (json && typeof json === 'object') {
      dict.es = json.es || {};
      dict.en = json.en || {};
    }
  }

  FN.i18n = {
    t: t, l: l, apply: apply, init: init, set: set, setDict: setDict,
    get lang() { return lang; }
  };
})();