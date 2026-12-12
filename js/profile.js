/* FastNeat — js/profile.js
   Selector de perfil (#mount-profile): "Ajustes rápidos" y "Mis equipos" (guardados en el navegador),
   exportar/importar perfil .json y autodetección con permiso explícito.
   Escribe en FN.state; render-fichas.js lee de ahí. */
(function () {
  'use strict';
  var FN = window.FN, CFG = window.FN_CONFIG || {}, U = FN.util;
  var LS_KEY = (CFG.storageKeys && CFG.storageKeys.profiles) || 'fn.profiles.v1';
  var STATE_KEYS = ['os', 'mode', 'device', 'brand', 'cpuClass', 'gpu', 'ramCapacity', 'ramGeneration',
    'ramChannel', 'storage', 'uptime', 'linuxBase', 'de', 'distro', 'macChip', 'macMemory', 'macVersion'];

  /* Textos propios del módulo. Si luego agregas la misma clave a i18n.json, esa gana. */
  var LOCAL = {
    es: {
      'form.empty': '— Sin especificar —',
      'profiles.load': 'Cargar',
      'profiles.saved': 'Equipos guardados',
      'profiles.saved.ok': 'Equipo guardado en este navegador.',
      'profiles.name.required': 'Escribe un nombre para el equipo.',
      'profiles.storage.error': 'No se pudo guardar: el navegador bloquea el almacenamiento local.',
      'profiles.imported': 'Perfil importado.',
      'profiles.deleted': 'Equipo eliminado.',
      'autodetect.reads2.text': 'Sistema operativo aproximado (userAgentData/platform), hilos lógicos del procesador (navigator.hardwareConcurrency), RAM aproximada del navegador (navigator.deviceMemory), resolución y tasa de refresco estimada de la pantalla (Hz), y el nombre de la GPU que expone WebGL, usado solo para clasificarla (NVIDIA / AMD / Integrada) y descartado enseguida.',
      'autodetect.notreads2.text': 'Archivos personales, contraseñas, historial ni modelo de placa madre. El nombre de la GPU no se guarda ni se muestra.',
      'autodetect.found': 'Detectado',
      'autodetect.none': 'No se pudo detectar nada en este navegador; completa el formulario a mano.',
      'autodetect.screen': 'Pantalla: {w}×{h}, ≈{hz} Hz',
      'autodetect.screen.nohz': 'Pantalla: {w}×{h}',
      'autodetect.win.ambiguous': 'Para el navegador Windows 10 y 11 se ven igual: confirma tu versión.',
      'autodetect.mac.ambiguous': 'El navegador no siempre distingue Apple Silicon de Intel ni el modelo de chip: confírmalo a mano.',
      'autodetect.linux.note': 'En Linux el navegador no informa la distribución: elígela abajo.'
    },
    en: {
      'form.empty': '— Not specified —',
      'profiles.load': 'Load',
      'profiles.saved': 'Saved machines',
      'profiles.saved.ok': 'Machine saved in this browser.',
      'profiles.name.required': 'Enter a machine name.',
      'profiles.storage.error': 'Could not save: the browser blocks local storage.',
      'profiles.imported': 'Profile imported.',
      'profiles.deleted': 'Machine deleted.',
      'autodetect.reads2.text': 'Approximate operating system (userAgentData/platform), logical processor threads (navigator.hardwareConcurrency), approximate browser RAM (navigator.deviceMemory), screen resolution and estimated refresh rate (Hz), and the GPU name exposed by WebGL, used only to classify it (NVIDIA / AMD / Integrated) and discarded right away.',
      'autodetect.notreads2.text': 'Personal files, passwords, history or motherboard model. The GPU name is neither stored nor shown.',
      'autodetect.found': 'Detected',
      'autodetect.none': 'Nothing could be detected in this browser; fill in the form by hand.',
      'autodetect.screen': 'Screen: {w}×{h}, ≈{hz} Hz',
      'autodetect.screen.nohz': 'Screen: {w}×{h}',
      'autodetect.win.ambiguous': 'To the browser Windows 10 and 11 look the same: confirm your version.',
      'autodetect.mac.ambiguous': 'The browser cannot always tell Apple Silicon from Intel or the chip model: confirm it by hand.',
      'autodetect.linux.note': 'On Linux the browser does not report the distribution: pick it below.'
    }
  };

  function t(key, vars) {
    var r = FN.i18n.t(key, vars);
    if (r === key) {
      var d = LOCAL[FN.i18n.lang] || LOCAL.es;
      if (d[key] !== undefined) {
        r = d[key];
        if (vars) r = r.replace(/\{(\w+)\}/g, function (m, x) { return vars[x] !== undefined ? vars[x] : m; });
      }
    }
    return r;
  }

  function po() { return FN.data.get('profile-options') || {}; }
  function ids(list) { return (list || []).map(function (x) { return x.id; }); }
  function lab(list, id) {
    var l = list || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return FN.i18n.l(l[i].label);
    return id;
  }
  function osEntry(id) {
    var l = po().os || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }
  function family(osId) { var e = osEntry(osId); return e ? e.family : 'windows'; }
  function osIcon(osId) {
    if (typeof FN.osIcon !== 'function' || !osId) return null;
    return FN.osIcon(osId) || FN.osIcon(family(osId));
  }
  function findDistro(name) {
    var n = String(name || '').trim().toLowerCase();
    if (!n) return null;
    var l = po().distros || [];
    for (var i = 0; i < l.length; i++) if (l[i].name.toLowerCase() === n) return l[i];
    return null;
  }

  /* ---------- Definición de campos ---------- */
  var WL = ['windows', 'linux'];
  var FIELDS = [
    { key: 'os', label: 'form.os', quick: true, required: true, list: function (p) { return p.os; } },
    { key: 'mode', label: 'form.goal', quick: true, required: true, list: function (p) { return p.modes; } },
    { key: 'device', label: 'form.device', quick: true, required: true, list: function (p) { return p.device_types; } },
    { key: 'brand', label: 'form.brand', quick: true, list: function (p) { return p.laptop_brands; },
      when: function (fam, s) { return s.device === 'laptop' && fam !== 'macos'; } },
    { key: 'macChip', label: 'form.mac.chip', quick: true, fam: ['macos'], list: function (p) { return (p.macos || {}).chips; } },
    { key: 'linuxBase', label: 'form.base', quick: true, fam: ['linux'], list: function (p) { return p.linux_bases; } },
    { key: 'de', label: 'form.de', quick: true, fam: ['linux'], list: deList },
    { key: 'cpuClass', label: 'form.cpu.class', fam: WL, list: function (p) { return p.cpu_class; } },
    { key: 'gpu', label: 'form.gpu', fam: WL, list: function (p) { return p.gpu_vendors; } },
    { key: 'ramCapacity', label: 'form.ram.capacity', fam: WL, list: function (p) { return p.ram_capacity; } },
    { key: 'ramGeneration', label: 'form.ram.generation', fam: WL, list: function (p) { return p.ram_generation; } },
    { key: 'ramChannel', label: 'form.ram.channel', fam: WL, list: function (p) { return p.ram_channels; } },
    { key: 'storage', label: 'form.storage', fam: WL, list: function (p) { return p.storage; } },
    { key: 'macMemory', label: 'form.mac.memory', fam: ['macos'], list: function (p) { return (p.macos || {}).unified_memory; } },
    { key: 'macVersion', label: 'form.mac.version', fam: ['macos'], list: function (p) { return (p.macos || {}).versions; } },
    { key: 'uptime', label: 'form.uptime', list: function (p) { return p.uptime_no_maintenance; } }
  ];

  function deList(p) {
    var all = p.desktop_envs || [];
    var d = findDistro(FN.state.distro);
    if (!d || !d.des || !d.des.length) return all;
    return all.filter(function (x) { return d.des.indexOf(x.id) >= 0; });
  }

  /* ---------- Estado del módulo ---------- */
  var path = 'a';            // 'a' = ajustes rápidos, 'b' = mis equipos
  var controls = {};         // key -> { def, wrap, select }
  var distroWrap = null, distroInput = null;
  var machinesBox = null, listBox = null, nameInput = null, adPanel = null, adResult = null;

  /* ---------- Cambios desde el formulario ---------- */
  function onChange(key, val) {
    var patch = {};
    patch[key] = val === '' ? null : val;
    if (key === 'os') {
      if (val === 'macos-intel') patch.macChip = 'intel';
      else if (val === 'macos-apple-silicon' && FN.state.macChip === 'intel') patch.macChip = null;
    }
    if (key === 'macChip') {
      if (val === 'intel') patch.os = 'macos-intel';
      else if (val) patch.os = 'macos-apple-silicon';
    }
    if (key === 'device' && val === 'desktop') patch.brand = null;
    if (key === 'linuxBase') {
      var d = findDistro(FN.state.distro);
      if (d && d.base !== val) { patch.distro = null; distroInput.value = ''; }
    }
    FN.setState(patch);
  }

  function onDistroChange() {
    var name = distroInput.value.trim();
    if (!name) { FN.setState({ distro: null }); return; }
    var d = findDistro(name);
    if (!d) { FN.setState({ distro: null }); return; }
    var patch = { distro: d.name, linuxBase: d.base };
    if (d.des && d.des.length === 1) patch.de = d.des[0];
    else if (FN.state.de && d.des && d.des.length && d.des.indexOf(FN.state.de) < 0) patch.de = null;
    FN.setState(patch);
  }

  /* ---------- Construcción del formulario ---------- */
  function fillOptions(c) {
    var list = c.def.list(po()) || [];
    U.clear(c.select);
    if (!c.def.required) c.select.appendChild(U.el('option', { value: '', text: t('form.empty') }));
    list.forEach(function (it) {
      c.select.appendChild(U.el('option', { value: it.id, text: FN.i18n.l(it.label) }));
    });
  }

  function buildForm() {
    var grid = U.el('div', { class: 'form-grid' });
    controls = {};
    FIELDS.forEach(function (def) {
      var sel = U.el('select', { id: 'pf-' + def.key });
      var wrap = U.el('div', { class: 'field' }, U.el('label', { 'for': 'pf-' + def.key, text: t(def.label) }), sel);
      sel.addEventListener('change', function () { onChange(def.key, sel.value); });
      controls[def.key] = { def: def, wrap: wrap, select: sel };
      fillOptions(controls[def.key]);
      grid.appendChild(wrap);
    });

    distroInput = U.el('input', {
      type: 'text', id: 'pf-distro', list: 'pf-distro-list', autocomplete: 'off',
      placeholder: t('form.distro.placeholder')
    });
    var dl = U.el('datalist', { id: 'pf-distro-list' });
    (po().distros || []).forEach(function (d) { dl.appendChild(U.el('option', { value: d.name })); });
    distroInput.addEventListener('change', onDistroChange);
    distroWrap = U.el('div', { class: 'field' },
      U.el('label', { 'for': 'pf-distro', text: t('form.distro') }), distroInput, dl);
    grid.insertBefore(distroWrap, controls.linuxBase.wrap);
    return grid;
  }

  function sync() {
    var s = FN.state;
    var fam = family(s.os);
    FIELDS.forEach(function (def) {
      var c = controls[def.key];
      if (!c) return;
      var visible = (!def.fam || def.fam.indexOf(fam) >= 0) &&
        (def.when ? def.when(fam, s) : true) && (path === 'b' || def.quick);
      c.wrap.hidden = !visible;
      if (def.key === 'de') fillOptions(c);
      var v = s[def.key];
      c.select.value = v || '';
      if (c.select.value !== (v || '')) c.select.value = '';
    });
    if (distroWrap) {
      distroWrap.hidden = fam !== 'linux';
      if (document.activeElement !== distroInput) distroInput.value = s.distro || '';
    }
    if (machinesBox) machinesBox.hidden = path !== 'b';
  }

  /* ---------- Equipos guardados ---------- */
  function readList() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function writeList(arr) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(arr)); return true; } catch (e) { return false; }
  }

  function sanitize(src) {
    var p = po();
    var mac = p.macos || {};
    var allow = {
      os: ids(p.os), mode: ids(p.modes), device: ids(p.device_types), brand: ids(p.laptop_brands),
      cpuClass: ids(p.cpu_class), gpu: ids(p.gpu_vendors), ramCapacity: ids(p.ram_capacity),
      ramGeneration: ids(p.ram_generation), ramChannel: ids(p.ram_channels), storage: ids(p.storage),
      uptime: ids(p.uptime_no_maintenance), linuxBase: ids(p.linux_bases), de: ids(p.desktop_envs),
      macChip: ids(mac.chips), macMemory: ids(mac.unified_memory), macVersion: ids(mac.versions),
      distro: (p.distros || []).map(function (d) { return d.name; })
    };
    var out = {};
    STATE_KEYS.forEach(function (k) {
      var v = src ? src[k] : null;
      out[k] = (typeof v === 'string' && allow[k].indexOf(v) >= 0) ? v : null;
    });
    if (!out.os) out.os = 'windows-11';
    if (!out.mode) out.mode = 'ambos';
    if (!out.device) out.device = 'desktop';
    return out;
  }

  function pick(state) {
    var o = {};
    STATE_KEYS.forEach(function (k) { o[k] = state[k] === undefined ? null : state[k]; });
    return o;
  }

  function applyProfile(state) {
    var clean = sanitize(state);
    FN.setState(clean);
    if (distroInput) distroInput.value = clean.distro || '';
  }

  function summaryRest(m) {
    var p = po();
    var bits = [];
    if (m.state.device) bits.push(lab(p.device_types, m.state.device));
    if (m.state.ramCapacity) bits.push(lab(p.ram_capacity, m.state.ramCapacity));
    if (m.state.distro) bits.push(m.state.distro);
    return bits.join(' · ');
  }

  function slug(s) {
    return U.norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'equipo';
  }

  function exportMachine(m) {
    var payload = { fastneat: 'profile', version: 1, name: m.name, state: m.state };
    U.download('fastneat-' + slug(m.name) + '.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
  }

  function renderList() {
    if (!listBox) return;
    U.clear(listBox);
    var arr = readList();
    if (!arr.length) {
      listBox.appendChild(U.el('p', { class: 'muted', text: t('profiles.empty') }));
      return;
    }
    var p = po();
    arr.forEach(function (m) {
      if (!m || !m.state) return;
      var ico = osIcon(m.state.os);
      var osName = lab(p.os, m.state.os);
      var rest = summaryRest(m);
      listBox.appendChild(U.el('div', { class: 'card row' },
        U.el('div', { class: 'spacer' },
          U.el('strong', { text: m.name }),
          U.el('div', { class: 'row', style: 'margin-top:.25rem' },
            U.el('span', { class: 'badge' }, ico, ico ? ' ' : null, osName),
            rest ? U.el('span', { class: 'muted', text: rest }) : null)),
        U.el('button', { type: 'button', class: 'btn btn-sm', text: t('profiles.load'), onclick: function () { applyProfile(m.state); } }),
        U.el('button', { type: 'button', class: 'btn btn-sm', text: t('profiles.export'), onclick: function () { exportMachine(m); } }),
        U.el('button', { type: 'button', class: 'btn btn-sm btn-danger', text: t('common.delete'), onclick: function () {
          writeList(readList().filter(function (x) { return x.id !== m.id; }));
          renderList();
          U.toast(t('profiles.deleted'));
        } })));
    });
  }

  function saveCurrent() {
    var name = nameInput.value.trim().slice(0, 60);
    if (!name) { U.toast(t('profiles.name.required')); nameInput.focus(); return; }
    var arr = readList().filter(function (x) { return x.name !== name; });
    arr.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name, savedAt: new Date().toISOString(), state: pick(FN.state)
    });
    if (!writeList(arr.slice(0, 50))) { U.toast(t('profiles.storage.error')); return; }
    renderList();
    U.toast(t('profiles.saved.ok'));
  }

  function importFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var obj = JSON.parse(String(reader.result));
        if (!obj || obj.fastneat !== 'profile' || !obj.state || typeof obj.state !== 'object') throw new Error('bad');
        var name = String(obj.name || 'Import').slice(0, 60);
        var state = sanitize(obj.state);
        var arr = readList().filter(function (x) { return x.name !== name; });
        arr.unshift({
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          name: name, savedAt: new Date().toISOString(), state: state
        });
        if (!writeList(arr.slice(0, 50))) { U.toast(t('profiles.storage.error')); return; }
        applyProfile(state);
        renderList();
        U.toast(t('profiles.imported'));
      } catch (e) {
        U.toast(t('profiles.import.error'));
      }
    };
    reader.onerror = function () { U.toast(t('profiles.import.error')); };
    reader.readAsText(file);
  }

  function buildMachines() {
    nameInput = U.el('input', { type: 'text', id: 'pf-name', maxlength: '60', autocomplete: 'off' });
    var fileInput = U.el('input', { type: 'file', accept: '.json,application/json', hidden: true, 'aria-label': t('profiles.import') });
    fileInput.addEventListener('change', function () { importFile(fileInput.files && fileInput.files[0]); fileInput.value = ''; });
    listBox = U.el('div', { class: 'stack' });
    machinesBox = U.el('div', { class: 'section-block' },
      U.el('h3', { text: t('profiles.title') }),
      U.el('div', { class: 'row' },
        U.el('div', { class: 'field spacer' }, U.el('label', { 'for': 'pf-name', text: t('profiles.name') }), nameInput),
        U.el('button', { type: 'button', class: 'btn btn-primary', text: t('profiles.save'), onclick: saveCurrent }),
        U.el('button', { type: 'button', class: 'btn', text: t('profiles.import'), onclick: function () { fileInput.click(); } }),
        fileInput),
      U.el('h4', { text: t('profiles.saved') }),
      listBox);
    renderList();
    return machinesBox;
  }

  /* ---------- Autodetección ---------- */
  function winVersion(ua, uad) {
    return new Promise(function (resolve) {
      var m = /Windows NT (\d+)\.(\d+)/.exec(ua);
      var nt = m ? m[1] + '.' + m[2] : null;
      if (nt === '6.1') return resolve({ os: 'windows-7' });
      if (nt === '6.2') return resolve({ os: 'windows-8' });
      if (nt === '6.3') return resolve({ os: 'windows-8-1' });
      if (nt === '5.1' || nt === '5.2') return resolve({ os: 'windows-xp' });
      if (nt === '10.0') {
        if (uad && uad.getHighEntropyValues) {
          uad.getHighEntropyValues(['platformVersion']).then(function (v) {
            var major = parseInt(String(v.platformVersion).split('.')[0], 10);
            resolve({ os: major >= 13 ? 'windows-11' : 'windows-10' });
          }, function () { resolve({ os: 'windows-10', ambiguous: true }); });
        } else resolve({ os: 'windows-10', ambiguous: true });
        return;
      }
      resolve(null);
    });
  }

  /* Lee el nombre de la GPU solo para clasificarla; nunca se guarda ni se muestra. */
  function gpuClass() {
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) return null;
      var ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (!ext) return null;
      var r = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      if (/apple/.test(r)) return { apple: true, gpu: 'integrated' };
      if (/nvidia|geforce|quadro|rtx|gtx/.test(r)) return { gpu: 'nvidia' };
      if (/radeon\s*(rx|pro)|\brx\s?\d/.test(r)) return { gpu: 'amd' };
      if (/amd|radeon|ati\b/.test(r)) return { gpu: 'integrated' };
      if (/intel|uhd|iris|hd graphics/.test(r)) return { intel: true, gpu: 'integrated' };
      return null;
    } catch (e) { return null; }
  }

  function estimateHz(ms) {
    return new Promise(function (resolve) {
      if (!window.requestAnimationFrame || document.hidden) return resolve(null);
      var n = 0, start = null;
      function tick(ts) {
        if (start === null) { start = ts; requestAnimationFrame(tick); return; }
        n++;
        if (ts - start >= ms) {
          var hz = n / ((ts - start) / 1000);
          if (hz < 45) return resolve(null);
          var std = [60, 75, 90, 100, 120, 144, 165, 180, 240, 360], best = std[0];
          std.forEach(function (s) { if (Math.abs(s - hz) < Math.abs(best - hz)) best = s; });
          resolve(best);
        } else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function cpuClassFromThreads(n) {
    if (!n) return null;
    if (n <= 2) return 'c-old2';
    if (n <= 4) return 'c-old4';
    if (n <= 12) return 'c-mid';
    return 'c-high';
  }

  function runDetect() {
    var ua = navigator.userAgent || '';
    var uad = navigator.userAgentData;
    var platform = (uad && uad.platform) || navigator.platform || '';
    var kind = 'other';
    if (/android/i.test(ua)) kind = 'android';
    else if (/win/i.test(platform) || /Windows/.test(ua)) kind = 'windows';
    else if (/mac/i.test(platform) || /Macintosh/.test(ua)) kind = 'mac';
    else if (/linux|x11/i.test(platform) || /Linux|X11/.test(ua)) kind = 'linux';

    var gpuInfo = (kind === 'windows' || kind === 'linux' || kind === 'mac') ? gpuClass() : null;
    var osP = kind === 'windows' ? winVersion(ua, uad) : Promise.resolve(null);
    var ms = (CFG.autodetect && CFG.autodetect.refreshEstimateMs) || 1000;

    return Promise.all([osP, estimateHz(ms)]).then(function (r) {
      var patch = {}, notes = [], p = po();
      var winInfo = r[0], hz = r[1];

      if (kind === 'windows' && winInfo) {
        patch.os = winInfo.os;
        if (winInfo.ambiguous) notes.push(t('autodetect.win.ambiguous'));
      } else if (kind === 'linux') {
        patch.os = 'linux';
        notes.push(t('autodetect.linux.note'));
      } else if (kind === 'mac') {
        if (gpuInfo && gpuInfo.intel) { patch.os = 'macos-intel'; patch.macChip = 'intel'; }
        else patch.os = 'macos-apple-silicon';
        notes.push(t('autodetect.mac.ambiguous'));
      }

      if (kind === 'windows' || kind === 'linux') {
        var cls = cpuClassFromThreads(navigator.hardwareConcurrency);
        if (cls) patch.cpuClass = cls;
        if (gpuInfo && gpuInfo.gpu) patch.gpu = gpuInfo.gpu;
        var mem = navigator.deviceMemory;
        if (mem) {
          patch.ramCapacity = mem <= 2 ? '<=2' : (mem <= 4 ? '4' : '8');
          notes.push(t('autodetect.memory.note'));
        }
      }

      var lines = [];
      var order = [['os', 'form.os', p.os], ['cpuClass', 'form.cpu.class', p.cpu_class], ['gpu', 'form.gpu', p.gpu_vendors],
        ['ramCapacity', 'form.ram.capacity', p.ram_capacity], ['macChip', 'form.mac.chip', (p.macos || {}).chips]];
      order.forEach(function (o) {
        if (patch[o[0]]) lines.push(t(o[1]) + ': ' + lab(o[2], patch[o[0]]));
      });
      var w = Math.round(screen.width * (window.devicePixelRatio || 1));
      var h = Math.round(screen.height * (window.devicePixelRatio || 1));
      if (w && h) lines.push(hz ? t('autodetect.screen', { w: w, h: h, hz: hz }) : t('autodetect.screen.nohz', { w: w, h: h }));

      return { patch: patch, notes: notes, lines: lines, hz: hz };
    });
  }

  function showDetectResult(res) {
    U.clear(adResult);
    if (!Object.keys(res.patch).length && !res.lines.length) {
      adResult.appendChild(U.el('p', { text: t('autodetect.none') }));
      return;
    }
    adResult.appendChild(U.el('p', null, U.el('strong', { text: t('autodetect.done') })));
    adResult.appendChild(U.el('ul', null, res.lines.map(function (l) { return U.el('li', { text: l }); })));
    res.notes.forEach(function (n) { adResult.appendChild(U.el('p', { class: 'muted', text: n })); });
    if (res.hz && res.hz >= 90) {
      adResult.appendChild(U.el('div', { class: 'notice warn' },
        U.el('strong', { text: t('autodetect.highrefresh.title') }),
        U.el('p', { text: t('autodetect.highrefresh.text', { hz: res.hz }) })));
    }
  }

  function buildDetectPanel() {
    adResult = U.el('div', { class: 'stack', role: 'status' });
    var confirm = U.el('button', { type: 'button', class: 'btn btn-primary', text: t('autodetect.confirm') });
    var cancel = U.el('button', { type: 'button', class: 'btn btn-ghost', text: t('autodetect.cancel'), onclick: function () { adPanel.hidden = true; } });
    confirm.addEventListener('click', function () {
      confirm.disabled = true;
      U.clear(adResult);
      adResult.appendChild(U.el('p', { class: 'muted', text: t('common.loading') }));
      runDetect().then(function (res) {
        if (Object.keys(res.patch).length) {
          FN.setState(res.patch);
          if (distroInput) distroInput.value = FN.state.distro || '';
        }
        showDetectResult(res);
        confirm.disabled = false;
      }, function () {
        U.clear(adResult);
        adResult.appendChild(U.el('p', { text: t('autodetect.none') }));
        confirm.disabled = false;
      });
    });
    adPanel = U.el('div', { class: 'notice stack', hidden: true },
      U.el('strong', { text: t('autodetect.panel.title') }),
      U.el('div', null, U.el('strong', { text: t('autodetect.reads.title') }), U.el('p', { text: t('autodetect.reads2.text') })),
      U.el('div', null, U.el('strong', { text: t('autodetect.notreads.title') }), U.el('p', { text: t('autodetect.notreads2.text') })),
      U.el('div', null, U.el('strong', { text: t('autodetect.why.title') }), U.el('p', { text: t('autodetect.why.text') })),
      U.el('div', { class: 'row' }, confirm, cancel),
      adResult);
    return adPanel;
  }

  /* ---------- Render principal ---------- */
  function render() {
    var mount = U.$('#mount-profile');
    if (!mount) return;
    U.clear(mount);
    if (!po().os) return;

    var tabBtns = {};
    function tab(id, key) {
      var b = U.el('button', {
        type: 'button', class: 'pill', 'aria-pressed': String(path === id), title: t(key + '.desc'),
        onclick: function () {
          if (path === id) return;
          path = id;
          tabBtns.a.setAttribute('aria-pressed', String(path === 'a'));
          tabBtns.b.setAttribute('aria-pressed', String(path === 'b'));
          sync();
        }
      }, t(key + '.title'));
      tabBtns[id] = b;
      return b;
    }

    var detectBtn = U.el('button', { type: 'button', class: 'btn', text: t('autodetect.button'),
      onclick: function () { adPanel.hidden = !adPanel.hidden; } });

    var card = U.el('div', { class: 'card stack' },
      U.el('div', { class: 'row' },
        U.el('div', { class: 'pills', role: 'group', 'aria-label': t('nav.builder') }, tab('a', 'path.a'), tab('b', 'path.b')),
        U.el('span', { class: 'spacer' }),
        detectBtn),
      buildDetectPanel(),
      buildForm());

    mount.appendChild(U.el('div', { class: 'section-block' }, card, buildMachines()));
    sync();
  }

  FN.on('state:change', function () { if (controls.os) sync(); });

  FN.profile = {
    family: function () { return family(FN.state.os); },
    osEntry: function () { return osEntry(FN.state.os); },
    distroInfo: function () { return findDistro(FN.state.distro); },
    sanitize: sanitize
  };

  FN.register('profile', { init: function () {}, render: render });
})();