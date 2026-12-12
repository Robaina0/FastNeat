/* FastNeat — js/support.js
   Etapa C · Tanda 2. Todo lo que sale de config.js hacia la interfaz:
     #fn-sponsor-slot  patrocinio limpio (propio / Ghost Ads / Zerocost / Carbon / EthicalAds)
     #mount-support    apoyo y comunidad (Buy Me a Coffee, Discord, GitHub, correo, nota de afiliados)
     #mount-reviews    formulario de valoración + lista de reportes de data/reviews.json
     #mount-ai         asistente conectado al Cloudflare Worker (solo si CFG.workerUrl no está vacío)
   Funciona en index.html y en valoraciones.html (body[data-page="reviews"]).

   CONTRATO CON worker.js (Fase 3):
     POST  CFG.workerUrl   Content-Type: application/json
       { message: string, lang: "es"|"en", profile: {os, device, brand, cpuClass, gpu, ramCapacity,
         ramGeneration, ramChannel, storage, linuxBase, de, distro, macChip, macMemory, macVersion, mode},
         history: [{role: "user"|"assistant", text: string}] }
     Respuesta JSON:
       { reply: string, ficha_ids: [string], warnings: [string | {es,en}] }
   Los ficha_ids se validan aquí contra las fichas reales: lo que no exista se descarta. */
(function () {
  'use strict';
  var FN = window.FN = window.FN || {};
  var CFG = window.FN_CONFIG || {};
  var U = FN.util;
  var L = function (o) { return FN.i18n.l(o); };
  var PAGE = (document.body && document.body.getAttribute('data-page')) || 'main';

  /* ====================================================================
     Textos propios
     ==================================================================== */
  var TX = {
    es: {
      'su.title': 'Apoyo y comunidad',
      'su.text': 'FastNeat es gratis, de código abierto y sin anuncios invasivos. Si te sirvió, puedes apoyar el proyecto o sumarte a la comunidad.',
      'su.aff.title': 'Transparencia con enlaces de afiliado',
      'su.aff.note': 'Los enlaces marcados como afiliado pueden darle una comisión a FastNeat sin costo extra para ti. Antes de comprar, verifica que el vendedor envíe a Paraguay o a tu país de Latinoamérica, y revisa costos de envío internacional e impuestos de importación.',
      'su.sponsor.advertise': 'Anúnciate aquí',
      'su.back': '← Volver al inicio',
      'su.choose': 'Elige…',
      'su.rev.page': 'Valoraciones — FastNeat',
      'su.rev.applied.ph': 'Ej.: plan de energía, programas de inicio…',
      'su.rev.note': 'Tu valoración no se publica sola: se envía por el canal que elijas y se agrega a esta lista cuando se revisa.',
      'su.rev.short': 'Cuéntanos un poco más (mínimo 10 caracteres).',
      'su.rev.copy': 'Copiar texto',
      'su.rev.all': 'Ver todas las valoraciones',
      'su.rev.resolved': 'Resuelto',
      'su.rev.disc': 'Se copia el texto y se abre Discord: pégalo en el canal de reportes.',
      'su.ai.privacy': 'Se envían tu mensaje y los datos de tu perfil (sistema y hardware) al asistente. Nada más.',
      'su.ai.apply': 'Aplicar recomendaciones con un clic ({n})',
      'su.ai.applied': 'Se agregaron {n} ajustes a tu selección.',
      'su.ai.thinking': 'Pensando…',
      'su.ai.hint': 'Ctrl+Enter para enviar'
    },
    en: {
      'su.title': 'Support and community',
      'su.text': 'FastNeat is free, open source and free of intrusive ads. If it helped you, you can support the project or join the community.',
      'su.aff.title': 'Affiliate link transparency',
      'su.aff.note': 'Links marked as affiliate may earn FastNeat a commission at no extra cost to you. Before buying, check that the seller ships to Paraguay or your Latin American country, and review international shipping costs and import taxes.',
      'su.sponsor.advertise': 'Advertise here',
      'su.back': '← Back to home',
      'su.choose': 'Choose…',
      'su.rev.page': 'Reviews — FastNeat',
      'su.rev.applied.ph': 'E.g.: power plan, startup programs…',
      'su.rev.note': 'Your review is not published automatically: it is sent through the channel you choose and added to this list once reviewed.',
      'su.rev.short': 'Tell us a bit more (at least 10 characters).',
      'su.rev.copy': 'Copy text',
      'su.rev.all': 'See all reviews',
      'su.rev.resolved': 'Resolved',
      'su.rev.disc': 'The text is copied and Discord opens: paste it in the reports channel.',
      'su.ai.privacy': 'Your message and your profile data (system and hardware) are sent to the assistant. Nothing else.',
      'su.ai.apply': 'Apply recommendations in one click ({n})',
      'su.ai.applied': '{n} tweaks were added to your selection.',
      'su.ai.thinking': 'Thinking…',
      'su.ai.hint': 'Ctrl+Enter to send'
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

  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console) console.error('[FastNeat] support "' + name + '":', e); }
  }

  function osFam() {
    var o = (FN.state && FN.state.os) || '';
    if (o === 'linux') return 'linux';
    if (o.indexOf('macos') === 0) return 'macos';
    return 'windows';
  }

  function osIcon(os) {
    return (typeof FN.osIcon === 'function' && os) ? FN.osIcon(os) : null;
  }

  function osBadge(os, label) {
    var ico = osIcon(os);
    return U.el('span', { class: 'badge' }, ico, ico ? ' ' : null, label);
  }

  function hasAffiliateLinks() {
    var links = ((CFG.affiliates || {}).links) || {};
    var any = Object.keys(links).some(function (k) { return !!U.safeUrl(links[k]); });
    var own = (((CFG.sponsorship || {}).initial || {}).ownAffiliate || {}).url;
    return any || !!U.safeUrl(own);
  }

  function extLink(href, text, cls) {
    return U.el('a', { class: cls || '', href: href, target: '_blank', rel: 'noopener noreferrer', text: text });
  }

  /* ====================================================================
     PATROCINIO LIMPIO (un solo contenedor estático)
     ==================================================================== */
  var sponsorScriptDone = false;

  function addScript(slot, src, attrs) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    Object.keys(attrs || {}).forEach(function (k) { s.setAttribute(k, attrs[k]); });
    s.onerror = function () { slot.hidden = true; };
    slot.appendChild(s);
  }

  function isHttps(u) { return typeof u === 'string' && /^https:\/\//i.test(u); }

  function advertiseNode(sp) {
    var ah = ((sp.initial || {}).advertiseHere) || {};
    var text = L(ah.text) || t('su.sponsor.advertise');
    var url = U.safeUrl(ah.url);
    return url ? U.el('a', { href: url, text: text }) : U.el('span', { class: 'muted', text: text });
  }

  function renderSponsor() {
    var slot = U.$('#fn-sponsor-slot');
    if (!slot) return;
    var sp = CFG.sponsorship || {};
    var mode = sp.mode === 'stable' ? 'stable' : 'initial';
    var cfg = sp[mode] || {};
    var prov = cfg.provider;

    if (mode === 'initial') {
      if (prov === 'ownAffiliate') {
        U.clear(slot);
        var o = cfg.ownAffiliate || {};
        var url = U.safeUrl(o.url);
        slot.appendChild(U.el('strong', { text: L(o.title) }));
        slot.appendChild(U.el('p', { text: L(o.text) }));
        if (url) {
          slot.appendChild(U.el('a', { href: url, target: '_blank', rel: 'sponsored noopener noreferrer', text: o.label || '[Afiliado]' }));
          slot.appendChild(U.el('p', { class: 'muted', text: t('su.aff.note') }));
        } else slot.appendChild(advertiseNode(sp));
        slot.hidden = false;
      } else if (prov === 'ghostAds' || prov === 'zerocost') {
        var c = cfg[prov] || {};
        if (sponsorScriptDone) return;
        if (isHttps(c.scriptUrl)) {
          U.clear(slot);
          slot.id = c.containerId || 'fn-sponsor-slot';
          addScript(slot, c.scriptUrl);
          slot.hidden = false;
          sponsorScriptDone = true;
        } else {
          U.clear(slot);
          slot.appendChild(advertiseNode(sp));
          slot.hidden = false;
        }
      } else slot.hidden = true;
      return;
    }

    /* mode === 'stable' */
    if (sponsorScriptDone) return;
    if (prov === 'carbon' && cfg.carbon && cfg.carbon.serve && cfg.carbon.placement) {
      U.clear(slot);
      addScript(slot, 'https://cdn.carbonads.com/carbon.js?serve=' + encodeURIComponent(cfg.carbon.serve) +
        '&placement=' + encodeURIComponent(cfg.carbon.placement), { id: '_carbonads_js' });
      slot.hidden = false;
      sponsorScriptDone = true;
    } else if (prov === 'ethicalads' && cfg.ethicalads && cfg.ethicalads.publisher) {
      U.clear(slot);
      slot.appendChild(U.el('div', {
        'data-ea-publisher': cfg.ethicalads.publisher,
        'data-ea-type': cfg.ethicalads.placementType || 'text'
      }));
      addScript(slot, 'https://media.ethicalads.io/media/client/ethicalads.min.js');
      slot.hidden = false;
      sponsorScriptDone = true;
    } else {
      U.clear(slot);
      slot.appendChild(advertiseNode(sp));
      slot.hidden = false;
    }
  }

  /* ====================================================================
     APOYO Y COMUNIDAD
     ==================================================================== */
  function renderSupport() {
    var m = U.$('#mount-support');
    if (!m) return;
    U.clear(m);
    var gh = CFG.github || {};
    var dc = CFG.discord || {};
    var btns = [];
    var coffee = U.safeUrl(CFG.buyMeACoffee);
    if (coffee) btns.push(extLink(coffee, t('footer.link.coffee'), 'btn btn-primary'));
    var inv = U.safeUrl(dc.invite);
    if (inv) btns.push(extLink(inv, dc.name || t('footer.link.discord'), 'btn'));
    if (U.safeUrl(gh.url)) btns.push(extLink(gh.url, t('footer.link.github'), 'btn'));
    if (U.safeUrl(gh.issuesNew)) btns.push(extLink(gh.issuesNew, t('footer.link.issues'), 'btn'));
    if (CFG.reportEmail) btns.push(U.el('a', { class: 'btn', href: 'mailto:' + CFG.reportEmail, text: t('footer.link.email') }));

    var kids = [U.el('h3', { text: t('su.title') }), U.el('p', { text: t('su.text') })];
    if (btns.length) kids.push(U.el('div', { class: 'support-actions row' }, btns));
    if (hasAffiliateLinks()) {
      kids.push(U.el('div', { class: 'notice' }, U.el('strong', { text: t('su.aff.title') }), U.el('p', { text: t('su.aff.note') })));
    }
    m.appendChild(U.el('div', { class: 'support card stack' }, kids));
  }

  /* ====================================================================
     VALORACIONES
     ==================================================================== */
  var DRAFT_KEY = 'fn.review.draft.v1';
  var draft = { exp: '', os: '', applied: '', text: '' };
  var draftTouched = false;
  var previewOn = false;
  var formError = ''; // '' | 'required' | 'short'

  function loadDraft() {
    try {
      var d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (d && typeof d === 'object') {
        ['exp', 'os', 'applied', 'text'].forEach(function (k) { if (typeof d[k] === 'string') draft[k] = d[k]; });
        draftTouched = !!(d.exp || d.text || d.applied);
      }
    } catch (e) { /* sin acceso */ }
  }
  function saveDraft() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch (e) { /* sin acceso */ }
  }

  function fichaTitle(id) {
    var out = id;
    FN.data.fichas().forEach(function (f) { if (f.id === id) out = L(f.title) || id; });
    return out;
  }

  function effectiveApplied() {
    if (draftTouched || draft.applied) return draft.applied;
    if (FN.state && (FN.state.selection || []).length) {
      return FN.state.selection.slice(0, 5).map(fichaTitle).join(', ');
    }
    return '';
  }

  function reviewTitle() { return '[' + t('nav.reviews').split('/')[0].trim() + '] ' + t('reviews.exp.' + draft.exp); }

  function reviewMd() {
    var appText = effectiveApplied().trim();
    var lines = [
      '**' + t('reviews.exp.label') + '** ' + t('reviews.exp.' + draft.exp),
      '**' + t('reviews.os.label') + '** ' + t('reviews.os.' + draft.os)
    ];
    if (appText) lines.push('**' + t('reviews.applied.label') + '** ' + appText);
    lines.push('**FastNeat:** v' + (CFG.version || ''), '', '**' + t('reviews.text.label') + '**', draft.text.trim());
    return lines.join('\n');
  }

  function field(label, id, control) {
    return U.el('div', { class: 'field' }, U.el('label', { 'for': id, text: label }), control);
  }

  function selectEl(id, opts, value, onChange, withEmpty) {
    var sel = U.el('select', { id: id });
    if (withEmpty) sel.appendChild(U.el('option', { value: '', text: t('su.choose') }));
    opts.forEach(function (o) {
      var op = U.el('option', { value: o[0], text: o[1] });
      if (o[0] === value) op.selected = true;
      sel.appendChild(op);
    });
    sel.addEventListener('change', function () { onChange(sel.value); });
    return sel;
  }

  function sendActions() {
    var md = reviewMd();
    var title = reviewTitle();
    var gh = CFG.github || {};
    var kids = [];
    if (U.safeUrl(gh.issuesNew)) {
      kids.push(U.el('a', {
        class: 'btn btn-primary', target: '_blank', rel: 'noopener noreferrer', text: t('reviews.send.github'),
        href: gh.issuesNew + '?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(md.slice(0, 6000))
      }));
    }
    var inv = U.safeUrl((CFG.discord || {}).invite);
    if (inv) {
      kids.push(U.el('a', {
        class: 'btn', href: inv, target: '_blank', rel: 'noopener noreferrer', text: t('reviews.send.discord'),
        onclick: function () { U.copy(md).then(function (ok) { if (ok) U.toast(t('su.rev.disc')); }); }
      }));
    }
    if (CFG.reportEmail) {
      kids.push(U.el('a', {
        class: 'btn', text: t('reviews.send.email'),
        href: 'mailto:' + CFG.reportEmail + '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(md)
      }));
    }
    kids.push(U.copyButton(function () { return md; }, 'btn'));
    return U.el('div', { class: 'row' }, kids);
  }

  function renderReviews() {
    var m = U.$('#mount-reviews');
    if (!m) return;
    U.clear(m);

    if (!draft.os) draft.os = osFam();

    var expSel = selectEl('rv-exp',
      [['worked', t('reviews.exp.worked')], ['partial', t('reviews.exp.partial')], ['problem', t('reviews.exp.problem')]],
      draft.exp, function (v) { draft.exp = v; draftTouched = true; saveDraft(); }, true);
    var osSel = selectEl('rv-os',
      [['windows', t('reviews.os.windows')], ['linux', t('reviews.os.linux')], ['macos', t('reviews.os.macos')]],
      draft.os, function (v) { draft.os = v; saveDraft(); }, false);
    var applied = U.el('input', { type: 'text', id: 'rv-applied', maxlength: '200', placeholder: t('su.rev.applied.ph') });
    applied.value = effectiveApplied();
    applied.addEventListener('input', function () { draft.applied = applied.value; draftTouched = true; saveDraft(); });
    var text = U.el('textarea', { id: 'rv-text', rows: '5', maxlength: '1500', placeholder: t('reviews.text.placeholder') });
    text.value = draft.text;
    text.addEventListener('input', function () { draft.text = text.value; draftTouched = true; saveDraft(); });

    var errText = formError === 'short' ? t('su.rev.short') : (formError ? t('reviews.required') : '');
    var err = U.el('p', { class: 'notice warn', role: 'alert', hidden: !formError, text: errText });

    var form = U.el('form', {
      class: 'card stack', novalidate: true,
      onsubmit: function (e) {
        e.preventDefault();
        if (!draft.exp) formError = 'required';
        else if (draft.text.trim().length < 10) formError = 'short';
        else formError = '';

        if (formError) {
          previewOn = false;
          err.textContent = formError === 'short' ? t('su.rev.short') : t('reviews.required');
          err.hidden = false;
          var oldPrev = U.$('#rv-preview');
          if (oldPrev) oldPrev.hidden = true;
          return;
        }
        previewOn = true;
        saveDraft();
        renderReviews();
        var p = U.$('#rv-preview');
        var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (p && p.scrollIntoView) p.scrollIntoView({ block: 'nearest', behavior: rm ? 'auto' : 'smooth' });
      }
    },
      U.el('h3', { text: t('reviews.title') }),
      U.el('div', { class: 'form-grid' },
        field(t('reviews.exp.label'), 'rv-exp', expSel),
        field(t('reviews.os.label'), 'rv-os', osSel),
        field(t('reviews.applied.label'), 'rv-applied', applied)),
      field(t('reviews.text.label'), 'rv-text', text),
      err,
      U.el('p', { class: 'muted', text: t('su.rev.note') }),
      U.el('div', { class: 'row' }, U.el('button', { type: 'submit', class: 'btn btn-primary', text: t('reviews.submit') })));
    m.appendChild(form);

    if (previewOn && draft.exp && draft.text.trim().length >= 10) {
      m.appendChild(U.el('div', { id: 'rv-preview', class: 'card stack' },
        U.el('h4', { text: t('reviews.preview.title') }),
        U.el('div', { class: 'code' }, U.el('pre', null, U.el('code', { text: reviewMd() }))),
        sendActions()));
    }

    /* Lista de la comunidad */
    var d = FN.data.get('reviews') || {};
    var list = d.reviews || [];
    var kids = [U.el('h3', { text: t('reviews.community.title') })];
    if (!list.length) kids.push(U.el('div', { class: 'empty', text: t('reviews.community.empty') }));
    list.forEach(function (r) {
      var expCls = r.experience === 'worked' ? ' exp-worked' : (r.experience === 'problem' ? ' exp-problem' : '');
      kids.push(U.el('div', { class: 'review' },
        U.el('div', { class: 'review-head badges' },
          U.el('span', { class: 'badge' + expCls, text: t('reviews.exp.' + r.experience) }),
          r.os ? osBadge(r.os, t('reviews.os.' + r.os)) : null,
          r.sample ? U.el('span', { class: 'badge sample', text: t('reviews.sample.label') }) : null,
          r.status === 'resolved' ? U.el('span', { class: 'badge status-resolved', text: t('su.rev.resolved') }) : null,
          r.date ? U.el('span', { class: 'faint', text: r.date }) : null),
        U.el('p', { text: L(r.text) }),
        (r.applied || []).length ? U.el('p', { class: 'muted', text: t('reviews.applied.label') + ' ' + r.applied.map(fichaTitle).join(', ') }) : null));
    });
    if (PAGE !== 'reviews') kids.push(U.el('p', null, U.el('a', { href: './valoraciones.html', text: t('su.rev.all') })));
    m.appendChild(U.el('div', { class: 'section-block' }, kids));
  }

  /* ====================================================================
     ASISTENTE IA (Cloudflare Worker)
     ==================================================================== */
  var chat = [];
  var busy = false;
  var aiLog = null;
  var activeSendBtn = null;
  var PROFILE_KEYS = ['os', 'device', 'brand', 'cpuClass', 'gpu', 'ramCapacity', 'ramGeneration', 'ramChannel',
    'storage', 'linuxBase', 'de', 'distro', 'macChip', 'macMemory', 'macVersion', 'mode'];

  function validIds(ids) {
    var all = {};
    FN.data.fichas().forEach(function (f) { all[f.id] = true; });
    var seen = {};
    return (Array.isArray(ids) ? ids : []).filter(function (id) {
      if (typeof id !== 'string' || !all[id] || seen[id]) return false;
      seen[id] = true;
      return true;
    }).slice(0, 40);
  }

  function renderLog() {
    if (!aiLog) return;
    U.clear(aiLog);
    chat.forEach(function (msg) {
      var node = U.el('div', { class: 'msg ' + (msg.role === 'user' ? 'user' : 'bot') });
      if (msg.pending) {
        node.appendChild(U.el('p', { class: 'muted', text: t('su.ai.thinking') }));
      } else {
        node.appendChild(U.el('p', { text: msg.text, style: 'white-space:pre-wrap' }));
        if ((msg.warnings || []).length) {
          node.appendChild(U.el('div', { class: 'notice warn' },
            U.el('strong', { text: t('ai.warnings') }),
            U.el('ul', null, msg.warnings.map(function (w) { return U.el('li', { text: w }); }))));
        }
        if ((msg.ids || []).length) {
          node.appendChild(U.el('button', {
            type: 'button', class: 'btn btn-primary btn-sm', text: t('su.ai.apply', { n: msg.ids.length }),
            onclick: function () {
              var cur = (FN.state.selection || []).slice();
              msg.ids.forEach(function (id) { if (cur.indexOf(id) < 0) cur.push(id); });
              FN.setState({ selection: cur });
              U.toast(t('su.ai.applied', { n: msg.ids.length }));
              FN.showView('builder');
            }
          }));
        }
      }
      aiLog.appendChild(node);
    });
    aiLog.scrollTop = aiLog.scrollHeight;
  }

  function ask(message) {
    if (busy || !message.trim()) return;
    busy = true;
    if (activeSendBtn) activeSendBtn.disabled = true;
    var history = chat.filter(function (c) { return !c.pending && !c.error; }).slice(-6)
      .map(function (c) { return { role: c.role === 'user' ? 'user' : 'assistant', text: String(c.text || '').slice(0, 1500) }; });
    var profile = {};
    PROFILE_KEYS.forEach(function (k) { if (FN.state[k] !== null && FN.state[k] !== undefined) profile[k] = FN.state[k]; });

    chat.push({ role: 'user', text: message });
    var pending = { role: 'bot', pending: true };
    chat.push(pending);
    renderLog();

    function finish() {
      busy = false;
      if (activeSendBtn) activeSendBtn.disabled = false;
      renderLog();
    }
    function fail() { pending.pending = false; pending.error = true; pending.text = t('ai.error'); finish(); }

    if (navigator.onLine === false) { fail(); return; }

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);
    fetch(CFG.workerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: message.slice(0, 1500), lang: FN.i18n.lang, profile: profile, history: history }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      clearTimeout(timer);
      pending.pending = false;
      pending.text = String((j && j.reply) || '');
      pending.ids = validIds(j && j.ficha_ids);
      pending.warnings = (Array.isArray(j && j.warnings) ? j.warnings : []).slice(0, 8).map(function (w) {
        return typeof w === 'string' ? w : String(L(w) || '');
      }).filter(Boolean);
      if (!pending.text) { fail(); return; }
      finish();
    }).catch(function () { clearTimeout(timer); fail(); });
  }

  function renderAI() {
    var m = U.$('#mount-ai');
    if (!m) return;
    U.clear(m);
    if (!CFG.workerUrl || !U.safeUrl(CFG.workerUrl)) { m.hidden = true; activeSendBtn = null; return; }
    m.hidden = false;

    aiLog = U.el('div', { class: 'chat-log', role: 'log', 'aria-live': 'polite' });
    var ta = U.el('textarea', { rows: '3', maxlength: '1500', 'aria-label': t('ai.title'), placeholder: t('ai.placeholder') });
    var btn = U.el('button', { type: 'submit', class: 'btn btn-primary', text: t('ai.send') });
    btn.disabled = busy;
    activeSendBtn = btn;
    var form = U.el('form', {
      class: 'chat-form', onsubmit: function (e) {
        e.preventDefault();
        var v = ta.value;
        if (!v.trim()) return;
        ta.value = '';
        ask(v);
      }
    }, ta, btn);
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : btn.click(); }
    });

    m.appendChild(U.el('div', { class: 'chat card stack' },
      U.el('h3', { text: t('ai.title') }),
      U.el('div', { class: 'notice' }, U.el('p', { text: t('ai.disclaimer') })),
      U.el('p', { class: 'muted', text: t('su.ai.privacy') }),
      aiLog, form,
      U.el('p', { class: 'faint', text: t('su.ai.hint') })));
    renderLog();
  }

  /* ====================================================================
     Página valoraciones.html
     ==================================================================== */
  function renderPage() {
    if (PAGE !== 'reviews') return;
    document.title = t('su.rev.page');
    var back = U.$('#vp-back');
    if (back) back.textContent = t('su.back');
  }

  /* ====================================================================
     Registro
     ==================================================================== */
  function init() { loadDraft(); }

  function render() {
    safe('page', renderPage);
    safe('sponsor', renderSponsor);
    safe('support', renderSupport);
    safe('reviews', renderReviews);
    safe('ai', renderAI);
  }

  FN.register('support', { init: init, render: render });
})();