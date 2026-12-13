/* FastNeat — js/render-info.js
   Etapa C · Tanda 1. Dibuja las secciones de solo lectura a partir de los JSON:
     #mount-hardware   ← hardware.json        (calculadora de cuello de botella, objetivos, compra segura, desgaste, batería)
     #mount-rescue     ← rescue.json          (inspección, utilidades portables, botiquín)
     #mount-software   ← software.json        (tabla filtrable por SO/categoría + consejos de navegador)
     #mount-laptops    ← laptop-brands.json   (software de fábrica por marca)
     #mount-drivers    ← drivers.json
     #mount-checklist  ← checklist post-formateo (se guarda solo en el navegador)
     #mount-bios       ← bios.json
     #mount-smoke      ← smoke-translator.json
     #mount-benchmark  ← benchmark.json
     #mount-changelog  ← changelog.json
   Los textos de los JSON se insertan siempre con textContent (nunca como HTML).
   Expone FN.info.focus(tipo, id) para que el buscador (search.js) salte a un resultado. */
(function () {
  'use strict';
  var FN = window.FN = window.FN || {};
  var CFG = window.FN_CONFIG || {};
  var U = FN.util;
  var L = function (o) { return FN.i18n.l(o); };

  /* ====================================================================
     Textos propios (los que aún no están en data/i18n.json)
     ==================================================================== */
  var TX = {
    es: {
      'ri.nodata': 'No se pudo cargar {file}.',
      'ri.os.windows': 'Windows', 'ri.os.linux': 'Linux', 'ri.os.macos': 'macOS',
      'ri.calc.cpu': 'Clase de CPU', 'ri.calc.gpu': 'Clase de GPU', 'ri.calc.ram': 'RAM',
      'ri.calc.channel': 'Canales de RAM', 'ri.calc.storage': 'Almacenamiento',
      'ri.calc.choose': 'Elige…',
      'ri.calc.incomplete': 'Completa los cinco campos para calcular.',
      'ri.calc.result': 'Resultado',
      'ri.calc.none': 'Sin observaciones para esta combinación.',
      'ri.sev.warn': 'Atención', 'ri.sev.info': 'Dato', 'ri.sev.ok': 'Bien',
      'ri.goal.ram': 'RAM orientativa', 'ri.goal.channel': 'Canales de RAM',
      'ri.goal.gpu': 'GPU mínima / cómoda', 'ri.goal.storage': 'Almacenamiento',
      'ri.goal.ram.value': '{n} GB o más',
      'ri.goal.channel.dual': 'Dual Channel', 'ri.goal.channel.any': 'Indistinto',
      'ri.goal.storage.ssd': 'SSD', 'ri.goal.storage.nvme': 'SSD NVMe',
      'ri.gap.title': 'Frente a tu equipo',
      'ri.gap.needcalc': 'Usa la calculadora de arriba y pulsa «Calcular» para ver cómo se compara tu equipo.',
      'ri.gap.none': 'Tu configuración cumple esta orientación. Aun así, consulta siempre los requisitos oficiales.',
      'ri.gap.ram': 'RAM: tienes {have} GB y la orientación es {need} GB.',
      'ri.gap.channel': 'RAM en Single Channel: la orientación es Dual Channel.',
      'ri.gap.gpu.min': 'GPU: por debajo del mínimo orientativo ({label}).',
      'ri.gap.gpu.comfort': 'GPU: llegas al mínimo, pero no al nivel cómodo ({label}).',
      'ri.gap.storage': 'Almacenamiento: la orientación es {need}.',
      'ri.purchase.title': 'Si toca comprar',
      'ri.need.storage-hdd-to-ssd': 'Pasar de HDD a SSD',
      'ri.need.ram-upgrade': 'Ampliar la RAM',
      'ri.need.gpu-upgrade': 'Cambiar la GPU',
      'ri.aff.note': 'Los enlaces marcados como afiliado pueden darle una comisión a FastNeat sin costo extra para ti. Antes de comprar, verifica que el vendedor envíe a Paraguay o tu país de Latinoamérica, y revisa costos de envío internacional e impuestos de importación.',
      'ri.slot.ram-ddr4-sodimm': 'RAM DDR4 SO-DIMM (laptop)', 'ri.slot.ram-ddr4-dimm': 'RAM DDR4 DIMM (escritorio)',
      'ri.slot.ram-ddr5-sodimm': 'RAM DDR5 SO-DIMM (laptop)', 'ri.slot.ram-ddr5-dimm': 'RAM DDR5 DIMM (escritorio)',
      'ri.slot.ssd-nvme': 'SSD NVMe', 'ri.slot.ssd-sata': 'SSD SATA',
      'ri.slot.gpu-entry': 'GPU de entrada', 'ri.slot.gpu-mid': 'GPU media',
      'ri.slot.psu-certified': 'Fuente certificada', 'ri.slot.thermal-paste': 'Pasta térmica',
      'ri.slot.thermal-pad-ptm': 'Almohadilla térmica PTM', 'ri.slot.isopropyl-alcohol': 'Alcohol isopropílico',
      'ri.slot.laptop-refresh': 'Laptop de reemplazo', 'ri.slot.desktop-refresh': 'PC de reemplazo',
      'ri.wear.myth': 'Mito', 'ri.wear.signs': 'Señales de throttling', 'ri.wear.fix': 'Qué hacer', 'ri.wear.ssd': 'SSD',
      'ri.rescue.gui': 'Por interfaz gráfica', 'ri.rescue.cmds': 'Comandos',
      'ri.rescue.universal': 'Universales', 'ri.rescue.base': 'Según tu base',
      'ri.rescue.after': 'Después de instalar paquetes',
      'ri.tool.site': 'Sitio oficial',
      'ri.sw.all': 'Todas',
      'soft.os.label': 'Filtrar por sistema operativo',
      'soft.os.all': 'Todos',
      'soft.os.short.windows': 'Win',
      'soft.os.short.linux': 'Linux',
      'soft.os.short.macos': 'macOS',
      'soft.link.guide': 'Guía oficial',
      'ri.sw.ublock.link': 'Repositorio oficial de uBlock Origin',
      'ri.sw.col.name': 'Nombre', 'ri.sw.col.cat': 'Categoría', 'ri.sw.col.lic': 'Licencia',
      'ri.sw.col.compat': 'En tu sistema', 'ri.sw.col.links': 'Enlaces',
      'ri.sw.lic.open': 'Código abierto', 'ri.sw.lic.freeware-closed': 'Gratis, código cerrado',
      'ri.sw.site': 'Sitio', 'ri.sw.repo': 'Código', 'ri.sw.linux': 'Alternativas en Linux:',
      'ri.sw.empty': 'No hay software para esta combinación de sistema y categoría.',
      'ri.laptop.pick': 'Elige tu marca',
      'ri.laptop.hint': 'Selecciona la marca de tu laptop para ver qué software de fábrica sobra y con qué reemplazarlo.',
      'ri.laptop.factory': 'Software de fábrica', 'ri.laptop.replace': 'Reemplazos ligeros',
      'ri.laptop.linux': 'Alternativas en Linux', 'ri.laptop.uninstall': 'Para localizarlo antes de desinstalar',
      'ri.laptop.generic': 'Comando genérico para localizar un programa instalado',
      'ri.drv.steps': 'Pasos', 'ri.drv.safemode': 'Modo seguro',
      'ri.drv.ddu': 'Desinstalar el driver gráfico', 'ri.drv.nv': 'NVIDIA a la carta',
      'ri.drv.decision': 'Qué driver usar', 'ri.drv.check': 'Comprobar qué driver usas',
      'ri.drv.nvidia': 'NVIDIA propietario por distribución', 'ri.drv.revert': 'Volver atrás',
      'ri.drv.macos': 'En macOS los drivers gráficos vienen con el sistema y se actualizan con macOS: no hay nada que instalar aparte.',
      'ri.chk.hint': 'Tus marcas se guardan solo en este navegador.', 'ri.chk.go': 'Ir',
      'ri.bios.what': 'Qué hace', 'ri.bios.how': 'Cómo', 'ri.bios.warn': 'Precaución',
      'ri.smoke.count': '{n} trucos',
      'ri.smoke.report': 'Reportar un truco para analizar',
      'ri.bench.glossary': 'Glosario', 'ri.bench.protocol': 'Protocolo', 'ri.bench.tools': 'Herramientas',
      'ri.cl.empty': 'Todavía no hay entradas.'
    },
    en: {
      'ri.nodata': 'Could not load {file}.',
      'ri.os.windows': 'Windows', 'ri.os.linux': 'Linux', 'ri.os.macos': 'macOS',
      'ri.calc.cpu': 'CPU class', 'ri.calc.gpu': 'GPU class', 'ri.calc.ram': 'RAM',
      'ri.calc.channel': 'RAM channels', 'ri.calc.storage': 'Storage',
      'ri.calc.choose': 'Choose…',
      'ri.calc.incomplete': 'Fill in all five fields to calculate.',
      'ri.calc.result': 'Result',
      'ri.calc.none': 'No remarks for this combination.',
      'ri.sev.warn': 'Heads up', 'ri.sev.info': 'Info', 'ri.sev.ok': 'Good',
      'ri.goal.ram': 'Guideline RAM', 'ri.goal.channel': 'RAM channels',
      'ri.goal.gpu': 'Minimum / comfortable GPU', 'ri.goal.storage': 'Storage',
      'ri.goal.ram.value': '{n} GB or more',
      'ri.goal.channel.dual': 'Dual Channel', 'ri.goal.channel.any': 'Either',
      'ri.goal.storage.ssd': 'SSD', 'ri.goal.storage.nvme': 'NVMe SSD',
      'ri.gap.title': 'Compared with your machine',
      'ri.gap.needcalc': 'Use the calculator above and press «Calculate» to see how your machine compares.',
      'ri.gap.none': 'Your setup meets this guideline. Still, always check the official requirements.',
      'ri.gap.ram': 'RAM: you have {have} GB and the guideline is {need} GB.',
      'ri.gap.channel': 'RAM is Single Channel: the guideline is Dual Channel.',
      'ri.gap.gpu.min': 'GPU: below the guideline minimum ({label}).',
      'ri.gap.gpu.comfort': 'GPU: you reach the minimum but not the comfortable level ({label}).',
      'ri.gap.storage': 'Storage: the guideline is {need}.',
      'ri.purchase.title': 'If buying is needed',
      'ri.need.storage-hdd-to-ssd': 'Move from HDD to SSD',
      'ri.need.ram-upgrade': 'Upgrade RAM',
      'ri.need.gpu-upgrade': 'Change the GPU',
      'ri.aff.note': 'Links marked as affiliate may earn FastNeat a commission at no extra cost to you. Before buying, check that the seller ships to Paraguay or your Latin American country, and review international shipping costs and import taxes.',
      'ri.slot.ram-ddr4-sodimm': 'DDR4 SO-DIMM RAM (laptop)', 'ri.slot.ram-ddr4-dimm': 'DDR4 DIMM RAM (desktop)',
      'ri.slot.ram-ddr5-sodimm': 'DDR5 SO-DIMM RAM (laptop)', 'ri.slot.ram-ddr5-dimm': 'DDR5 DIMM RAM (desktop)',
      'ri.slot.ssd-nvme': 'NVMe SSD', 'ri.slot.ssd-sata': 'SATA SSD',
      'ri.slot.gpu-entry': 'Entry GPU', 'ri.slot.gpu-mid': 'Mid GPU',
      'ri.slot.psu-certified': 'Certified PSU', 'ri.slot.thermal-paste': 'Thermal paste',
      'ri.slot.thermal-pad-ptm': 'PTM thermal pad', 'ri.slot.isopropyl-alcohol': 'Isopropyl alcohol',
      'ri.slot.laptop-refresh': 'Replacement laptop', 'ri.slot.desktop-refresh': 'Replacement PC',
      'ri.wear.myth': 'Myth', 'ri.wear.signs': 'Throttling signs', 'ri.wear.fix': 'What to do', 'ri.wear.ssd': 'SSD',
      'ri.rescue.gui': 'Through the graphical interface', 'ri.rescue.cmds': 'Commands',
      'ri.rescue.universal': 'Universal', 'ri.rescue.base': 'For your base',
      'ri.rescue.after': 'After installing packages',
      'ri.tool.site': 'Official site',
      'ri.sw.all': 'All',
      'soft.os.label': 'Filter by operating system',
      'soft.os.all': 'All',
      'soft.os.short.windows': 'Win',
      'soft.os.short.linux': 'Linux',
      'soft.os.short.macos': 'macOS',
      'soft.link.guide': 'Official guide',
      'ri.sw.ublock.link': 'Official uBlock Origin repository',
      'ri.sw.col.name': 'Name', 'ri.sw.col.cat': 'Category', 'ri.sw.col.lic': 'License',
      'ri.sw.col.compat': 'On your system', 'ri.sw.col.links': 'Links',
      'ri.sw.lic.open': 'Open source', 'ri.sw.lic.freeware-closed': 'Free, closed source',
      'ri.sw.site': 'Site', 'ri.sw.repo': 'Source', 'ri.sw.linux': 'Linux alternatives:',
      'ri.sw.empty': 'There is no software for this OS and category combination.',
      'ri.laptop.pick': 'Choose your brand',
      'ri.laptop.hint': 'Pick your laptop brand to see which factory software is dead weight and what replaces it.',
      'ri.laptop.factory': 'Factory software', 'ri.laptop.replace': 'Lightweight replacements',
      'ri.laptop.linux': 'Linux alternatives', 'ri.laptop.uninstall': 'To locate it before uninstalling',
      'ri.laptop.generic': 'Generic command to locate an installed program',
      'ri.drv.steps': 'Steps', 'ri.drv.safemode': 'Safe Mode',
      'ri.drv.ddu': 'Uninstall the graphics driver', 'ri.drv.nv': 'NVIDIA à la carte',
      'ri.drv.decision': 'Which driver to use', 'ri.drv.check': 'Check which driver you use',
      'ri.drv.nvidia': 'Proprietary NVIDIA per distribution', 'ri.drv.revert': 'Going back',
      'ri.drv.macos': 'On macOS graphics drivers ship with the system and update with macOS: there is nothing to install separately.',
      'ri.chk.hint': 'Your ticks are saved only in this browser.', 'ri.chk.go': 'Go',
      'ri.bios.what': 'What it does', 'ri.bios.how': 'How', 'ri.bios.warn': 'Caution',
      'ri.smoke.count': '{n} tricks',
      'ri.smoke.report': 'Report a trick to analyze',
      'ri.bench.glossary': 'Glossary', 'ri.bench.protocol': 'Protocol', 'ri.bench.tools': 'Tools',
      'ri.cl.empty': 'No entries yet.'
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

  /* ====================================================================
     Utilidades
     ==================================================================== */
  function mount(id) { return U.$('#mount-' + id); }

  function osFam() {
    var o = (FN.state && FN.state.os) || '';
    if (o.indexOf('windows') === 0) return 'windows';
    if (o === 'linux') return 'linux';
    if (o.indexOf('macos') === 0) return 'macos';
    return 'windows';
  }

  function osLabel(k) {
    var v = t('ri.os.' + k);
    return v === 'ri.os.' + k ? k : v;
  }

  function osIcon(os) {
    return (typeof FN.osIcon === 'function' && os) ? FN.osIcon(os) : null;
  }

  function osBadge(os, label) {
    var ico = osIcon(os);
    return U.el('span', { class: 'badge' }, ico, ico ? ' ' : null, label);
  }

  function osHeading(os, label) {
    var ico = osIcon(os);
    return U.el('h4', { class: 'os-heading' }, ico, ico ? ' ' : null, label);
  }

  function famOrder() {
    var cur = osFam();
    return [cur].concat(['windows', 'linux', 'macos'].filter(function (f) { return f !== cur; }));
  }

  function famTabs() {
    return ['windows', 'linux', 'macos'].map(function (f) { return { id: f, label: osLabel(f) }; });
  }

  function find(arr, id) {
    var out = null;
    (arr || []).forEach(function (x) { if (!out && x && x.id === id) out = x; });
    return out;
  }

  function noData(file) {
    return U.el('div', { class: 'empty', text: t('ri.nodata', { file: file }) });
  }

  function section(title) {
    var kids = Array.prototype.slice.call(arguments, 1);
    return U.el('div', { class: 'section-block' }, U.el('h3', { text: title }), kids);
  }

  function syncTabs(wrap, currentId, attrName) {
    Array.prototype.forEach.call(wrap.children, function (btn) {
      var on = btn.getAttribute(attrName) === currentId;
      btn.className = 'pill' + (on ? ' is-active' : '');
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  function keepAnchor(el, fn) {
    var top = el && el.getBoundingClientRect ? el.getBoundingClientRect().top : null;
    fn();
    if (top !== null && el && el.parentNode) {
      var diff = el.getBoundingClientRect().top - top;
      if (Math.abs(diff) > 1) window.scrollBy(0, diff);
    }
  }

  function code(cmd, shell) {
    return U.el('div', { class: 'code' },
      U.el('div', { class: 'code-head' },
        U.el('span', { class: 'mono', text: shell || 'shell' }),
        U.copyButton(function () { return cmd; })),
      U.el('pre', null, U.el('code', { text: cmd })));
  }

  function cmdEntry(c) {
    return U.el('div', { class: 'entry' },
      c.desc ? U.el('p', { text: L(c.desc) }) : null,
      c.requires_admin ? U.el('div', { class: 'badges' }, U.el('span', { class: 'badge risk-intermedio', text: t('ficha.admin') })) : null,
      code(c.cmd, c.shell));
  }

  function cmdList(arr) {
    return U.el('div', null, (arr || []).map(cmdEntry));
  }

  function richText(v) {
    var x = (v && typeof v === 'object' && !Array.isArray(v)) ? L(v) : v;
    if (Array.isArray(x)) {
      return U.el('ol', { class: 'steps' }, x.map(function (s) { return U.el('li', { text: String(s) }); }));
    }
    if (x === undefined || x === null || x === '') return null;
    return U.el('p', { text: String(x) });
  }

  function textList(arr) {
    return U.el('ul', null, (arr || []).map(function (s) { return U.el('li', { text: L(s) }); }));
  }

  function toolList(arr) {
    return U.el('div', { class: 'grid cols-2' }, (arr || []).map(function (x) {
      var title = x.url && U.safeUrl(x.url)
        ? U.el('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer', text: x.name })
        : U.el('span', { text: x.name });
      return U.el('div', { class: 'card' },
        U.el('h4', null, title),
        x.use ? U.el('p', { text: L(x.use) }) : null,
        x.how ? U.el('p', { text: L(x.how) }) : null,
        x.winget ? code(x.winget, 'cmd') : null,
        x.cmd ? code(x.cmd, x.shell || 'bash') : null,
        x.log_cmd ? code(x.log_cmd, 'bash') : null,
        x.note ? U.el('p', { class: 'muted', text: L(x.note) }) : null);
    }));
  }

  /* Enlaces de afiliado: solo aparecen si config.js tiene URL para ese slot. */
  function slotChips(slots) {
    var aff = CFG.affiliates || {};
    var links = aff.links || {};
    var label = aff.label || '[Afiliado]';
    var chips = (slots || []).map(function (s) {
      var url = links[s];
      if (!url || !U.safeUrl(url)) return null;
      return U.el('a', {
        class: 'badge affiliate', href: url, target: '_blank', rel: 'sponsored noopener noreferrer',
        text: t('ri.slot.' + s) + ' ' + label
      });
    }).filter(Boolean);
    if (!chips.length) return null;
    return U.el('div', { class: 'stack' },
      U.el('div', { class: 'badges' }, chips),
      U.el('p', { class: 'muted', text: t('ri.aff.note') }));
  }

  function scrollToInfo(key) {
    setTimeout(function () {
      var target = null;
      U.$$('[data-info-id]').forEach(function (n) { if (!target && n.getAttribute('data-info-id') === key) target = n; });
      if (!target) return;
      var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (target.scrollIntoView) target.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'center' });
      target.classList.add('is-selected');
      setTimeout(function () { target.classList.remove('is-selected'); }, 2600);
    }, 60);
  }

  /* ====================================================================
     HARDWARE
     ==================================================================== */
  var calc = { cpu: '', gpu: '', ram: '', channel: '', storage: '' };
  var calcTouched = {};
  var calcResult = false;
  var goalId = null;
  var elCalcOut = null;
  var elGoalBody = null;

  function ramToGb(id) {
    var map = { '<=2': 2, '4': 4, '8': 8, '16': 16, '32+': 32 };
    return map[id] || null;
  }

  function prefillCalc() {
    var s = FN.state || {};
    var gb = ramToGb(s.ramCapacity);
    var map = { cpu: s.cpuClass, ram: gb ? String(gb) : '', channel: s.ramChannel, storage: s.storage };
    Object.keys(map).forEach(function (k) {
      if (!calcTouched[k]) calc[k] = map[k] ? String(map[k]) : '';
    });
  }

  function facts() {
    var hw = FN.data.get('hardware');
    if (!hw || !hw.bottleneck) return null;
    if (!calc.cpu || !calc.gpu || !calc.ram || !calc.channel || !calc.storage) return null;
    var cpu = find(hw.bottleneck.cpu_tiers, calc.cpu);
    var gpu = find(hw.bottleneck.gpu_tiers, calc.gpu);
    if (!cpu || !gpu) return null;
    return {
      cpu_tier: cpu.tier, gpu_tier: gpu.tier, diff: gpu.tier - cpu.tier,
      ram_gb: Number(calc.ram), channel: calc.channel, storage: calc.storage,
      gpu_integrated: !!gpu.integrated
    };
  }

  function cond(c, f) {
    var v = f[c.fact];
    switch (c.op) {
      case 'eq': return v === c.value;
      case 'ne': return v !== c.value;
      case 'gte': return v >= c.value;
      case 'lte': return v <= c.value;
      case 'gt': return v > c.value;
      case 'lt': return v < c.value;
      case 'between': return v >= c.min && v <= c.max;
      default: return false;
    }
  }

  function tierLabel(tiers, n) {
    var out = '';
    (tiers || []).forEach(function (x) { if (x.tier === n) out = L(x.label); });
    return out;
  }

  function selectField(label, id, options, value, onChange) {
    var sel = U.el('select', { id: id });
    sel.appendChild(U.el('option', { value: '', text: t('ri.calc.choose') }));
    options.forEach(function (o) {
      var op = U.el('option', { value: o.value, text: o.label });
      if (String(o.value) === String(value)) op.selected = true;
      sel.appendChild(op);
    });
    sel.addEventListener('change', function () { onChange(sel.value); });
    return U.el('div', { class: 'field' }, U.el('label', { 'for': id, text: label }), sel);
  }

  function renderCalcOut() {
    if (!elCalcOut) return;
    U.clear(elCalcOut);
    if (!calcResult) return;
    var hw = FN.data.get('hardware');
    var f = facts();
    if (!f) {
      elCalcOut.appendChild(U.el('div', { class: 'notice warn', text: t('ri.calc.incomplete') }));
      return;
    }
    var order = { warn: 0, info: 1, ok: 2 };
    var rules = ((hw.bottleneck || {}).rules || []).filter(function (r) {
      return (r.when || []).every(function (c) { return cond(c, f); });
    }).sort(function (a, b) { return (order[a.severity] || 9) - (order[b.severity] || 9); });

    elCalcOut.appendChild(U.el('h4', { text: t('ri.calc.result') }));
    if (!rules.length) elCalcOut.appendChild(U.el('p', { class: 'muted', text: t('ri.calc.none') }));
    rules.forEach(function (r) {
      var sev = r.severity || 'info';
      elCalcOut.appendChild(U.el('div', { class: 'notice' + (sev === 'warn' ? ' warn' : '') },
        U.el('strong', { text: t('ri.sev.' + sev) }),
        U.el('p', { text: L(r.message) })));
    });

    /* Qué comprar, solo si los datos lo justifican */
    var needs = [];
    if (f.storage === 'hdd') needs.push('storage-hdd-to-ssd');
    if (f.ram_gb <= 8 || f.channel === 'single') needs.push('ram-upgrade');
    if (f.diff <= -2 && FN.state.device !== 'laptop') needs.push('gpu-upgrade');
    var items = (hw.purchase_map || []).filter(function (p) { return needs.indexOf(p.need) >= 0; });
    if (items.length) {
      elCalcOut.appendChild(U.el('h4', { text: t('ri.purchase.title') }));
      items.forEach(function (p) {
        elCalcOut.appendChild(U.el('div', { class: 'card' },
          U.el('h4', { text: t('ri.need.' + p.need) }),
          U.el('p', { text: L(p.note) }),
          p.need === 'ram-upgrade' ? U.el('p', { class: 'muted', text: t('hw.dimm.note') }) : null,
          slotChips(p.affiliate_slot)));
      });
    }

    /* Consejo de renovación */
    var ra = hw.renewal_advice;
    if (ra && (FN.state.ramGeneration === 'ddr2' || calc.cpu === 'c-old2')) {
      var want = FN.state.device === 'laptop' ? 'laptop-refresh' : 'desktop-refresh';
      var slots = (ra.affiliate_slots || []).filter(function (s) { return s === want; });
      elCalcOut.appendChild(U.el('div', { class: 'notice' },
        U.el('strong', { text: t('hw.renewal.title') }),
        U.el('p', { text: L(ra.message) }),
        U.el('p', { text: L(ra.second_life) }),
        U.el('p', { text: L(ra.buy_guidance) }),
        slotChips(slots)));
    }
  }

  function renderGoalBody() {
    if (!elGoalBody) return;
    U.clear(elGoalBody);
    var hw = FN.data.get('hardware');
    if (!hw) return;
    var g = find(hw.goals, goalId);
    if (!g) return;
    var tiers = (hw.bottleneck || {}).gpu_tiers || [];
    var gd = g.guidance || {};
    var rows = [];
    if (gd.ram_gb_min) rows.push(['ri.goal.ram', t('ri.goal.ram.value', { n: gd.ram_gb_min })]);
    if (gd.channel) rows.push(['ri.goal.channel', t('ri.goal.channel.' + gd.channel)]);
    if (gd.gpu_tier_min) {
      var lm = tierLabel(tiers, gd.gpu_tier_min);
      var lc = tierLabel(tiers, gd.gpu_tier_comfort);
      rows.push(['ri.goal.gpu', (lm || gd.gpu_tier_min) + (gd.gpu_tier_comfort && gd.gpu_tier_comfort !== gd.gpu_tier_min ? ' / ' + (lc || gd.gpu_tier_comfort) : '')]);
    }
    if (gd.storage) rows.push(['ri.goal.storage', t('ri.goal.storage.' + gd.storage)]);

    var dl = U.el('dl', { class: 'kv' });
    rows.forEach(function (r) {
      dl.appendChild(U.el('dt', { text: t(r[0]) }));
      dl.appendChild(U.el('dd', { text: r[1] }));
    });

    elGoalBody.appendChild(U.el('p', { text: L(g.text) }));
    elGoalBody.appendChild(dl);

    var f = calcResult ? facts() : null;
    var gapBox = U.el('div', { class: 'stack' }, U.el('h4', { text: t('ri.gap.title') }));
    if (!f) {
      gapBox.appendChild(U.el('p', { class: 'muted', text: t('ri.gap.needcalc') }));
    } else {
      var gaps = [];
      if (gd.ram_gb_min && f.ram_gb < gd.ram_gb_min) gaps.push(t('ri.gap.ram', { have: f.ram_gb, need: gd.ram_gb_min }));
      if (gd.channel === 'dual' && f.channel === 'single') gaps.push(t('ri.gap.channel'));
      if (gd.gpu_tier_min) {
        if (f.gpu_tier < gd.gpu_tier_min) gaps.push(t('ri.gap.gpu.min', { label: tierLabel(tiers, gd.gpu_tier_min) }));
        else if (gd.gpu_tier_comfort && f.gpu_tier < gd.gpu_tier_comfort) gaps.push(t('ri.gap.gpu.comfort', { label: tierLabel(tiers, gd.gpu_tier_comfort) }));
      }
      if (gd.storage === 'ssd' && f.storage === 'hdd') gaps.push(t('ri.gap.storage', { need: t('ri.goal.storage.ssd') }));
      if (gd.storage === 'nvme' && f.storage !== 'nvme') gaps.push(t('ri.gap.storage', { need: t('ri.goal.storage.nvme') }));
      if (!gaps.length) gapBox.appendChild(U.el('p', { text: t('ri.gap.none') }));
      else gapBox.appendChild(U.el('ul', null, gaps.map(function (x) { return U.el('li', { text: x }); })));
    }
    elGoalBody.appendChild(gapBox);
  }

  function renderHardware() {
    var m = mount('hardware');
    if (!m) return;
    U.clear(m);
    var hw = FN.data.get('hardware');
    if (!hw) { m.appendChild(noData('hardware.json')); return; }
    var po = FN.data.get('profile-options') || {};
    var b = hw.bottleneck || {};
    if (!goalId && (hw.goals || []).length) goalId = hw.goals[hw.goals.length - 1].id;
    if (!find(hw.goals, goalId) && (hw.goals || []).length) goalId = hw.goals[0].id;

    m.appendChild(U.el('div', { class: 'notice' }, U.el('p', { text: L(hw.disclaimer) || t('hw.disclaimer') })));

    /* --- Calculadora --- */
    function onChange(key) {
      return function (v) {
        calc[key] = v;
        calcTouched[key] = true;
        calcResult = false;
        renderCalcOut();
        renderGoalBody();
      };
    }
    var ramOpts = (po.ram_capacity || []).map(function (o) {
      return { value: String(ramToGb(o.id) || ''), label: L(o.label) };
    }).filter(function (o) { return o.value; });

    elCalcOut = U.el('div', { class: 'stack' });
    var form = U.el('div', { class: 'form-grid' },
      selectField(t('ri.calc.cpu'), 'calc-cpu', (po.cpu_class || []).map(function (o) { return { value: o.id, label: L(o.label) }; }), calc.cpu, onChange('cpu')),
      selectField(t('ri.calc.gpu'), 'calc-gpu', (b.gpu_tiers || []).map(function (o) { return { value: o.id, label: L(o.label) }; }), calc.gpu, onChange('gpu')),
      selectField(t('ri.calc.ram'), 'calc-ram', ramOpts, calc.ram, onChange('ram')),
      selectField(t('ri.calc.channel'), 'calc-channel', (po.ram_channels || []).map(function (o) { return { value: o.id, label: L(o.label) }; }), calc.channel, onChange('channel')),
      selectField(t('ri.calc.storage'), 'calc-storage', (po.storage || []).map(function (o) { return { value: o.id, label: L(o.label) }; }), calc.storage, onChange('storage')));

    m.appendChild(U.el('div', { class: 'card stack' },
      U.el('h3', { text: t('hw.bottleneck.title') }),
      form,
      U.el('div', { class: 'row' }, U.el('button', {
        type: 'button', class: 'btn btn-primary', text: t('hw.bottleneck.run'),
        onclick: function () { calcResult = true; renderCalcOut(); renderGoalBody(); }
      })),
      elCalcOut));

    /* --- Objetivos (sin reconstruir #mount-hardware ni saltar el scroll) --- */
    elGoalBody = U.el('div', { class: 'stack' });
    var goalPills = U.el('div', { class: 'pills', role: 'group', 'aria-label': t('hw.goal.title') }, (hw.goals || []).map(function (g) {
      var on = g.id === goalId;
      return U.el('button', {
        type: 'button', class: 'pill' + (on ? ' is-active' : ''), 'aria-pressed': String(on), text: L(g.label),
        dataset: { infoId: 'hardware:' + g.id },
        onclick: function () {
          if (goalId === g.id) return;
          goalId = g.id;
          syncTabs(goalPills, 'hardware:' + goalId, 'data-info-id');
          keepAnchor(goalPills, renderGoalBody);
        }
      });
    }));
    m.appendChild(section(t('hw.goal.title'), goalPills, U.el('div', { class: 'card stack' }, elGoalBody)));

    /* --- Checklist de compra segura --- */
    if ((hw.safe_purchase_checklist || []).length) {
      m.appendChild(section(t('hw.checklist.title'), U.el('div', { class: 'card' }, textList(hw.safe_purchase_checklist))));
    }

    /* --- Desgaste, temperaturas, undervolt --- */
    var w = hw.wear_thermal;
    if (w) {
      var wearKids = [
        w.myth ? U.el('div', { class: 'notice' }, U.el('strong', { text: t('ri.wear.myth') }), U.el('p', { text: L(w.myth) })) : null,
        w.signs ? U.el('div', { class: 'card' }, U.el('h4', { text: t('ri.wear.signs') }), U.el('p', { text: L(w.signs) })) : null,
        w.fix ? U.el('div', { class: 'card' }, U.el('h4', { text: t('ri.wear.fix') }), U.el('p', { text: L(w.fix) })) : null,
        slotChips(w.affiliate_slots),
        w.ssd_full ? U.el('div', { class: 'card' }, U.el('h4', { text: t('ri.wear.ssd') }), U.el('p', { text: L(w.ssd_full) })) : null
      ];
      m.appendChild(section(t('hw.wear.title'), wearKids));

      var uv = w.undervolt;
      if (uv) {
        var uvKids = [];
        if (uv.warning) uvKids.push(U.el('div', { class: 'notice danger' }, U.el('p', { text: L(uv.warning) })));
        Object.keys(uv).forEach(function (k) {
          if (k === 'warning' || !Array.isArray(uv[k])) return;
          uvKids.push(osHeading(k, osLabel(k)));
          uvKids.push(toolList(uv[k]));
        });
        m.appendChild(section(t('hw.undervolt.title'), uvKids));
      }
    }

    /* --- Batería --- */
    var bat = hw.battery;
    if (bat) {
      var cmds = (bat.commands || []).slice().sort(function (a, c) {
        return famOrder().indexOf(a.os) - famOrder().indexOf(c.os);
      });
      m.appendChild(section(t('hw.battery.title'),
        cmds.map(function (c) {
          return U.el('div', { class: 'entry' },
            U.el('div', { class: 'badges' }, osBadge(c.os, osLabel(c.os))),
            c.desc ? U.el('p', { text: L(c.desc) }) : null,
            code(c.cmd, c.shell));
        }),
        bat.advice ? U.el('div', { class: 'notice' }, U.el('p', { text: L(bat.advice) })) : null));
    }

    renderCalcOut();
    renderGoalBody();
  }

  /* ====================================================================
     RESCATE
     ==================================================================== */
  var rescueTab = null;
  var rescueBase = null;

  function renderRescue() {
    var m = mount('rescue');
    if (!m) return;
    U.clear(m);
    var r = FN.data.get('rescue');
    if (!r) { m.appendChild(noData('rescue.json')); return; }
    if (!rescueTab) rescueTab = osFam();

    var body = U.el('div', { class: 'stack' });
    var osTabs = U.el('div', { class: 'tabs', role: 'group', 'aria-label': t('nav.inspection') }, famTabs().map(function (it) {
      var on = it.id === rescueTab;
      var ico = osIcon(it.id);
      return U.el('button', {
        type: 'button', class: 'pill' + (on ? ' is-active' : ''), 'aria-pressed': String(on),
        dataset: { tab: it.id },
        onclick: function () {
          if (rescueTab === it.id) return;
          rescueTab = it.id;
          syncTabs(osTabs, rescueTab, 'data-tab');
          keepAnchor(osTabs, fillBody);
        }
      }, ico, ico ? ' ' : null, it.label);
    }));

    function fillBody() {
      U.clear(body);
      var ins = (r.inspection || {})[rescueTab] || {};
      var native = [];
      if (rescueTab === 'windows') {
        if ((ins.gui || []).length) {
          native.push(U.el('h4', { text: t('ri.rescue.gui') }));
          native.push(U.el('div', { class: 'card' }, textList(ins.gui)));
        }
        native.push(U.el('h4', { text: t('ri.rescue.cmds') }));
        native.push(cmdList(ins.commands));
      } else if (rescueTab === 'linux') {
        native.push(U.el('h4', { text: t('ri.rescue.universal') }));
        native.push(cmdList(ins.universal));
        var bases = Object.keys(ins.by_base || {});
        if (bases.length) {
          var cur = (rescueBase && bases.indexOf(rescueBase) >= 0) ? rescueBase
            : (bases.indexOf(FN.state.linuxBase) >= 0 ? FN.state.linuxBase : bases[0]);
          rescueBase = cur;
          var baseCmds = U.el('div', { class: 'stack' }, cmdList(ins.by_base[cur]));
          var baseTabs = U.el('div', { class: 'tabs', role: 'group', 'aria-label': t('ri.rescue.base') }, bases.map(function (x) {
            var on = x === cur;
            return U.el('button', {
              type: 'button', class: 'pill' + (on ? ' is-active' : ''), 'aria-pressed': String(on),
              dataset: { base: x }, text: x,
              onclick: function () {
                if (rescueBase === x) return;
                rescueBase = x;
                syncTabs(baseTabs, x, 'data-base');
                keepAnchor(baseTabs, function () {
                  U.clear(baseCmds);
                  baseCmds.appendChild(cmdList(ins.by_base[x]));
                });
              }
            });
          }));
          native.push(U.el('h4', { text: t('ri.rescue.base') }), baseTabs, baseCmds);
        }
        if ((ins.after_install || []).length) {
          native.push(U.el('h4', { text: t('ri.rescue.after') }));
          native.push(cmdList(ins.after_install));
        }
      } else {
        native.push(cmdList(ins.commands));
      }
      body.appendChild(section(t('insp.native'), native));

      var pu = r.portable_utilities || {};
      if ((pu[rescueTab] || []).length) {
        body.appendChild(section(t('insp.portable'),
          toolList(pu[rescueTab]),
          pu[rescueTab + '_note'] ? U.el('p', { class: 'muted', text: L(pu[rescueTab + '_note']) }) : null));
      }

      var fa = (r.first_aid || {})[rescueTab] || [];
      if (fa.length) {
        body.appendChild(section(t('insp.firstaid'), fa.map(function (x) {
          return U.el('div', { class: 'card stack' },
            U.el('h4', { text: L(x.title) }), richText(x.steps), cmdList(x.commands));
        })));
      }
    }

    m.appendChild(osTabs);
    m.appendChild(body);
    fillBody();
  }

  /* ====================================================================
     SOFTWARE
     ==================================================================== */
  var swOs = 'all';
  var swCat = 'all';
  var swFocus = null;
  var OS_SHORT = { windows: 'soft.os.short.windows', linux: 'soft.os.short.linux', macos: 'soft.os.short.macos' };

  function compatKey() {
    if (swOs !== 'all' && swOs !== osFam()) {
      return swOs === 'windows' ? 'windows-11' : swOs;
    }
    var o = FN.state.os || '';
    if (o === 'windows-10-ltsc') return 'windows-10';
    if (o === 'windows-8') return 'windows-8-1';
    if (o.indexOf('macos') === 0) return 'macos';
    return o;
  }

  function renderSoftware() {
    var m = mount('software');
    if (!m) return;
    U.clear(m);
    var d = FN.data.get('software');
    if (!d) { m.appendChild(noData('software.json')); return; }
    var legend = d.compat_legend || {};
    var cats = d.categories || [];

    if (d.disclaimer) m.appendChild(U.el('div', { class: 'notice' }, U.el('p', { text: L(d.disclaimer) })));

    var osList = [{ id: 'all', label: t('soft.os.all') }].concat(famTabs());
    var pills = [{ id: 'all', label: t('ri.sw.all') }].concat(cats.map(function (c) { return { id: c.id, label: L(c.label) }; }));
    var tableWrap = U.el('div', { class: 'stack' }, buildSoftwareTable(d, legend, cats));

    var osTabs = U.el('div', { class: 'tabs', role: 'group', 'aria-label': t('soft.os.label') }, osList.map(function (it) {
      var on = it.id === swOs;
      var ico = it.id !== 'all' ? osIcon(it.id) : null;
      return U.el('button', {
        type: 'button', class: 'pill' + (on ? ' is-active' : ''), 'aria-pressed': String(on),
        dataset: { os: it.id },
        onclick: function () {
          if (swOs === it.id && !swFocus) return;
          swOs = it.id;
          swFocus = null;
          syncTabs(osTabs, swOs, 'data-os');
          keepAnchor(osTabs, function () {
            U.clear(tableWrap);
            tableWrap.appendChild(buildSoftwareTable(d, legend, cats));
          });
        }
      }, ico, ico ? ' ' : null, it.label);
    }));

    var catTabs = U.el('div', { class: 'tabs', role: 'group', 'aria-label': t('soft.table') }, pills.map(function (it) {
      var on = it.id === swCat;
      return U.el('button', {
        type: 'button', class: 'pill' + (on ? ' is-active' : ''), 'aria-pressed': String(on),
        dataset: { cat: it.id }, text: it.label,
        onclick: function () {
          if (swCat === it.id && !swFocus) return;
          swCat = it.id;
          swFocus = null;
          syncTabs(catTabs, swCat, 'data-cat');
          keepAnchor(catTabs, function () {
            U.clear(tableWrap);
            tableWrap.appendChild(buildSoftwareTable(d, legend, cats));
          });
        }
      });
    }));

    var osBox = U.el('div', { class: 'filter-box filter-box--os' }, osTabs);
    var catBox = U.el('div', { class: 'filter-box filter-box--cat' }, catTabs);
    m.appendChild(section(t('soft.table'), osBox, catBox, tableWrap));

    /* Consejos de navegador */
    var bt = d.browser_tips;
    if (bt) {
      var tips = (bt.memory || []).map(function (x) {
        return U.el('div', { class: 'card' }, U.el('h4', { text: L(x.browser) }), U.el('p', { text: L(x.tip) }));
      });
      var ub = bt.ublock ? U.el('div', { class: 'card' },
        U.el('p', { text: L(bt.ublock) }),
        bt.ublock_url && U.safeUrl(bt.ublock_url) ? U.el('p', null, U.el('a', { href: bt.ublock_url, target: '_blank', rel: 'noopener noreferrer', text: t('ri.sw.ublock.link') })) : null) : null;
      m.appendChild(section(t('soft.browser'), U.el('div', { class: 'grid cols-2' }, tips), ub));
    }
  }

  function buildSoftwareTable(d, legend, cats) {
    var key = compatKey();
    var allItems = d.items || [];
    var items = allItems.filter(function (x) {
      var catOk = swCat === 'all' || x.category === swCat;
      var osOk = swOs === 'all' || !Array.isArray(x.os) || x.os.indexOf(swOs) >= 0;
      return catOk && osOk;
    });
    var catOrder = {};
    cats.forEach(function (c, i) { catOrder[c.id] = i; });
    var idxOrder = {};
    allItems.forEach(function (x, i) { idxOrder[x.id] = i; });

    /* Respeta el orden de categorías y el orden del JSON (destacados primero dentro de su categoría) */
    items.sort(function (a, b) {
      var ca = catOrder[a.category] !== undefined ? catOrder[a.category] : 999;
      var cb = catOrder[b.category] !== undefined ? catOrder[b.category] : 999;
      if (ca !== cb) return ca - cb;
      if (!!b.featured !== !!a.featured) return b.featured ? 1 : -1;
      return (idxOrder[a.id] || 0) - (idxOrder[b.id] || 0);
    });

    var activeCat = swCat === 'all' ? null : find(cats, swCat);
    var catNote = activeCat && activeCat.note
      ? U.el('div', { class: 'notice' }, U.el('p', { text: L(activeCat.note) }))
      : null;

    if (!items.length) {
      var empty = U.el('div', { class: 'empty', text: t('ri.sw.empty') });
      return catNote ? U.el('div', { class: 'stack' }, catNote, empty) : empty;
    }

    var head = U.el('tr', null, ['ri.sw.col.name', 'ri.sw.col.cat', 'ri.sw.col.lic', 'ri.sw.col.compat', 'ri.sw.col.links'].map(function (k) {
      return U.el('th', { scope: 'col', text: t(k) });
    }));

    var rows = items.map(function (x) {
      var cat = find(cats, x.category);
      var val = (x.compat || {})[key] || 'check';
      var all = Object.keys(x.compat || {}).map(function (k) {
        return k + ': ' + L(legend[x.compat[k]] || x.compat[k]);
      }).join(' · ');
      var alt = (x.linux_alternatives || []).length ? t('ri.sw.linux') + ' ' + x.linux_alternatives.join(', ') : '';
      var osBadges = (swOs === 'all' && Array.isArray(x.os) && x.os.length)
        ? U.el('div', { class: 'badges', style: 'margin-top:.35rem' }, x.os.map(function (o) {
            return osBadge(o, t(OS_SHORT[o] || ('ri.os.' + o)));
          }))
        : null;
      var links = [
        x.url && U.safeUrl(x.url) ? U.el('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer', text: t('ri.sw.site') }) : null,
        x.guideUrl && U.safeUrl(x.guideUrl) ? U.el('a', { href: x.guideUrl, target: '_blank', rel: 'noopener noreferrer', text: t('soft.link.guide') }) : null,
        x.repo && U.safeUrl(x.repo) ? U.el('a', { href: x.repo, target: '_blank', rel: 'noopener noreferrer', text: t('ri.sw.repo') }) : null
      ].filter(Boolean);

      var tr = U.el('tr', { dataset: { infoId: 'software:' + x.id } },
        U.el('td', null,
          U.el('strong', { text: x.name }),
          x.featured ? ' ' : null,
          x.featured ? U.el('span', { class: 'badge', text: t('soft.featured') }) : null,
          x.affiliate ? ' ' : null,
          x.affiliate ? U.el('span', { class: 'badge affiliate', text: (CFG.affiliates || {}).label || '[Afiliado]' }) : null,
          x.note ? U.el('div', { class: 'muted', text: L(x.note) }) : null,
          osBadges,
          alt ? U.el('div', { class: 'faint', text: alt }) : null),
        U.el('td', { text: cat ? L(cat.label) : x.category }),
        U.el('td', { text: t('ri.sw.lic.' + x.license) === 'ri.sw.lic.' + x.license ? x.license : t('ri.sw.lic.' + x.license) }),
        U.el('td', null, U.el('span', { class: 'badge compat-' + val, title: all, text: L(legend[val] || val) })),
        U.el('td', null, links.length ? U.el('div', { class: 'row' }, links) : U.el('span', { class: 'muted', text: '—' })));
      if (swFocus === x.id) tr.classList.add('is-selected');
      return tr;
    });

    var tableBox = U.el('div', { class: 'table-wrap' },
      U.el('table', null, U.el('thead', null, head), U.el('tbody', null, rows)));
    return catNote ? U.el('div', { class: 'stack' }, catNote, tableBox) : tableBox;
  }

  /* ====================================================================
     LAPTOPS POR MARCA
     ==================================================================== */
  var lapBrand = null;

  function renderLaptops() {
    var m = mount('laptops');
    if (!m) return;
    U.clear(m);
    var d = FN.data.get('laptop-brands');
    if (!d) { m.appendChild(noData('laptop-brands.json')); return; }
    var brands = d.brands || [];
    var cur = find(brands, lapBrand) || find(brands, FN.state.brand);
    var detailWrap = U.el('div', { class: 'stack' });

    function drawBrand(b) {
      U.clear(detailWrap);
      if (!b) {
        detailWrap.appendChild(U.el('p', { class: 'muted', text: t('ri.laptop.hint') }));
        return;
      }
      var card = [U.el('h4', { text: b.label })];
      if ((b.factory_software || []).length) {
        card.push(U.el('p', { class: 'muted', text: t('ri.laptop.factory') }));
        card.push(U.el('div', { class: 'badges' }, b.factory_software.map(function (s) { return U.el('span', { class: 'badge', text: s }); })));
      }
      if ((b.replacements || []).length) {
        card.push(U.el('h4', { text: t('ri.laptop.replace') }));
        card.push(toolList(b.replacements.map(function (x) { return { name: x.name, url: x.url, use: x.desc }; })));
      }
      if ((b.linux_alternatives || []).length) {
        card.push(U.el('h4', { text: t('ri.laptop.linux') }));
        card.push(toolList(b.linux_alternatives.map(function (x) { return { name: x.name, url: x.url, use: x.desc }; })));
      }
      if (b.note) card.push(U.el('div', { class: 'notice' }, U.el('p', { text: L(b.note) })));
      if (b.uninstall_hint) {
        card.push(U.el('p', { class: 'muted', text: t('ri.laptop.uninstall') }));
        card.push(code(b.uninstall_hint, 'cmd'));
      }
      detailWrap.appendChild(U.el('div', { class: 'card stack' }, card));
    }

    var brandPills = U.el('div', { class: 'pills', role: 'group', 'aria-label': t('ri.laptop.pick') }, brands.map(function (b) {
      var on = cur && cur.id === b.id;
      return U.el('button', {
        type: 'button', class: 'pill' + (on ? ' is-active' : ''), 'aria-pressed': String(!!on),
        dataset: { brand: b.id }, text: b.label,
        onclick: function () {
          if (cur && cur.id === b.id && lapBrand === b.id) return;
          lapBrand = b.id;
          cur = b;
          syncTabs(brandPills, b.id, 'data-brand');
          keepAnchor(brandPills, function () { drawBrand(b); });
        }
      });
    }));

    var kids = [];
    if (d.intro) kids.push(U.el('p', { text: L(d.intro) }));
    kids.push(brandPills, detailWrap);
    drawBrand(cur);

    if (d.uninstall_generic) {
      kids.push(U.el('p', { class: 'muted', text: t('ri.laptop.generic') }));
      kids.push(code(d.uninstall_generic, 'cmd'));
    }
    m.appendChild(section(t('soft.brand'), kids));
  }

  /* ====================================================================
     DRIVERS
     ==================================================================== */
  var drvTab = null;
  var drvBase = null;

  function renderDrivers() {
    var m = mount('drivers');
    if (!m) return;
    U.clear(m);
    var d = FN.data.get('drivers');
    if (!d) { m.appendChild(noData('drivers.json')); return; }
    if (!drvTab) drvTab = osFam();

    var drvBody = U.el('div', { class: 'stack' });
    var osTabs = U.el('div', { class: 'tabs', role: 'group', 'aria-label': t('soft.drivers') }, famTabs().map(function (it) {
      var on = it.id === drvTab;
      var ico = osIcon(it.id);
      return U.el('button', {
        type: 'button', class: 'pill' + (on ? ' is-active' : ''), 'aria-pressed': String(on),
        dataset: { tab: it.id },
        onclick: function () {
          if (drvTab === it.id) return;
          drvTab = it.id;
          syncTabs(osTabs, drvTab, 'data-tab');
          keepAnchor(osTabs, fillDrv);
        }
      }, ico, ico ? ' ' : null, it.label);
    }));

    function fillDrv() {
      U.clear(drvBody);
      if (drvTab === 'windows' && d.windows) {
        var w = d.windows;
        if (w.ddu) {
          drvBody.appendChild(U.el('div', { class: 'card' },
            U.el('h4', { text: t('ri.drv.ddu') }),
            U.el('p', null, U.el('a', { href: w.ddu.url, target: '_blank', rel: 'noopener noreferrer', text: w.ddu.name })),
            w.ddu.note ? U.el('p', { class: 'muted', text: L(w.ddu.note) }) : null));
        }
        if ((w.steps || []).length) {
          drvBody.appendChild(U.el('h4', { text: t('ri.drv.steps') }));
          drvBody.appendChild(U.el('ol', { class: 'steps' }, w.steps.map(function (s) { return U.el('li', { text: L(s) }); })));
        }
        if ((w.safe_mode || []).length) {
          drvBody.appendChild(U.el('h4', { text: t('ri.drv.safemode') }));
          drvBody.appendChild(cmdList(w.safe_mode));
        }
        if (w.nvcleanstall) {
          drvBody.appendChild(U.el('div', { class: 'card' },
            U.el('h4', { text: t('ri.drv.nv') }),
            U.el('p', null, U.el('a', { href: w.nvcleanstall.url, target: '_blank', rel: 'noopener noreferrer', text: w.nvcleanstall.name })),
            w.nvcleanstall.note ? U.el('p', { class: 'muted', text: L(w.nvcleanstall.note) }) : null));
        }
        if (w.amd_note) drvBody.appendChild(U.el('div', { class: 'notice' }, U.el('p', { text: L(w.amd_note) })));
      } else if (drvTab === 'linux' && d.linux) {
        var lx = d.linux;
        if (lx.decision) drvBody.appendChild(U.el('div', { class: 'notice' }, U.el('strong', { text: t('ri.drv.decision') }), U.el('p', { text: L(lx.decision) })));
        if ((lx.check || []).length) {
          drvBody.appendChild(U.el('h4', { text: t('ri.drv.check') }));
          drvBody.appendChild(cmdList(lx.check));
        }
        var nb = Object.keys(lx.nvidia || {});
        if (nb.length) {
          var cur = (drvBase && nb.indexOf(drvBase) >= 0) ? drvBase : (nb.indexOf(FN.state.linuxBase) >= 0 ? FN.state.linuxBase : nb[0]);
          drvBase = cur;
          var nvidiaWrap = U.el('div', { class: 'stack' }, cmdList(lx.nvidia[cur]));
          var baseTabs = U.el('div', { class: 'tabs', role: 'group', 'aria-label': t('ri.drv.nvidia') }, nb.map(function (x) {
            var on = x === cur;
            return U.el('button', {
              type: 'button', class: 'pill' + (on ? ' is-active' : ''), 'aria-pressed': String(on),
              dataset: { base: x }, text: x,
              onclick: function () {
                if (drvBase === x) return;
                drvBase = x;
                syncTabs(baseTabs, x, 'data-base');
                keepAnchor(baseTabs, function () {
                  U.clear(nvidiaWrap);
                  nvidiaWrap.appendChild(cmdList(lx.nvidia[x]));
                });
              }
            });
          }));
          drvBody.appendChild(U.el('h4', { text: t('ri.drv.nvidia') }));
          drvBody.appendChild(baseTabs);
          drvBody.appendChild(nvidiaWrap);
        }
        if (lx.secure_boot_note) drvBody.appendChild(U.el('div', { class: 'notice warn' }, U.el('p', { text: L(lx.secure_boot_note) })));
        if (lx.revert) drvBody.appendChild(U.el('div', { class: 'card' }, U.el('h4', { text: t('ri.drv.revert') }), U.el('p', { text: L(lx.revert) })));
      } else {
        drvBody.appendChild(U.el('div', { class: 'notice' }, U.el('p', { text: t('ri.drv.macos') })));
      }
    }

    fillDrv();
    m.appendChild(section(t('soft.drivers'), osTabs, drvBody));
  }

  /* ====================================================================
     CHECKLIST POST-FORMATEO
     ==================================================================== */
  var CHK_KEY = 'fn.checklist.v1';
  var CHK_TARGET = { 1: 'software', 2: 'builder', 3: 'builder', 4: 'software', 5: 'builder' };

  function chkLoad() {
    try { return JSON.parse(localStorage.getItem(CHK_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function chkSave(o) {
    try { localStorage.setItem(CHK_KEY, JSON.stringify(o)); } catch (e) { /* almacenamiento bloqueado */ }
  }

  function renderChecklist() {
    var m = mount('checklist');
    if (!m) return;
    U.clear(m);
    var saved = chkLoad();
    var items = [1, 2, 3, 4, 5].map(function (n) {
      var input = U.el('input', { type: 'checkbox', id: 'chk-' + n });
      input.checked = !!saved[n];
      input.addEventListener('change', function () {
        var s = chkLoad();
        s[n] = input.checked;
        chkSave(s);
      });
      return U.el('div', { class: 'row' },
        U.el('label', { class: 'check grow', 'for': 'chk-' + n }, input, U.el('span', { text: n + '. ' + t('post.checklist.' + n) })),
        U.el('button', {
          type: 'button', class: 'btn btn-ghost btn-sm', text: t('ri.chk.go'),
          onclick: function () { FN.showView(CHK_TARGET[n]); }
        }));
    });
    m.appendChild(section(t('post.checklist.title'),
      U.el('div', { class: 'card stack' }, items),
      U.el('p', { class: 'muted', text: t('ri.chk.hint') })));
  }

  /* ====================================================================
     BIOS / UEFI
     ==================================================================== */
  function renderBios() {
    var m = mount('bios');
    if (!m) return;
    U.clear(m);
    var d = FN.data.get('bios');
    if (!d) { m.appendChild(noData('bios.json')); return; }
    var kids = [];
    if (d.intro) kids.push(U.el('p', { text: L(d.intro) }));
    kids.push(U.el('div', { class: 'grid cols-2' }, (d.key_settings || []).map(function (k) {
      return U.el('div', { class: 'card stack' },
        U.el('h4', { text: L(k.title) }),
        U.el('dl', { class: 'kv' },
          U.el('dt', { text: t('ri.bios.what') }), U.el('dd', { text: L(k.what) }),
          U.el('dt', { text: t('ri.bios.how') }), U.el('dd', { text: L(k.how) })),
        k.warning ? U.el('div', { class: 'notice warn' }, U.el('strong', { text: t('ri.bios.warn') }), U.el('p', { text: L(k.warning) })) : null);
    })));
    if ((d.do_not_touch || []).length) {
      kids.push(U.el('h4', { text: t('post.bios.donttouch') }));
      kids.push(U.el('div', { class: 'card' }, U.el('ul', null, d.do_not_touch.map(function (x) {
        return U.el('li', null, U.el('strong', { text: L(x.item) }), ' — ' + L(x.reason));
      }))));
    }
    m.appendChild(section(t('post.bios.title'), kids));
  }

  /* ====================================================================
     TRADUCTOR DE HUMO
     ==================================================================== */
  var smokeQ = '';
  var smokeFocus = null;
  var smokeListEl = null;

  function smokeMatches(e, q) {
    if (!q) return true;
    var hay = [U.norm(L(e.claim)), U.norm(e.id)];
    var kw = [];
    ['es', 'en'].forEach(function (lg) { ((e.keywords || {})[lg] || []).forEach(function (k) { kw.push(U.norm(k)); }); });
    if (hay.some(function (h) { return h.indexOf(q) >= 0; })) return true;
    return kw.some(function (k) { return k.length >= 3 && (k.indexOf(q) >= 0 || q.indexOf(k) >= 0); });
  }

  function fillSmoke() {
    if (!smokeListEl) return;
    U.clear(smokeListEl);
    var d = FN.data.get('smoke-translator');
    if (!d) return;
    var q = U.norm(smokeQ.trim());
    var list = (d.entries || []).filter(function (e) { return smokeMatches(e, q); });
    if (!list.length) {
      smokeListEl.appendChild(U.el('div', { class: 'notice' },
        U.el('p', { text: L(d.empty_state) }),
        (CFG.github && CFG.github.issuesNew)
          ? U.el('p', null, U.el('a', { href: CFG.github.issuesNew, target: '_blank', rel: 'noopener noreferrer', text: t('ri.smoke.report') }))
          : null));
      return;
    }
    list.forEach(function (e) {
      var v = e.verdict || 'partial';
      var node = U.el('div', { class: 'entry', dataset: { infoId: 'smoke:' + e.id } },
        U.el('div', { class: 'entry-head' },
          U.el('h3', { text: L(e.claim) }),
          U.el('span', { class: 'badge verdict-' + v, text: L((d.verdicts || {})[v]) || v })),
        U.el('p', { text: L(e.explanation) }),
e.alternative ? U.el('p', null, U.el('strong', { text: t('smoke.alternative') + ': ' }), L(e.alternative).replace(/^(Alternativa real|Real alternative)\s*:\s*/i, '')) : null);
      if (smokeFocus === e.id) node.classList.add('is-selected');
      smokeListEl.appendChild(node);
    });
  }

  function renderSmoke() {
    var m = mount('smoke');
    if (!m) return;
    U.clear(m);
    var d = FN.data.get('smoke-translator');
    if (!d) { m.appendChild(noData('smoke-translator.json')); return; }
    var input = U.el('input', {
      type: 'search', id: 'smoke-q', autocomplete: 'off',
      placeholder: t('smoke.placeholder'), 'aria-label': t('smoke.title')
    });
    input.value = smokeQ;
    input.addEventListener('input', U.debounce(function () {
      smokeQ = input.value;
      smokeFocus = null;
      fillSmoke();
    }, 120));
    smokeListEl = U.el('div', { class: 'stack' });
    m.appendChild(section(t('smoke.title'),
      U.el('p', { class: 'muted', text: t('smoke.subtitle') + ' · ' + t('ri.smoke.count', { n: (d.entries || []).length }) }),
      U.el('div', { class: 'searchbox' }, input),
      smokeListEl));
    fillSmoke();
  }

  /* ====================================================================
     BENCHMARK CASERO
     ==================================================================== */
  function renderBenchmark() {
    var m = mount('benchmark');
    if (!m) return;
    U.clear(m);
    var d = FN.data.get('benchmark');
    if (!d) { m.appendChild(noData('benchmark.json')); return; }
    var kids = [];
    if (d.why) kids.push(U.el('p', { text: L(d.why) }));
    if ((d.glossary || []).length) {
      var dl = U.el('dl', { class: 'kv' });
      d.glossary.forEach(function (g) {
        dl.appendChild(U.el('dt', { text: g.term }));
        dl.appendChild(U.el('dd', { text: L(g.def) }));
      });
      kids.push(U.el('h4', { text: t('ri.bench.glossary') }), U.el('div', { class: 'card' }, dl));
    }
    if ((d.protocol || []).length) {
      kids.push(U.el('h4', { text: t('ri.bench.protocol') }),
        U.el('ol', { class: 'steps' }, d.protocol.map(function (s) { return U.el('li', { text: L(s) }); })));
    }
    var tools = d.tools || {};
    var toolKids = [];
    famOrder().forEach(function (f) {
      if (!(tools[f] || []).length) return;
      toolKids.push(osHeading(f, osLabel(f)));
      toolKids.push(toolList(tools[f].map(function (x) {
        return { name: x.name, url: x.url, how: x.how, winget: x.winget, cmd: x.cmd, log_cmd: x.log_cmd, shell: f === 'windows' ? 'cmd' : 'bash' };
      })));
      if (tools[f + '_note']) toolKids.push(U.el('p', { class: 'muted', text: L(tools[f + '_note']) }));
    });
    if (toolKids.length) kids.push(U.el('h4', { text: t('ri.bench.tools') }), toolKids);
    m.appendChild(section(L(d.title) || t('bench.title'), kids));
  }

  /* ====================================================================
     CHANGELOG
     ==================================================================== */
  function renderChangelog() {
    var m = mount('changelog');
    if (!m) return;
    U.clear(m);
    var d = FN.data.get('changelog');
    if (!d) { m.appendChild(noData('changelog.json')); return; }
    var entries = d.entries || [];
    var kids = entries.length ? entries.map(function (e) {
      return U.el('div', { class: 'entry' },
        U.el('div', { class: 'entry-head' },
          U.el('h3', { text: 'v' + e.version }),
          U.el('span', { class: 'muted', text: e.date || '' }),
          e.type ? U.el('span', { class: 'badge', text: e.type }) : null),
        U.el('ul', null, (L(e.changes) || []).map(function (c) { return U.el('li', { text: c }); })));
    }) : [U.el('p', { class: 'muted', text: t('ri.cl.empty') })];
    m.appendChild(section(t('changelog.title'), kids));
  }

  /* ====================================================================
     Orquestación
     ==================================================================== */
  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console) console.error('[FastNeat] render-info "' + name + '":', e); }
  }

  function renderAll() {
    safe('hardware', renderHardware);
    safe('rescue', renderRescue);
    safe('software', renderSoftware);
    safe('laptops', renderLaptops);
    safe('drivers', renderDrivers);
    safe('checklist', renderChecklist);
    safe('bios', renderBios);
    safe('smoke', renderSmoke);
    safe('benchmark', renderBenchmark);
    safe('changelog', renderChangelog);
  }

  function init() {
    prefillCalc();
    FN.on('state:change', function (d) {
      var p = (d && d.patch) || {};
      if ('os' in p) {
        rescueTab = null; drvTab = null;
        safe('rescue', renderRescue);
        safe('software', renderSoftware);
        safe('drivers', renderDrivers);
        safe('benchmark', renderBenchmark);
        safe('hardware', renderHardware);
      }
      if ('linuxBase' in p) {
        rescueBase = null; drvBase = null;
        safe('rescue', renderRescue);
        safe('drivers', renderDrivers);
      }
      if ('brand' in p) { lapBrand = null; safe('laptops', renderLaptops); }
      if ('device' in p || 'cpuClass' in p || 'ramCapacity' in p || 'ramChannel' in p || 'ramGeneration' in p || 'storage' in p || 'gpu' in p) {
        prefillCalc();
        safe('hardware', renderHardware);
      }
    });
  }

  /* Salto desde el buscador: FN.info.focus('smoke'|'software'|'hardware', id) */
  FN.info = {
    focus: function (type, id) {
      if (type === 'smoke') {
        smokeQ = ''; smokeFocus = id;
        safe('smoke', renderSmoke);
        FN.showView('post');
      } else if (type === 'software') {
        swOs = 'all'; swCat = 'all'; swFocus = id;
        safe('software', renderSoftware);
        FN.showView('software');
      } else if (type === 'hardware') {
        goalId = id || goalId;
        safe('hardware', renderHardware);
        FN.showView('hardware');
      } else return;
      scrollToInfo(type + ':' + id);
    }
  };

  FN.register('render-info', { init: init, render: renderAll });
})();