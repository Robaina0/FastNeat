/* FastNeat — js/search.js
   Buscador global del encabezado (#global-search → #search-results).
   Busca en vivo, sin acentos y en ES+EN a la vez, sobre:
     fichas (4 JSON de fichas), software.json, smoke-translator.json,
     hardware.json (objetivos) y laptop-brands.json (marcas).
   Teclado: «/» enfoca el buscador · ↑ ↓ mueven · Enter abre · Esc cierra.
   Depende de: FN.fichasUI.reveal (render-fichas.js) y FN.info.focus (render-info.js). */
(function () {
  'use strict';
  var FN = window.FN = window.FN || {};
  var U = FN.util;
  var L = function (o) { return FN.i18n.l(o); };

  var TX = {
    es: {
      'se.group.brand': 'Marcas de laptop',
      'se.notapply': 'no aplica a tu sistema actual',
      'se.hidden': 'Esa ficha está oculta por tus filtros actuales (kit, riesgo, escritorio o marca).',
      'se.switched': 'Cambié tu sistema a {os} para mostrar esa ficha.',
      'se.hint': 'Escribe al menos 2 letras.'
    },
    en: {
      'se.group.brand': 'Laptop brands',
      'se.notapply': 'does not apply to your current system',
      'se.hidden': 'That fiche is hidden by your current filters (kit, risk, desktop or brand).',
      'se.switched': 'I switched your system to {os} to show that fiche.',
      'se.hint': 'Type at least 2 letters.'
    }
  };

  function t(key, vars) {
    var s = FN.i18n.t(key);
    if (s === key) {
      var lang = FN.i18n.lang;
      if (TX[lang] && TX[lang][key] !== undefined) s = TX[lang][key];
      else if (TX.es[key] !== undefined) s = TX.es[key];
    }
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
    return s;
  }

  var MAX_PER_GROUP = 6;
  var GROUPS = ['ficha', 'software', 'smoke', 'hardware', 'brand'];

  var input = null, box = null;
  var index = null;
  var shown = [];
  var active = -1;

  /* ---------- Índice ---------- */
  function both(o) {
    if (o === null || o === undefined) return '';
    if (typeof o === 'string') return o;
    if (Array.isArray(o)) return o.join(' ');
    return [o.es, o.en].map(function (x) { return Array.isArray(x) ? x.join(' ') : (x || ''); }).join(' ');
  }

  function build() {
    var out = [];
    var blocks = {};
    ((FN.data.get('blocks') || {}).blocks || []).forEach(function (b) { blocks[b.id] = both(b.title); });

    FN.data.fichas().forEach(function (f) {
      out.push({
        type: 'ficha', id: f.id, ref: f,
        p: U.norm(both(f.title) + ' ' + f.id),
        s: U.norm(both(f.impact) + ' ' + (blocks[f.block_id] || ''))
      });
    });

    var sw = FN.data.get('software') || {};
    var cats = {};
    (sw.categories || []).forEach(function (c) { cats[c.id] = both(c.label); });
    (sw.items || []).forEach(function (x) {
      out.push({
        type: 'software', id: x.id, ref: x,
        p: U.norm(x.name + ' ' + x.id + ' ' + (cats[x.category] || '')),
        s: U.norm(both(x.note) + ' ' + (x.linux_alternatives || []).join(' '))
      });
    });

    var sm = FN.data.get('smoke-translator') || {};
    (sm.entries || []).forEach(function (e) {
      out.push({
        type: 'smoke', id: e.id, ref: e,
        p: U.norm(both(e.claim) + ' ' + both((e.keywords || {}).es) + ' ' + both((e.keywords || {}).en) + ' ' + e.id),
        s: U.norm(both(e.explanation) + ' ' + both(e.alternative))
      });
    });

    var hw = FN.data.get('hardware') || {};
    (hw.goals || []).forEach(function (g) {
      out.push({ type: 'hardware', id: g.id, ref: g, p: U.norm(both(g.label)), s: U.norm(both(g.text)) });
    });

    var lb = FN.data.get('laptop-brands') || {};
    (lb.brands || []).forEach(function (b) {
      out.push({
        type: 'brand', id: b.id, ref: b,
        p: U.norm(b.label + ' ' + b.id + ' ' + (b.factory_software || []).join(' ')),
        s: U.norm(both(b.note))
      });
    });
    return out;
  }

  function score(it, toks) {
    var all = it.p + ' ' + it.s;
    var sc = 0;
    for (var i = 0; i < toks.length; i++) {
      var pos = it.p.indexOf(toks[i]);
      if (pos >= 0) sc += pos === 0 ? 4 : 3;
      else if (all.indexOf(toks[i]) >= 0) sc += 1;
      else return 0;
    }
    return sc;
  }

  function titleOf(it) {
    var r = it.ref;
    if (it.type === 'ficha') return L(r.title) || r.id;
    if (it.type === 'software') return r.name;
    if (it.type === 'smoke') return L(r.claim);
    if (it.type === 'hardware') return L(r.label);
    return r.label;
  }

  function osLabel(id) {
    var out = id;
    ((FN.data.get('profile-options') || {}).os || []).forEach(function (o) { if (o.id === id) out = L(o.label) || id; });
    return out;
  }

  function subOf(it) {
    var r = it.ref, bits = [];
    if (it.type === 'ficha') {
      bits.push(t('risk.' + r.risk));
      bits.push((r.os || []).slice(0, 3).map(osLabel).join(', ') + ((r.os || []).length > 3 ? '…' : ''));
      if ((r.os || []).indexOf(FN.state.os) < 0) bits.push(t('se.notapply'));
    } else if (it.type === 'software') {
      var cat = '';
      (((FN.data.get('software') || {}).categories) || []).forEach(function (c) { if (c.id === r.category) cat = L(c.label); });
      bits.push(cat);
      if (r.note) bits.push(String(L(r.note)).slice(0, 70));
    } else if (it.type === 'smoke') {
      var v = ((FN.data.get('smoke-translator') || {}).verdicts || {})[r.verdict];
      bits.push(L(v) || r.verdict);
    } else if (it.type === 'hardware') {
      bits.push(t('hw.goal.title'));
    } else if (it.type === 'brand') {
      bits.push((r.factory_software || []).join(', '));
    }
    return bits.filter(Boolean).join(' · ');
  }

  /* ---------- Acciones al elegir ---------- */
  function tryReveal(id) {
    if (FN.fichasUI && FN.fichasUI.reveal(id)) return;
    FN.setState({ mode: 'ambos', kit: null, safeOnly: false });
    if (!(FN.fichasUI && FN.fichasUI.reveal(id))) U.toast(t('se.hidden'));
  }

  function openFicha(f) {
    if (f.os && f.os.length && f.os.indexOf(FN.state.os) < 0) {
      FN.setState({ os: f.os[0] });
      U.toast(t('se.switched', { os: osLabel(f.os[0]) }));
    }
    FN.showView('builder');
    var go = function () { tryReveal(f.id); };
    if (window.requestAnimationFrame) requestAnimationFrame(go);
    else setTimeout(go, 0);
  }

  function choose(it) {
    close();
    if (it.type === 'ficha') openFicha(it.ref);
    else if (it.type === 'brand') {
      FN.setState({ device: 'laptop', brand: it.id });
      FN.showView('software');
      var scrollBrand = function () {
        var n = U.$('#mount-laptops');
        var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (n && n.scrollIntoView) n.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' });
      };
      if (window.requestAnimationFrame) requestAnimationFrame(scrollBrand);
      else setTimeout(scrollBrand, 0);
    } else if (FN.info && FN.info.focus) {
      if (FN.ensureAllData) FN.ensureAllData().then(function () { FN.info.focus(it.type, it.id); });
      else FN.info.focus(it.type, it.id);
    }
  }

  /* ---------- Interfaz ---------- */
  function close() {
    if (!box) return;
    box.hidden = true;
    active = -1;
    if (input) {
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
    }
  }

  function setActive(n) {
    var nodes = U.$$('.search-item', box);
    if (!nodes.length) return;
    active = (n + nodes.length) % nodes.length;
    nodes.forEach(function (a, i) {
      var on = i === active;
      a.setAttribute('aria-selected', String(on));
      if (on) {
        a.classList.add('is-active');
        input.setAttribute('aria-activedescendant', a.id);
      } else {
        a.classList.remove('is-active');
      }
    });
    if (nodes[active].scrollIntoView) nodes[active].scrollIntoView({ block: 'nearest' });
  }

  function run() {
    var raw = input.value.trim();
    var q = U.norm(raw);
    U.clear(box);
    active = -1;
    shown = [];
    input.removeAttribute('aria-activedescendant');
    if (q.length < 2) { close(); return; }
    if (!index) index = build();

    var toks = q.split(/\s+/).filter(Boolean);
    var scored = [];
    index.forEach(function (it) {
      var sc = score(it, toks);
      if (sc > 0) scored.push({ it: it, sc: sc, title: titleOf(it) });
    });
    scored.sort(function (a, b) { return b.sc - a.sc || String(a.title).localeCompare(String(b.title)); });

    var any = false;
    GROUPS.forEach(function (g) {
      var list = scored.filter(function (x) { return x.it.type === g; }).slice(0, MAX_PER_GROUP);
      if (!list.length) return;
      any = true;
      var label = t(g === 'brand' ? 'se.group.brand' : 'search.group.' + g);
      var group = U.el('div', { class: 'search-group', role: 'group', 'aria-label': label }, U.el('h3', { text: label }));
      list.forEach(function (x) {
        shown.push(x.it);
        group.appendChild(U.el('a', {
          id: 'sr-' + x.it.type + '-' + x.it.id,
          class: 'search-item', href: '#', role: 'option', tabindex: '-1', 'aria-selected': 'false',
          onclick: function (e) { e.preventDefault(); choose(x.it); }
        }, U.el('span', { text: x.title }), U.el('small', { text: subOf(x.it) })));
      });
      box.appendChild(group);
    });

    if (!any) box.appendChild(U.el('div', { class: 'search-empty', text: t('search.empty', { q: raw }) }));
    box.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function init() {
    input = U.$('#global-search');
    box = U.$('#search-results');
    if (!input || !box) return;

    box.setAttribute('role', 'listbox');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', 'search-results');

    input.addEventListener('input', U.debounce(run, 80));
    input.addEventListener('focus', function () {
      if (FN.ensureAllData) FN.ensureAllData();
      if (U.norm(input.value.trim()).length >= 2) run();
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (box.hidden) run(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        if (box.hidden) run();
        var i = active >= 0 ? active : 0;
        if (shown[i]) choose(shown[i]);
      } else if (e.key === 'Escape') { close(); input.blur(); }
    });

    document.addEventListener('click', function (e) {
      if (!box.hidden && e.target !== input && !box.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = (e.target && e.target.tagName) || '';
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
      if (FN.modal && FN.modal.isOpen()) return;
      e.preventDefault();
      input.focus();
      input.select();
    });

    FN.on('data:all', function () {
      index = null;
      if (input && box && !box.hidden && U.norm(input.value.trim()).length >= 2) run();
    });
  }

  function render() {
    if (input && box && !box.hidden) run();
  }

  FN.register('search', { init: init, render: render });
})();