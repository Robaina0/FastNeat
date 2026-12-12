/* FastNeat — js/app.js
   Arranque, utilidades, estado, navegación, hero, pie, estado online/offline y Service Worker.
   Carga módulos JS en paralelo y JSONs en dos fases (críticos de vista inicial + resto diferido). */
(function () {
  'use strict';
  var FN = window.FN = window.FN || {};
  var CFG = window.FN_CONFIG || {};
  var t = function (k, v) { return FN.i18n.t(k, v); };

  /* ---------- Eventos ---------- */
  FN.on = function (name, cb) {
    document.addEventListener('fn:' + name, function (e) { cb(e.detail); });
  };
  FN.emit = function (name, detail) {
    document.dispatchEvent(new CustomEvent('fn:' + name, { detail: detail }));
  };

  /* ---------- Íconos de SO (sprite #ico-windows, #ico-linux, #ico-macos) ---------- */
  FN.osIcon = function (os) {
    var s = String(os || '').toLowerCase();
    var id = s.indexOf('windows') === 0 ? 'ico-windows'
      : (s.indexOf('linux') === 0 ? 'ico-linux'
      : (s.indexOf('macos') === 0 ? 'ico-macos' : ''));
    if (!id || !document.createElementNS) return null;
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'os-ico');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  };

  /* ---------- Utilidades ---------- */
  var U = FN.util = {};
  U.$ = function (s, r) { return (r || document).querySelector(s); };
  U.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  U.safeUrl = function (u) {
    if (!u || typeof u !== 'string') return '';
    u = u.trim();
    var m = /^([a-z][a-z0-9+.\-]*):/i.exec(u);
    if (m && ['http', 'https', 'mailto'].indexOf(m[1].toLowerCase()) < 0) return '';
    return u;
  };

  U.append = function (node, kids) {
    kids.forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) U.append(node, c);
      else if (c.nodeType) node.appendChild(c);
      else node.appendChild(document.createTextNode(String(c)));
    });
    return node;
  };

  /* Crea nodos sin innerHTML: los textos de los JSON nunca se interpretan como HTML. */
  U.el = function (tag, attrs) {
    var n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'dataset') Object.keys(v).forEach(function (d) { n.dataset[d] = v[d]; });
        else if (k.indexOf('on') === 0 && typeof v === 'function') n.addEventListener(k.slice(2), v);
        else if (k === 'href' || k === 'src') { var s = U.safeUrl(v); if (s) n.setAttribute(k, s); }
        else if (v === true) n.setAttribute(k, '');
        else n.setAttribute(k, v);
      });
    }
    U.append(n, Array.prototype.slice.call(arguments, 2));
    return n;
  };

  U.clear = function (n) { while (n.firstChild) n.removeChild(n.firstChild); return n; };

  U.norm = function (s) {
    s = String(s === null || s === undefined ? '' : s).toLowerCase();
    return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s;
  };

  U.debounce = function (fn, ms) {
    var id;
    return function () {
      var a = arguments, self = this;
      clearTimeout(id);
      id = setTimeout(function () { fn.apply(self, a); }, ms);
    };
  };

  U.copy = function (text) {
    return new Promise(function (resolve) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { resolve(true); }, function () { resolve(fallback()); });
      } else resolve(fallback());
    });
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }
  };

  U.copyButton = function (getText, cls) {
    var b = U.el('button', { type: 'button', class: cls || 'btn btn-sm', text: t('common.copy') });
    b.addEventListener('click', function () {
      U.copy(String(getText())).then(function (ok) {
        b.textContent = t(ok ? 'common.copied' : 'common.copy');
        setTimeout(function () { b.textContent = t('common.copy'); }, 1500);
      });
    });
    return b;
  };

  U.download = function (name, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  };

  var toastTimer;
  U.toast = function (msg) {
    var n = U.$('#toast');
    if (!n) return;
    n.textContent = msg;
    n.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { n.hidden = true; }, 2600);
  };

  /* ---------- Modal con trampa de foco ---------- */
  FN.modal = (function () {
    var overlay = null, lastFocus = null;
    var BG_SEL = '.site-header, #main, .site-footer';

    function setBgHidden(hide) {
      U.$$(BG_SEL).forEach(function (el) {
        if (hide) {
          el.setAttribute('aria-hidden', 'true');
          if ('inert' in el) el.inert = true;
        } else {
          el.removeAttribute('aria-hidden');
          if ('inert' in el) el.inert = false;
        }
      });
    }

    function close() {
      if (!overlay) return;
      document.body.removeChild(overlay);
      overlay = null;
      document.body.style.overflow = '';
      setBgHidden(false);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function open(title, body) {
      close();
      lastFocus = document.activeElement;
      overlay = U.el('div', { class: 'modal-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        U.el('div', { class: 'modal' },
          U.el('div', { class: 'modal-head' },
            U.el('h2', { text: title }),
            U.el('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: t('common.close'), onclick: close })),
          U.el('div', { class: 'modal-body' }, body)));
      overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(); });
      document.body.appendChild(overlay);
      document.body.style.overflow = 'hidden';
      setBgHidden(true);
      var first = overlay.querySelector('button');
      if (first) first.focus();
    }

    document.addEventListener('keydown', function (e) {
      if (!overlay) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab') {
        var focusables = overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    return { open: open, close: close, isOpen: function () { return !!overlay; } };
  })();

  /* ---------- Estado ---------- */
  FN.state = {
    os: 'windows-11', mode: 'ambos', device: 'desktop', brand: null,
    cpuClass: null, gpu: null, ramCapacity: null, ramGeneration: null, ramChannel: null,
    storage: null, uptime: null, linuxBase: null, de: null, distro: null,
    macChip: null, macMemory: null, macVersion: null,
    safeOnly: false, kit: null, selection: []
  };

  FN.setState = function (patch) {
    Object.keys(patch).forEach(function (k) { FN.state[k] = patch[k]; });
    FN.emit('state:change', { patch: patch, state: FN.state });
  };

  function applyParams() {
    try {
      var p = new URLSearchParams(location.search);
      var up = CFG.urlParams || {};
      var po = FN.data.get('profile-options') || {};
      var patch = {};
      var os = p.get(up.os || 'os');
      var mode = p.get(up.mode || 'mode');
      var sel = p.get(up.selection || 'sel');
      if (os && (po.os || []).some(function (o) { return o.id === os; })) patch.os = os;
      if (mode && (po.modes || []).some(function (m) { return m.id === mode; })) patch.mode = mode;
      if (sel) patch.selection = sel.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      Object.keys(patch).forEach(function (k) { FN.state[k] = patch[k]; });
    } catch (e) { /* sin parámetros */ }
  }

  /* ---------- Navegación por secciones (hash #builder, #hardware, ..., y #ficha-*) ---------- */
  var VIEWS = ['builder', 'hardware', 'inspection', 'software', 'post', 'reviews'];
  var currentView = null;

  function show(view, scrollTop, silent) {
    if (view === currentView) return;
    currentView = view;
    U.$$('.view').forEach(function (s) { s.hidden = s.getAttribute('data-view') !== view; });
    U.$$('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === view) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (scrollTop) window.scrollTo(0, 0);
    if (!silent) FN.emit('view:change', { view: view });
  }

  function revealHashFicha(h) {
    if (!/^ficha-/.test(h)) return;
    var id = h.slice(6);
    var f = null;
    FN.data.fichas().some(function (x) { if (x.id === id) { f = x; return true; } return false; });
    if (!f) return;
    if (f.os && f.os.length && f.os.indexOf(FN.state.os) < 0) FN.setState({ os: f.os[0] });
    if (FN.fichasUI && FN.fichasUI.reveal) {
      if (!FN.fichasUI.reveal(id)) {
        FN.setState({ mode: 'ambos', kit: null, safeOnly: false });
        FN.fichasUI.reveal(id);
      }
    }
  }

  function route(first) {
    var h = (location.hash || '').replace(/^#/, '');
    if (VIEWS.indexOf(h) >= 0) show(h, !first, false);
    else if (/^ficha-/.test(h)) {
      show('builder', false, false);
      if (!first) revealHashFicha(h);
    } else if (!currentView) {
      var dv = (document.body && document.body.getAttribute('data-default-view')) || 'builder';
      show(VIEWS.indexOf(dv) >= 0 ? dv : 'builder', false, false);
    }
  }

  FN.showView = function (v) {
    if (VIEWS.indexOf(v) < 0) return;
    if (location.hash === '#' + v) show(v, true, false);
    else location.hash = v;
  };
  FN.currentView = function () { return currentView; };

  /* ---------- Hero: objetivo ---------- */
  function renderHero() {
    var box = U.$('#goal-options');
    if (!box) return;
    var po = FN.data.get('profile-options');
    var modes = (po && po.modes) || [{ id: 'rendimiento' }, { id: 'estetica' }, { id: 'ambos' }];
    var hasTranslations = t('header.opt.ambos.title') !== 'header.opt.ambos.title';

    if (!hasTranslations && box.children.length === modes.length) {
      modes.forEach(function (m, i) {
        var btn = box.children[i];
        var active = FN.state.mode === m.id;
        btn.className = 'goal' + (active ? ' is-active' : '');
        btn.setAttribute('aria-pressed', String(active));
        btn.onclick = function () { FN.setState({ mode: m.id }); };
      });
      return;
    }

    U.clear(box);
    modes.forEach(function (m) {
      var active = FN.state.mode === m.id;
      box.appendChild(U.el('button', {
        type: 'button', class: 'goal' + (active ? ' is-active' : ''), 'aria-pressed': String(active),
        onclick: function () { FN.setState({ mode: m.id }); }
      },
        U.el('strong', { text: t('header.opt.' + m.id + '.title') }),
        U.el('span', { text: t('header.opt.' + m.id + '.desc') })));
    });
  }
  FN.on('state:change', function (d) { if (d.patch && 'mode' in d.patch) renderHero(); });

  /* ---------- Pie y enlaces ---------- */
  function setLink(id, url) {
    var a = U.$('#' + id);
    if (!a) return;
    var safe = U.safeUrl(url);
    if (safe) {
      a.setAttribute('href', safe);
      if (/^https?:/i.test(safe)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); }
      a.hidden = false;
    } else a.hidden = true;
    var li = a.parentNode;
    if (li && li.tagName === 'LI') li.hidden = a.hidden;
  }

  function setupLinks() {
    var gh = CFG.github || {};
    var dc = CFG.discord || {};
    var repo = gh.url || '';
    setLink('link-discord', dc.invite);
    setLink('link-github', repo);
    setLink('f-discord', dc.invite);
    setLink('f-github', repo);
    setLink('f-issues', gh.issuesNew);
    setLink('f-coffee', CFG.buyMeACoffee);
    setLink('f-email', CFG.reportEmail ? 'mailto:' + CFG.reportEmail : '');
    setLink('f-license', repo ? repo + '/blob/HEAD/LICENSE' : '');
    setLink('f-readme', repo ? repo + '/blob/HEAD/README.md' : '');
    var v = U.$('#f-version');
    if (v) v.textContent = 'FastNeat v' + (CFG.version || '');
  }

  /* ---------- Online / Offline ---------- */
  function updateNet() {
    var on = navigator.onLine !== false;
    var n = U.$('#net-status');
    if (!n) return;
    n.className = 'net ' + (on ? 'is-online' : 'is-offline');
    n.querySelector('.net-text').textContent = t(on ? 'status.online' : 'status.offline');
    n.title = on ? '' : t('common.offline');
  }

  /* ---------- Idioma ---------- */
  function syncLangButtons() {
    U.$$('[data-lang-btn]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang-btn') === FN.i18n.lang));
    });
  }

  /* ---------- Errores de carga ---------- */
  function reportErrors() {
    var box = U.$('#app-error');
    if (!box || !FN.data.errors.length) return;
    U.clear(box);
    box.appendChild(U.el('strong', { text: t('error.data') }));
    box.appendChild(U.el('ul', null, FN.data.errors.map(function (e) {
      return U.el('li', { text: e.file + ' (' + e.message + ')' });
    })));
    box.hidden = false;
  }

  /* ---------- Módulos ---------- */
  var PAGE = (document.body && document.body.getAttribute('data-page')) || 'main';
  var MODULE_LIST = PAGE === '404'
    ? []
    : (PAGE === 'reviews'
      ? ['search', 'support']
      : ['profile', 'linux-tokens', 'render-fichas', 'search', 'render-info', 'support']);
  FN.modules = {};
  FN.register = function (name, mod) { FN.modules[name] = mod; };

  function loadScript(src) {
    return new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = function () { resolve(true); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
    });
  }

  function loadModules() {
    if (!MODULE_LIST.length) return Promise.resolve([]);
    return Promise.all(MODULE_LIST.map(function (name) {
      return loadScript('./js/' + name + '.js');
    }));
  }

  function safeCall(name, fn) {
    var mod = FN.modules[name];
    if (!mod || typeof mod[fn] !== 'function') return;
    try { mod[fn](); } catch (e) {
      if (window.console) console.error('[FastNeat] módulo "' + name + '" (' + fn + '):', e);
    }
  }

  /* ---------- Service Worker ---------- */
  function registerSW() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    var hadController = !!navigator.serviceWorker.controller;
    var notifiedUpdate = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || notifiedUpdate) return;
      notifiedUpdate = true;
      U.toast(t('sw.updated'));
    });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
      if (reg.waiting && hadController) U.toast(t('sw.ready'));
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            U.toast(t('sw.ready'));
          }
        });
      });
      if (reg.update) reg.update().catch(function () {});
    }).catch(function (e) {
      if (window.console) console.warn('[FastNeat] Service Worker no registrado:', e);
    });
  }

  function fichaFileForOs(os) {
    if (os === 'linux') return 'fichas.linux.json';
    if (os && os.indexOf('macos') === 0) return 'fichas.macos.json';
    if (os && /^windows-(xp|7|8)/.test(os)) return 'fichas.windows-legacy.json';
    return 'fichas.windows-modern.json';
  }

  /* ---------- Arranque ---------- */
  function boot() {
    FN.i18n.init();
    syncLangButtons();
    updateNet();
    setupLinks();

    U.$$('[data-lang-btn]').forEach(function (b) {
      b.addEventListener('click', function () { FN.i18n.set(b.getAttribute('data-lang-btn')); });
    });
    window.addEventListener('online', updateNet);
    window.addEventListener('offline', updateNet);
    if (PAGE === 'main') window.addEventListener('hashchange', function () { route(false); });

    var initHash = (location.hash || '').replace(/^#/, '');
    if (PAGE === 'main') {
      if (VIEWS.indexOf(initHash) >= 0) show(initHash, false, true);
      else {
        var dv = (document.body && document.body.getAttribute('data-default-view')) || 'builder';
        show(VIEWS.indexOf(dv) >= 0 ? dv : 'builder', false, true);
      }
    }

    var urlP;
    try { urlP = new URLSearchParams(location.search); } catch (e) { urlP = null; }
    var up = CFG.urlParams || {};
    var initOs = (urlP && urlP.get(up.os || 'os')) || FN.state.os;
    var hasSel = !!(urlP && urlP.get(up.selection || 'sel'));
    var skipDeferred = PAGE === 'reviews' || PAGE === '404';
    var needAllNow = PAGE === 'main' &&
      ((VIEWS.indexOf(initHash) >= 0 && initHash !== 'builder') || /^ficha-/.test(initHash) || hasSel);

    var critical = PAGE === '404'
      ? ['i18n.json']
      : (PAGE === 'reviews'
        ? ['i18n.json', 'reviews.json'].concat(FN.data.FICHA_FILES || [])
        : (needAllNow ? (CFG.dataFiles || []) : [
            'i18n.json', 'profile-options.json', 'blocks.json', 'kits.json',
            'backup.json', 'linux-bases.json', fichaFileForOs(initOs)
          ]));

    var modsP = loadModules();
    var critP = FN.data.loadAll(critical);
    var i18nDone = FN.data.load('i18n.json').then(function (json) {
      if (json) FN.i18n.setDict(json);
      FN.i18n.apply();
      updateNet();
    });

    FN.on('lang:change', function () {
      syncLangButtons();
      updateNet();
      renderHero();
      MODULE_LIST.forEach(function (n) { safeCall(n, 'render'); });
    });

    var restPromise = null;
    function loadRest() {
      if (needAllNow || skipDeferred) return Promise.resolve();
      if (restPromise) return restPromise;
      restPromise = FN.data.loadAll(CFG.dataFiles || []).then(function () {
        reportErrors();
        FN.data.validate();
        FN.emit('data:all', {});
        safeCall('render-info', 'render');
        safeCall('support', 'render');
        safeCall('search', 'render');
      });
      return restPromise;
    }
    FN.ensureAllData = loadRest;

    if (PAGE === 'main') {
      FN.on('view:change', function (d) {
        if (d && d.view !== 'builder') loadRest();
      });
      FN.on('state:change', function (d) {
        if (d && d.patch && 'os' in d.patch) loadRest();
      });
    }

    return Promise.all([critP, i18nDone, modsP]).then(function () {
      reportErrors();
      if (PAGE === 'main') {
        applyParams();
        renderHero();
      }
      if (needAllNow) FN.data.validate();

      MODULE_LIST.forEach(function (n) { safeCall(n, 'init'); });
      MODULE_LIST.forEach(function (n) {
        if (PAGE === 'main' && !needAllNow && n === 'render-info') return;
        safeCall(n, 'render');
      });

      if (PAGE === 'main' && /^ficha-/.test(initHash)) revealHashFicha(initHash);
      registerSW();
      FN.emit('ready', {});

      if (PAGE === 'main' && !needAllNow) {
        var sched = window.requestIdleCallback || function (cb) { return setTimeout(cb, 1); };
        sched(function () { loadRest(); });
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();