/* FastNeat — js/render-fichas.js
   Etapa B: guía de respaldo, kits y filtros, fichas por bloque (Antes/Después, comandos, reversión),
   selección persistente y generador de scripts (.bat / .ps1 / .sh / .reg) con vista previa.
   Lee FN.state (profile.js) y usa FN.linux (linux-tokens.js). Sin innerHTML: todo es texto. */
(function () {
  'use strict';
  var FN = window.FN;
  var CFG = window.FN_CONFIG || {};
  var U = FN.util;
  var LS_SEL = (CFG.storageKeys && CFG.storageKeys.selection) || 'fn.sel';
  var RISK = { seguro: 0, intermedio: 1, avanzado: 2 };
  var RISK_BY_N = ['seguro', 'intermedio', 'avanzado'];

  /* ======================================================================
     Textos propios del módulo (prefijo rf.). Si agregas la misma clave a
     i18n.json, la del JSON gana.
     ====================================================================== */
  var LOCAL = {
    es: {
      'rf.backup.title': 'Antes de tocar nada: respaldo',
      'rf.backup.intro': 'Crea un punto de restauración o copia tus archivos antes de aplicar cualquier ajuste. Ningún script de FastNeat reemplaza un respaldo.',
      'rf.backup.admin': 'Requiere administrador',
      'rf.backup.guionly': 'Se hace desde la interfaz gráfica (no hay comando).',
      'rf.kits.title': 'Kits y filtros',
      'rf.kits.intro': 'Un kit limita los ajustes a una receta. Haz clic otra vez en el kit activo para quitarlo.',
      'rf.kits.count': 'Ajustes: {n}',
      'rf.fichas.title': 'Ajustes para tu equipo',
      'rf.fichas.count': 'Mostrando {n} ajustes.',
      'rf.empty': 'No hay ajustes para este perfil con los filtros actuales. Cambia el objetivo, el kit o el filtro de seguridad.',
      'rf.linux.de': 'Elige tu escritorio en el perfil para desbloquear {n} ajustes más. Por ahora solo ves los que valen para cualquier escritorio.',
      'rf.linux.base': 'Elige tu base de Linux (apt, pacman, dnf…) en el perfil para desbloquear {n} ajustes más que instalan paquetes o gestionan servicios.',
      'rf.select.visible': 'Seleccionar todas las visibles',
      'rf.select.safe': 'Seleccionar solo las seguras',
      'rf.select.clear': 'Limpiar selección',
      'rf.select': 'Seleccionar',
      'rf.show': 'Ver detalles',
      'rf.hide': 'Ocultar detalles',
      'rf.mode.rendimiento': 'Rendimiento',
      'rf.mode.estetica': 'Estética',
      'rf.risk.seguro': 'Seguro',
      'rf.risk.intermedio': 'Intermedio',
      'rf.risk.avanzado': 'Avanzado',
      'rf.ver.docs': 'Doc. oficial',
      'rf.ver.community': 'Comunidad',
      'rf.ver.needs-test': 'Sin verificar',
      'rf.ver.docs.tip': 'Coincide con la documentación oficial del fabricante o proyecto.',
      'rf.ver.community.tip': 'Práctica extendida y documentada por la comunidad.',
      'rf.ver.needs-test.tip': 'Escrita con conocimiento general y sin probar.',
      'rf.tested.yes': 'Probado por FN',
      'rf.tested.no': 'No probado en equipo real',
      'rf.flag.admin': 'Admin',
      'rf.flag.reboot': 'Reinicio',
      'rf.flag.readonly': 'Solo lectura',
      'rf.flag.manual': 'Paso manual',
      'rf.sec.impact': 'Impacto real',
      'rf.sec.before': 'Antes',
      'rf.sec.after': 'Después',
      'rf.sec.gui': 'Pasos en la interfaz',
      'rf.sec.apply': 'Comandos para aplicar',
      'rf.sec.undo': 'Cómo revertir (instrucción exacta)',
      'rf.sec.versions': 'Versiones indicadas',
      'rf.sec.sources': 'Fuentes',
      'rf.note.needstest': 'Insignia «sin verificar»: esta ficha se escribió con conocimiento general y no se probó. Léela entera y verifica antes de aplicarla.',
      'rf.note.admin': 'Se ejecuta como administrador.',
      'rf.note.reboot': 'Requiere reiniciar para aplicarse.',
      'rf.note.manual': 'Este ajuste no se automatiza: el script generado solo muestra el paso manual y no ejecuta el comando.',
      'rf.note.readonly': 'Ficha de solo lectura: no modifica el sistema.',
      'rf.cmd.resolved': 'Comandos resueltos para {base}.',
      'rf.cmd.pickbase': 'Elige tu base de Linux en el perfil para resolver los comandos de paquetes y servicios.',
      'rf.generate.one': 'Generar script de este ajuste',
      'rf.sel.count': 'Seleccionados: {n}',
      'rf.sel.other': '(+{n} no aplican a tu perfil actual)',
      'rf.sel.risk': 'Riesgo máximo',
      'rf.sel.generate': 'Generar script',
      'rf.sel.link': 'Copiar enlace',
      'rf.sel.linkcopied': 'Enlace copiado.',
      'rf.sel.clear': 'Limpiar',
      'rf.m.title': 'Script de FastNeat ({n} ajustes)',
      'rf.m.mode': 'Qué generar',
      'rf.m.apply': 'Aplicar',
      'rf.m.undo': 'Revertir (en orden inverso)',
      'rf.m.format': 'Formato',
      'rf.m.download': 'Descargar',
      'rf.m.copy': 'Copiar',
      'rf.m.preview': 'Vista previa: léela antes de ejecutar',
      'rf.m.ack.backup': 'Ya hice un punto de restauración o un respaldo.',
      'rf.m.ack.risk': 'Entiendo que hay ajustes avanzados que pueden afectar la seguridad o la estabilidad, y sé cómo revertirlos.',
      'rf.m.ack.needed': 'Marca las confirmaciones para habilitar la descarga y la copia del script de aplicar.',
      'rf.m.manual': 'Pasos manuales (el script solo los muestra): {list}',
      'rf.m.reg.skipped': 'No incluidos en el .reg (no son solo claves de Registro): {list}',
      'rf.m.reg.none': 'Ninguno de estos ajustes se puede expresar solo como archivo .reg.',
      'rf.m.legacy.ps': 'No incluidos (necesitan PowerShell, que esta versión no trae): {list}',
      'rf.m.skipped.shell': 'No incluidos (son comandos para otra consola): {list}',
      'rf.m.run.ps1': 'Cómo ejecutarlo: abre PowerShell en la carpeta del archivo y escribe: powershell -ExecutionPolicy Bypass -File .\\{file}',
      'rf.m.run.bat': 'Cómo ejecutarlo: doble clic. Si hace falta, pedirá permisos de administrador.',
      'rf.m.run.reg': 'Cómo usarlo: doble clic y «Sí». Exporta el Registro antes (ver la guía de respaldo).',
      'rf.m.run.sh': 'Cómo ejecutarlo: bash {file}',
      'rf.m.linux': 'El script comprueba que tu sistema sea de la base {base}; si no coincide, se detiene (se puede forzar con FASTNEAT_FORCE=1).',
      'rf.m.reboot': 'Algunos ajustes requieren reiniciar.',
      'rf.m.admin': 'Algunos ajustes requieren administrador.',
      'rf.m.advanced': 'Incluye ajustes AVANZADOS: {list}',
      'rf.m.empty': 'No hay ajustes seleccionados que apliquen a tu perfil actual.',
      'rf.m.included': 'Incluye {n} ajustes.'
    },
    en: {
      'rf.backup.title': 'Before touching anything: backup',
      'rf.backup.intro': 'Create a restore point or copy your files before applying any tweak. No FastNeat script replaces a backup.',
      'rf.backup.admin': 'Requires administrator',
      'rf.backup.guionly': 'Done from the graphical interface (no command).',
      'rf.kits.title': 'Kits and filters',
      'rf.kits.intro': 'A kit limits the tweaks to a recipe. Click the active kit again to clear it.',
      'rf.kits.count': 'Tweaks: {n}',
      'rf.fichas.title': 'Tweaks for your machine',
      'rf.fichas.count': 'Showing {n} tweaks.',
      'rf.empty': 'No tweaks for this profile with the current filters. Change the goal, the kit or the safety filter.',
      'rf.linux.de': 'Pick your desktop in the profile to unlock {n} more tweaks. For now you only see those that work on any desktop.',
      'rf.linux.base': 'Pick your Linux base (apt, pacman, dnf…) in the profile to unlock {n} more tweaks that install packages or manage services.',
      'rf.select.visible': 'Select all visible',
      'rf.select.safe': 'Select only the safe ones',
      'rf.select.clear': 'Clear selection',
      'rf.select': 'Select',
      'rf.show': 'Show details',
      'rf.hide': 'Hide details',
      'rf.mode.rendimiento': 'Performance',
      'rf.mode.estetica': 'Aesthetics',
      'rf.risk.seguro': 'Safe',
      'rf.risk.intermedio': 'Intermediate',
      'rf.risk.avanzado': 'Advanced',
      'rf.ver.docs': 'Official docs',
      'rf.ver.community': 'Community',
      'rf.ver.needs-test': 'Unverified',
      'rf.ver.docs.tip': 'Matches the official documentation of the vendor or project.',
      'rf.ver.community.tip': 'Widespread practice documented by the community.',
      'rf.ver.needs-test.tip': 'Written from general knowledge and untested.',
      'rf.tested.yes': 'Tested by FN',
      'rf.tested.no': 'Not tested on real hardware',
      'rf.flag.admin': 'Admin',
      'rf.flag.reboot': 'Reboot',
      'rf.flag.readonly': 'Read-only',
      'rf.flag.manual': 'Manual step',
      'rf.sec.impact': 'Real impact',
      'rf.sec.before': 'Before',
      'rf.sec.after': 'After',
      'rf.sec.gui': 'Steps in the interface',
      'rf.sec.apply': 'Commands to apply',
      'rf.sec.undo': 'How to undo (exact instruction)',
      'rf.sec.versions': 'Listed versions',
      'rf.sec.sources': 'Sources',
      'rf.note.needstest': '«Unverified» badge: this ficha was written from general knowledge and not tested. Read it fully and verify before applying.',
      'rf.note.admin': 'Runs as administrator.',
      'rf.note.reboot': 'Needs a reboot to take effect.',
      'rf.note.manual': 'This tweak is not automated: the generated script only shows the manual step and does not run the command.',
      'rf.note.readonly': 'Read-only ficha: it does not modify the system.',
      'rf.cmd.resolved': 'Commands resolved for {base}.',
      'rf.cmd.pickbase': 'Pick your Linux base in the profile to resolve package and service commands.',
      'rf.generate.one': 'Generate script for this tweak',
      'rf.sel.count': 'Selected: {n}',
      'rf.sel.other': '(+{n} do not apply to your current profile)',
      'rf.sel.risk': 'Highest risk',
      'rf.sel.generate': 'Generate script',
      'rf.sel.link': 'Copy link',
      'rf.sel.linkcopied': 'Link copied.',
      'rf.sel.clear': 'Clear',
      'rf.m.title': 'FastNeat script ({n} tweaks)',
      'rf.m.mode': 'What to generate',
      'rf.m.apply': 'Apply',
      'rf.m.undo': 'Undo (reverse order)',
      'rf.m.format': 'Format',
      'rf.m.download': 'Download',
      'rf.m.copy': 'Copy',
      'rf.m.preview': 'Preview: read it before running',
      'rf.m.ack.backup': 'I already made a restore point or a backup.',
      'rf.m.ack.risk': 'I understand there are advanced tweaks that can affect security or stability, and I know how to undo them.',
      'rf.m.ack.needed': 'Tick the confirmations to enable downloading and copying the apply script.',
      'rf.m.manual': 'Manual steps (the script only shows them): {list}',
      'rf.m.reg.skipped': 'Not included in the .reg (they are not only Registry keys): {list}',
      'rf.m.reg.none': 'None of these tweaks can be expressed purely as a .reg file.',
      'rf.m.legacy.ps': 'Not included (they need PowerShell, which this version does not ship): {list}',
      'rf.m.skipped.shell': 'Not included (they are commands for another shell): {list}',
      'rf.m.run.ps1': 'How to run it: open PowerShell in the file folder and type: powershell -ExecutionPolicy Bypass -File .\\{file}',
      'rf.m.run.bat': 'How to run it: double-click. If needed, it will ask for administrator rights.',
      'rf.m.run.reg': 'How to use it: double-click and «Yes». Export the Registry first (see the backup guide).',
      'rf.m.run.sh': 'How to run it: bash {file}',
      'rf.m.linux': 'The script checks that your system is on the {base} base; if it does not match it stops (override with FASTNEAT_FORCE=1).',
      'rf.m.reboot': 'Some tweaks need a reboot.',
      'rf.m.admin': 'Some tweaks need administrator rights.',
      'rf.m.advanced': 'Includes ADVANCED tweaks: {list}',
      'rf.m.empty': 'No selected tweaks apply to your current profile.',
      'rf.m.included': 'Includes {n} tweaks.'
    }
  };

  function t(key, vars) {
    var r = FN.i18n.t(key, vars);
    if (r === key) {
      var d = LOCAL[FN.i18n.lang] || LOCAL.es;
      var s = d[key] !== undefined ? d[key] : LOCAL.es[key];
      if (s !== undefined) {
        r = s;
        if (vars) r = r.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
      }
    }
    return r;
  }
  function L(o) { return FN.i18n.l(o); }
  function po() { return FN.data.get('profile-options') || {}; }

  /* ======================================================================
     Perfil y filtros
     ====================================================================== */
  function osEntry() {
    var l = po().os || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === FN.state.os) return l[i];
    return null;
  }
  function family() { var e = osEntry(); return e ? e.family : 'windows'; }
  function era() { var e = osEntry(); return e ? e.era : 'modern'; }
  function osLabel() { var e = osEntry(); return e ? L(e.label) : FN.state.os; }

  function osOk(f, s) { return (f.os || []).indexOf(s.os) >= 0; }
  function modeOk(f, s) {
    var mf = (po().mode_filter || {})[s.mode] || ['rendimiento', 'estetica'];
    return mf.indexOf(f.mode) >= 0;
  }
  function deviceOk(f, s) { return !f.device || f.device === 'any' || f.device === s.device; }
  function brandOk(f, s) {
    if (!f.laptop_brand) return true;
    return s.device === 'laptop' && !!s.brand && f.laptop_brand.indexOf(s.brand) >= 0;
  }
  function baseOk(f, s) {
    if (!f.linux_base) return true;
    if (f.linux_base.indexOf('posix') >= 0) return true;
    return !!s.linuxBase && f.linux_base.indexOf(s.linuxBase) >= 0;
  }
  function deOk(f, s) {
    if (!f.desktop_env) return true;
    return !!s.de && f.desktop_env.indexOf(s.de) >= 0;
  }
  function kitById(id) {
    var l = (FN.data.get('kits') || {}).kits || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }
  function kitOk(f, kitId) {
    if (!kitId) return true;
    if ((f.kits || []).indexOf(kitId) < 0) return false;
    var k = kitById(kitId);
    var max = k && k.max_risk ? RISK[k.max_risk] : 2;
    return RISK[f.risk] <= max;
  }
  function safeOk(f, s) { return !s.safeOnly || (f.safe_filter === true && f.risk === 'seguro'); }

  function applicable(f) {
    var s = FN.state;
    return osOk(f, s) && deviceOk(f, s) && brandOk(f, s) && baseOk(f, s) && deOk(f, s);
  }
  function visible(f) {
    var s = FN.state;
    return applicable(f) && modeOk(f, s) && kitOk(f, s.kit) && safeOk(f, s);
  }
  function coreNoBaseDe(f, s) {
    return osOk(f, s) && modeOk(f, s) && deviceOk(f, s) && brandOk(f, s) && kitOk(f, s.kit) && safeOk(f, s);
  }

  /* Cuántos ajustes más se desbloquean al elegir escritorio / base (solo Linux). */
  function linuxLocks() {
    var s = FN.state, de = 0, base = 0;
    FN.data.fichas().forEach(function (f) {
      if (!coreNoBaseDe(f, s)) return;
      if (!s.de && f.desktop_env && baseOk(f, s)) de++;
      if (!s.linuxBase && !baseOk(f, s) && deOk(f, s)) base++;
    });
    return { de: de, base: base };
  }

  function kitCount(kitId) {
    var s = FN.state;
    return FN.data.fichas().filter(function (f) {
      return applicable(f) && modeOk(f, s) && safeOk(f, s) && kitOk(f, kitId);
    }).length;
  }

  /* ======================================================================
     Orden de visualización y selección
     ====================================================================== */
  function indexMap() {
    var m = {};
    FN.data.fichas().forEach(function (f, i) { m[f.id] = i; });
    return m;
  }
  function blockOrder() {
    var m = {};
    ((FN.data.get('blocks') || {}).blocks || []).forEach(function (b) { m[b.id] = b.order || 0; });
    return m;
  }
  function sortDisplay(arr) {
    var im = indexMap(), bo = blockOrder();
    return arr.slice().sort(function (a, b) {
      var d = (bo[a.block_id] || 0) - (bo[b.block_id] || 0);
      if (d) return d;
      d = RISK[a.risk] - RISK[b.risk];
      if (d) return d;
      return im[a.id] - im[b.id];
    });
  }
  function fichaById(id) {
    var l = FN.data.fichas();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }

  function getSel() { return FN.state.selection || []; }
  function setSel(arr) { FN.setState({ selection: arr }); }
  function saveSel() { try { localStorage.setItem(LS_SEL, JSON.stringify(getSel())); } catch (e) { /* bloqueado */ } }

  function toggleSel(id, on) {
    var cur = getSel(), has = cur.indexOf(id) >= 0;
    if (on && !has) setSel(cur.concat([id]));
    else if (!on && has) setSel(cur.filter(function (x) { return x !== id; }));
  }
  function addSel(ids) {
    var cur = getSel().slice();
    ids.forEach(function (id) { if (cur.indexOf(id) < 0) cur.push(id); });
    setSel(cur);
  }

  /* Seleccionados que aplican al perfil actual, en orden de visualización. */
  function selectedApplicable() {
    var out = [];
    getSel().forEach(function (id) {
      var f = fichaById(id);
      if (f && applicable(f)) out.push(f);
    });
    return sortDisplay(out);
  }
  function listFor(ids) {
    var out = [];
    ids.forEach(function (id) {
      var f = fichaById(id);
      if (f && applicable(f)) out.push(f);
    });
    return sortDisplay(out);
  }
  function pruneUnknown() {
    var known = {};
    FN.data.fichas().forEach(function (f) { known[f.id] = true; });
    var keep = getSel().filter(function (id) { return known[id]; });
    if (keep.length !== getSel().length) {
      FN.state.selection = keep;
      saveSel();
    }
  }

  /* ======================================================================
     Comandos
     ====================================================================== */
  function codeFor(f, which) {
    var raw = f[which === 'apply' ? 'cmd_apply' : 'cmd_undo'];
    raw = (raw === null || raw === undefined) ? '' : String(raw).replace(/\r\n?/g, '\n').replace(/\n+$/, '');
    if (family() === 'linux' && FN.linux && FN.state.linuxBase && FN.linux.hasTokens(raw)) {
      raw = FN.linux.resolve(raw, FN.state.linuxBase).text;
    }
    return raw;
  }
  function isManual(code) {
    var lines = String(code).split('\n').filter(function (l) { return l.trim() !== ''; });
    if (!lines.length) return true;
    return lines.every(function (l) { return /^\s*(#|rem\b|::)/i.test(l); });
  }
  function isManualFor(f, mode) {
    return f.automatable === false || isManual(codeFor(f, mode));
  }
  function stripComment(l) { return l.replace(/^\s*(#|rem\b|::)\s?/i, '').trim(); }

  function manualLines(f, mode) {
    var out = [];
    if (mode === 'apply') {
      var g = (f.gui_steps && (f.gui_steps[FN.i18n.lang] || f.gui_steps.es)) || [];
      g.forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
    }
    if (!out.length) {
      String(codeFor(f, mode)).split('\n').forEach(function (l) {
        var c = stripComment(l);
        if (c) out.push(c);
      });
    }
    return out;
  }

  var SHELL_LABEL = { powershell: 'PowerShell', cmd: 'CMD / .bat', bash: 'bash' };

  /* ======================================================================
     Utilidades de texto para los scripts
     ====================================================================== */
  function ascii(s) {
    s = String(s === null || s === undefined ? '' : s).replace(/\t/g, '  ');
    var map = { '«': '"', '»': '"', '“': '"', '”': '"', '‘': "'", '’': "'", '–': '-', '—': '-', '…': '...', '→': '->', '←': '<-', '•': '*', '×': 'x', '≤': '<=', '≥': '>=', '≈': '~' };
    s = s.replace(/[«»“”‘’–—…→←•×≤≥≈]/g, function (c) { return map[c]; });
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/[^\x20-\x7E\n]/g, '?');
  }
  function psq(s) { return "'" + String(s).replace(/'/g, "''") + "'"; }
  function shq(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }
  function batText(s) { return ascii(s).replace(/[&|<>^%"]/g, ' ').replace(/\s+$/, ''); }
  function toCRLF(s) { return String(s).replace(/\r?\n/g, '\r\n'); }
  function ttl(f) { return ascii(L(f.title) || f.id); }

  /* En un .bat las variables de for llevan %% (en consola interactiva llevan %). */
  function fixFor(line) {
    var m = /\bfor\b.*?%([A-Za-z])\s+in\b/i.exec(line);
    if (!m) return line;
    var v = m[1];
    return line.replace(new RegExp('%(~[a-zA-Z$:]*)?' + v + '(?![A-Za-z0-9_])', 'g'), '%%$1' + v);
  }

  function headerLines(list, mode) {
    return [
      'FastNeat (FN) - script de ' + (mode === 'apply' ? 'aplicacion' : 'reversion'),
      'Generado: ' + new Date().toISOString().slice(0, 10) + (CFG.siteUrl ? ' desde ' + CFG.siteUrl : ''),
      'Sistema elegido: ' + ascii(osLabel()),
      'Ajustes (' + list.length + '): ' + list.map(function (f) { return f.id; }).join(', '),
      'Revisa el codigo antes de ejecutarlo. Cada ajuste se ejecuta de forma independiente:',
      'si uno falla, el script lo informa y sigue con el siguiente.'
    ];
  }

  /* ======================================================================
     Generador .bat
     ====================================================================== */
  function psInvokeLine(id) {
    return 'powershell -NoProfile -Command "$ErrorActionPreference=\'Stop\'; $t=[IO.File]::ReadAllText($env:FN_SELF); ' +
      '$m=[regex]::Match($t,\'(?s)#FN-BEGIN:' + id + '\\r?\\n(.*?)\\r?\\n#FN-END:' + id + '\\r?\\n?\'); ' +
      'if (-not $m.Success) { throw \'Bloque no encontrado\' }; ' +
      'try { Invoke-Expression $m.Groups[1].Value; if ($LASTEXITCODE) { exit 1 } } ' +
      'catch { Write-Host $_.Exception.Message; exit 1 }"';
  }

  function genBat(list, mode, opt) {
    var N = list.length, out = [], tail = [];
    var res = { manual: [], skippedPs: [], skippedShell: [], included: [] };
    var modern = opt.era === 'modern';
    var needAdmin = list.some(function (f) { return f.requires_admin && !isManualFor(f, mode); });

    out.push('@echo off', 'setlocal');
    if (modern) out.push('chcp 65001 >nul');
    out.push('title FastNeat - ' + (mode === 'apply' ? 'aplicar' : 'revertir'));
    out.push('set "FN_SELF=%~f0"');
    headerLines(list, mode).forEach(function (l) { out.push('rem ' + batText(l)); });
    if (needAdmin) {
      out.push('net session >nul 2>&1');
      if (modern) {
        out.push('if errorlevel 1 goto :fn_elevate', 'goto :fn_admin_ok', ':fn_elevate',
          'echo Se necesitan permisos de administrador. Solicitando...',
          'powershell -NoProfile -Command "Start-Process -FilePath $env:FN_SELF -Verb RunAs"',
          'exit /b 1', ':fn_admin_ok');
      } else {
        out.push('if errorlevel 1 goto :fn_noadmin', 'goto :fn_admin_ok', ':fn_noadmin',
          'echo Ejecuta este archivo como administrador: clic derecho - Ejecutar como administrador.',
          'pause', 'exit /b 1', ':fn_admin_ok');
      }
    }
    out.push('set FN_ERR=0', 'echo.', 'echo FastNeat - ' + N + ' ajuste^(s^)');

    list.forEach(function (f, i) {
      var n = i + 1, code = codeFor(f, mode);
      out.push('echo.', 'echo [' + n + '/' + N + '] ' + f.id + ' - ' + batText(ttl(f)), 'ver >nul');
      if (isManualFor(f, mode)) {
        res.manual.push(f.id);
        out.push('echo   [manual] Este ajuste no se automatiza. Pasos:');
        manualLines(f, mode).forEach(function (l) { out.push('echo     ' + batText(l)); });
        return;
      }
      if (f.shell === 'powershell') {
        if (!modern) {
          res.skippedPs.push(f.id);
          out.push('echo   [omitido] Requiere PowerShell, que esta version de Windows no incluye.');
          return;
        }
        res.included.push(f.id);
        out.push(psInvokeLine(f.id), 'if errorlevel 1 call :fn_fail ' + f.id);
        tail.push('#FN-BEGIN:' + f.id, code, '#FN-END:' + f.id);
        return;
      }
      if (f.shell !== 'cmd') {
        res.skippedShell.push(f.id);
        out.push('echo   [omitido] Este ajuste usa otra consola y no se puede ejecutar desde un .bat.');
        return;
      }
      res.included.push(f.id);
      var lines = code.split('\n');
      var simple = !lines.some(function (l) { return /\($|^\s*\)|^\s*else\b|^\s*:|\^\s*$|^\s*goto\b/i.test(l); });
      lines.forEach(function (l) {
        var tl = l.trim();
        if (!tl) return;
        if (/^(#|::)/.test(tl) || /^rem\b/i.test(tl)) {
          out.push('rem ' + batText(tl.replace(/^(#|::|rem)\s*/i, '')));
          return;
        }
        out.push(fixFor(l));
        if (simple) out.push('if errorlevel 1 call :fn_fail ' + f.id);
      });
      if (!simple) out.push('if errorlevel 1 call :fn_fail ' + f.id);
    });

    out.push('echo.', 'if "%FN_ERR%"=="0" goto :fn_ok',
      'echo Terminado con %FN_ERR% ajuste^(s^) con fallos. Revisa los mensajes anteriores.', 'goto :fn_end',
      ':fn_ok', 'echo Listo.', ':fn_end');
    if (list.some(function (f) { return f.reboot; })) out.push('echo Algunos cambios requieren reiniciar el equipo.');
    out.push('pause', 'exit /b %FN_ERR%',
      ':fn_fail', 'set /a FN_ERR+=1', 'echo   [!] FALLO en %~1 - revisa el mensaje anterior.', 'exit /b 0');
    if (tail.length) {
      out.push('rem ---- Bloques PowerShell (se leen desde este mismo archivo; nunca se ejecutan como lineas de .bat) ----');
      out = out.concat(tail);
    }
    res.text = out.join('\n');
    return res;
  }

  /* ======================================================================
     Generador .ps1
     ====================================================================== */
  function genPs1(list, mode, opt) {
    var N = list.length, out = [];
    var res = { manual: [], skippedPs: [], skippedShell: [], included: [] };
    var needAdmin = list.some(function (f) { return f.requires_admin && !isManualFor(f, mode); });
    var fname = 'fastneat-' + (mode === 'apply' ? 'apply' : 'undo') + '.ps1';

    headerLines(list, mode).forEach(function (l) { out.push('# ' + l); });
    out.push('# Ejecutar: powershell -ExecutionPolicy Bypass -File .\\' + fname, '');
    out.push("$ErrorActionPreference = 'Continue'", '$script:fnFail = 0', '');
    if (needAdmin) {
      out.push(
        '$fnAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)',
        'if (-not $fnAdmin) {',
        '  if (-not $MyInvocation.MyCommand.Path) {',
        "    Write-Host 'Guarda este script como archivo .ps1 y ejecutalo como administrador.'",
        "    Read-Host 'Pulsa Enter para cerrar'",
        '    exit 1',
        '  }',
        "  Write-Host 'Se necesitan permisos de administrador. Solicitando...'",
        "  Start-Process powershell -Verb RunAs -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -File \"' + $MyInvocation.MyCommand.Path + '\"')",
        '  exit',
        '}', '');
    }
    out.push(
      'function FN-Fail([string]$Id, [string]$Why) {',
      '  Write-Host ("  [!] FALLO en " + $Id + ": " + $Why) -ForegroundColor Yellow',
      '  $script:fnFail++',
      '}',
      'function FN-Ps([string]$Id, [string]$Code) {',
      '  try {',
      '    $global:LASTEXITCODE = 0',
      "    $ErrorActionPreference = 'Stop'",
      '    Invoke-Expression $Code',
      '    if ($LASTEXITCODE) { FN-Fail $Id ("codigo de salida " + $LASTEXITCODE) }',
      '  } catch { FN-Fail $Id $_.Exception.Message }',
      "  finally { $ErrorActionPreference = 'Continue' }",
      '}',
      'function FN-Cmd([string]$Id, [string]$Code) {',
      '  $tmp = Join-Path $env:TEMP ("fn_" + $Id + ".cmd")',
      '  try {',
      '    Set-Content -LiteralPath $tmp -Value $Code -Encoding ASCII',
      '    $global:LASTEXITCODE = 0',
      "    & cmd.exe /d /c ('\"' + $tmp + '\"')",
      '    if ($LASTEXITCODE) { FN-Fail $Id ("codigo de salida " + $LASTEXITCODE) }',
      '  } catch { FN-Fail $Id $_.Exception.Message }',
      '  finally { Remove-Item -LiteralPath $tmp -ErrorAction SilentlyContinue }',
      '}',
      'function FN-Manual([string[]]$Lines) {',
      "  Write-Host '  [manual] Este ajuste no se automatiza. Pasos:' -ForegroundColor Yellow",
      "  foreach ($l in $Lines) { Write-Host ('    ' + $l) }",
      '}', '',
      'Write-Host ""',
      'Write-Host ' + psq('FastNeat - ' + N + ' ajuste(s)') + ' -ForegroundColor Cyan');

    list.forEach(function (f, i) {
      var n = i + 1, code = codeFor(f, mode);
      out.push('', "Write-Host ''",
        'Write-Host ' + psq('[' + n + '/' + N + '] ' + f.id + ' - ' + ttl(f)) + ' -ForegroundColor Cyan');
      if (isManualFor(f, mode)) {
        res.manual.push(f.id);
        out.push('FN-Manual @(' + manualLines(f, mode).map(function (l) { return psq(ascii(l)); }).join(', ') + ')');
        return;
      }
      if (f.shell === 'powershell') {
        res.included.push(f.id);
        out.push('FN-Ps ' + psq(f.id) + " @'", code, "'@");
      } else if (f.shell === 'cmd') {
        res.included.push(f.id);
        var fixed = code.split('\n').map(function (l) {
          var tl = l.trim();
          if (/^#/.test(tl)) return 'rem ' + batText(tl.replace(/^#\s*/, ''));
          return fixFor(l);
        }).join('\n');
        out.push('FN-Cmd ' + psq(f.id) + " @'", fixed, "'@");
      } else {
        res.skippedShell.push(f.id);
        out.push("Write-Host '  [omitido] Este ajuste usa otra consola.' -ForegroundColor Yellow");
      }
    });

    out.push('', "Write-Host ''",
      "if ($script:fnFail -eq 0) { Write-Host 'Listo.' -ForegroundColor Green } else { Write-Host (\"Terminado con \" + $script:fnFail + \" ajuste(s) con fallos. Revisa los mensajes anteriores.\") -ForegroundColor Yellow }");
    if (list.some(function (f) { return f.reboot; })) out.push("Write-Host 'Algunos cambios requieren reiniciar el equipo.' -ForegroundColor Yellow");
    out.push("Read-Host 'Pulsa Enter para cerrar'");
    res.text = out.join('\n');
    return res;
  }

  /* ======================================================================
     Generador .sh (Linux y macOS)
     ====================================================================== */
  function genSh(list, mode, opt) {
    var N = list.length, out = ['#!/usr/bin/env bash'];
    var res = { manual: [], skippedPs: [], skippedShell: [], included: [] };
    var fname = 'fastneat-' + (mode === 'apply' ? 'apply' : 'undo') + '.sh';

    headerLines(list, mode).forEach(function (l) { out.push('# ' + l); });
    out.push('# Ejecutar: bash ' + fname, '', 'FN_FAIL=0');

    if (opt.family === 'linux' && FN.linux) {
      var vs = FN.linux.verifySnippet(opt.linuxBase);
      if (vs) out.push(vs);
      var needPriv = list.some(function (f) {
        return !isManualFor(f, mode) && FN.linux.usesSudo(codeFor(f, mode));
      });
      if (needPriv && FN.linux.privilege()) out.push(FN.linux.privilege());
    }
    out.push('echo ""', 'printf \'%s\\n\' ' + shq('FastNeat - ' + N + ' ajuste(s)'));

    list.forEach(function (f, i) {
      var n = i + 1, code = codeFor(f, mode);
      out.push('', 'echo ""', 'printf \'%s\\n\' ' + shq('[' + n + '/' + N + '] ' + f.id + ' - ' + ttl(f)));
      if (isManualFor(f, mode)) {
        res.manual.push(f.id);
        out.push('printf \'%s\\n\' ' + shq('  [manual] Este ajuste no se automatiza. Pasos:'));
        manualLines(f, mode).forEach(function (l) { out.push('printf \'%s\\n\' ' + shq('    ' + ascii(l))); });
        return;
      }
      if (f.shell !== 'bash') {
        res.skippedShell.push(f.id);
        out.push('printf \'%s\\n\' ' + shq('  [omitido] Este ajuste usa otra consola.'));
        return;
      }
      res.included.push(f.id);
      out.push('fn_s' + n + '() {', code, '}', '( fn_s' + n + ' )', 'fn_rc=$?',
        '[ "$fn_rc" -eq 0 ] || { printf \'%s\\n\' "  [!] FALLO en ' + f.id + ' (codigo $fn_rc)"; FN_FAIL=$((FN_FAIL+1)); }');
    });

    out.push('', 'echo ""',
      'if [ "$FN_FAIL" -eq 0 ]; then echo "Listo."; else echo "Terminado con $FN_FAIL ajuste(s) con fallos. Revisa los mensajes anteriores."; fi');
    if (list.some(function (f) { return f.reboot; })) out.push('echo "Algunos cambios requieren reiniciar el equipo."');
    res.text = out.join('\n');
    return res;
  }

  /* ======================================================================
     Generador .reg (solo si TODAS las líneas de la ficha siguen reg_convention)
     ====================================================================== */
  var HIVES = { HKCU: 'HKEY_CURRENT_USER', HKLM: 'HKEY_LOCAL_MACHINE', HKCR: 'HKEY_CLASSES_ROOT', HKU: 'HKEY_USERS', HKCC: 'HKEY_CURRENT_CONFIG' };

  function fullKey(p) {
    p = String(p);
    var i = p.indexOf('\\');
    var head = i < 0 ? p : p.slice(0, i), rest = i < 0 ? '' : p.slice(i), up = head.toUpperCase();
    if (HIVES[up]) return HIVES[up] + rest;
    if (/^HKEY_(CURRENT_USER|LOCAL_MACHINE|CLASSES_ROOT|USERS|CURRENT_CONFIG)$/.test(up)) return up + rest;
    return null;
  }
  function tokenize(line) {
    var re = /"([^"]*)"|(\S+)/g, m, out = [];
    while ((m = re.exec(line)) !== null) out.push(m[1] !== undefined ? m[1] : m[2]);
    return out;
  }
  function parseRegLine(line) {
    var tk = tokenize(line.trim());
    if (tk.length < 3 || tk[0].toLowerCase() !== 'reg') return null;
    var verb = tk[1].toLowerCase();
    if (verb !== 'add' && verb !== 'delete') return null;
    var key = fullKey(tk[2]);
    if (!key) return null;
    var op = { verb: verb, key: key, name: null, ve: false, type: 'REG_SZ', data: null };
    for (var i = 3; i < tk.length; i++) {
      var o = tk[i].toLowerCase();
      if (o === '/v') { i++; if (tk[i] === undefined) return null; op.name = tk[i]; }
      else if (o === '/ve') op.ve = true;
      else if (o === '/t') { i++; if (tk[i] === undefined) return null; op.type = String(tk[i]).toUpperCase(); }
      else if (o === '/d') { i++; if (tk[i] === undefined) return null; op.data = tk[i]; }
      else if (o === '/f') { /* sin efecto en .reg */ }
      else return null;
    }
    return op;
  }
  function regEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"'); }
  function hexBytes(a) { return a.map(function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join(','); }
  function u16(str, nul) {
    var a = [];
    for (var i = 0; i < str.length; i++) { var c = str.charCodeAt(i); a.push(c & 255, c >> 8); }
    if (nul) a.push(0, 0);
    return a;
  }
  function parseNum(d) {
    d = String(d === null || d === undefined ? '' : d).trim();
    if (/^0x[0-9a-f]+$/i.test(d)) return parseInt(d, 16);
    if (/^-?\d+$/.test(d)) return parseInt(d, 10);
    return null;
  }
  function valueLine(op) {
    var nm = op.ve ? '@' : '"' + regEsc(op.name) + '"';
    var d = op.data === null ? '' : op.data, n;
    if (op.type === 'REG_SZ') return nm + '="' + regEsc(d) + '"';
    if (op.type === 'REG_DWORD') {
      n = parseNum(d);
      if (n === null || n > 4294967295 || n < -2147483648) return null;
      return nm + '=dword:' + ('00000000' + (n >>> 0).toString(16)).slice(-8);
    }
    if (op.type === 'REG_QWORD') {
      n = parseNum(d);
      if (n === null || n < 0) return null;
      var lo = n % 4294967296, hi = Math.floor(n / 4294967296), a = [];
      for (var i = 0; i < 4; i++) a.push((lo >>> (8 * i)) & 255);
      for (var j = 0; j < 4; j++) a.push((hi >>> (8 * j)) & 255);
      return nm + '=hex(b):' + hexBytes(a);
    }
    if (op.type === 'REG_EXPAND_SZ') return nm + '=hex(2):' + hexBytes(u16(String(d), true));
    if (op.type === 'REG_BINARY') {
      var clean = String(d).replace(/^0x/i, '').replace(/[\s,]/g, '');
      if (!/^([0-9a-f]{2})*$/i.test(clean)) return null;
      var b = [];
      for (var k = 0; k < clean.length; k += 2) b.push(parseInt(clean.substr(k, 2), 16));
      return nm + '=hex:' + hexBytes(b);
    }
    return null;
  }
  function opToReg(op) {
    if (op.verb === 'delete') {
      if (op.name === null && !op.ve) return '[-' + op.key + ']';
      return '[' + op.key + ']\n' + (op.ve ? '@=-' : '"' + regEsc(op.name) + '"=-');
    }
    if (op.name === null && !op.ve) return '[' + op.key + ']';
    var v = valueLine(op);
    return v === null ? null : '[' + op.key + ']\n' + v;
  }
  function regFor(f, mode) {
    if (f.automatable === false) return null;
    var lines = codeFor(f, mode).split('\n').map(function (l) { return l.trim(); })
      .filter(function (l) { return l && !/^(#|rem\b|::)/i.test(l); });
    if (!lines.length) return null;
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var op = parseRegLine(lines[i]);
      if (!op) return null;
      var txt = opToReg(op);
      if (txt === null) return null;
      out.push(txt);
    }
    return out.join('\n\n');
  }
  function genReg(list, mode) {
    var res = { included: [], skipped: [], manual: [], skippedPs: [], skippedShell: [] };
    var out = ['Windows Registry Editor Version 5.00', '',
      '; FastNeat (FN) - ' + (mode === 'apply' ? 'aplicar' : 'revertir') + ' - ' + new Date().toISOString().slice(0, 10),
      '; Haz un respaldo del Registro antes de importar este archivo.', ''];
    list.forEach(function (f) {
      var body = regFor(f, mode);
      if (body === null) { res.skipped.push(f.id); return; }
      res.included.push(f.id);
      out.push('; --- ' + f.id + ': ' + ttl(f), body, '');
    });
    if (res.skipped.length) out.push('; No incluidos (no son solo claves de Registro): ' + res.skipped.join(', '));
    res.text = out.join('\n');
    return res;
  }

  /* ======================================================================
     Generación y descarga
     ====================================================================== */
  function formats() {
    var key = era() === 'legacy' ? 'windows-legacy' : era() === 'modern' ? 'windows-modern' : family() === 'macos' ? 'macos' : 'linux';
    var l = (po().script_targets || {})[key] || [];
    var out = [];
    l.forEach(function (x) {
      var f = /\.ps1$/i.test(x) ? 'ps1' : /\.bat$/i.test(x) ? 'bat' : /\.reg$/i.test(x) ? 'reg' : /\.sh$/i.test(x) ? 'sh' : null;
      if (f && out.indexOf(f) < 0) out.push(f);
    });
    if (!out.length) out = family() === 'windows' ? ['bat'] : ['sh'];
    return out;
  }

  function generate(list, mode, fmt) {
    var opt = { era: era(), family: family(), linuxBase: FN.state.linuxBase };
    var r = fmt === 'bat' ? genBat(list, mode, opt) : fmt === 'ps1' ? genPs1(list, mode, opt) :
      fmt === 'reg' ? genReg(list, mode) : genSh(list, mode, opt);
    r.name = 'fastneat-' + (mode === 'apply' ? 'apply' : 'undo') + '.' + fmt;
    return r;
  }

  function saveFile(name, fmt, text) {
    var mime = 'text/plain;charset=utf-8';
    if (fmt === 'reg') {
      var s = toCRLF(text), buf = new Uint8Array(2 + s.length * 2);
      buf[0] = 0xFF; buf[1] = 0xFE;
      for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); buf[2 + i * 2] = c & 255; buf[3 + i * 2] = c >> 8; }
      var blob = new Blob([buf], { type: 'text/plain' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      return;
    }
    if (fmt === 'ps1') text = '\uFEFF' + toCRLF(text);
    else if (fmt === 'bat') text = toCRLF(text);
    else text = String(text).replace(/\r\n/g, '\n') + '\n';
    U.download(name, text, mime);
  }

  /* ======================================================================
     Componentes de interfaz
     ====================================================================== */
  function badge(cls, text, tip) {
    return U.el('span', { class: 'badge ' + cls, title: tip || null, text: text });
  }
  function codeBlock(label, text, copyText) {
    return U.el('div', { class: 'code' },
      U.el('div', { class: 'code-head' }, U.el('span', { text: label }),
        U.copyButton(function () { return copyText === undefined ? text : copyText; })),
      U.el('pre', { text: text }));
  }
  function notice(cls, title, text) {
    return U.el('div', { class: 'notice' + (cls ? ' ' + cls : '') },
      title ? U.el('strong', { text: title }) : null, text ? U.el('p', { text: text }) : null);
  }

  var nodes = {};       // id -> { card, cb, setExpanded }
  var expanded = {};    // id -> true

  /* ---------- Respaldo ---------- */
  function renderBackup() {
    var m = U.$('#mount-backup');
    if (!m) return;
    U.clear(m);
    var data = FN.data.get('backup');
    if (!data || !data.groups) return;
    var groups = data.groups.filter(function (g) { return (g.os || []).indexOf(FN.state.os) >= 0; });
    if (!groups.length) return;
    var box = U.el('div', { class: 'section-block' },
      U.el('h2', { text: t('rf.backup.title') }), notice('warn', null, t('rf.backup.intro')));
    groups.forEach(function (g) {
      var card = U.el('div', { class: 'card stack' }, U.el('h3', { text: L(g.title) }));
      (g.methods || []).forEach(function (mt) {
        var det = U.el('details', { class: 'card' },
          U.el('summary', null, U.el('strong', { text: L(mt.title) })),
          U.el('p', { class: 'muted', text: L(mt.steps) }));
        if (!(mt.commands || []).length) det.appendChild(U.el('p', { class: 'faint', text: t('rf.backup.guionly') }));
        (mt.commands || []).forEach(function (c) {
          var label = (SHELL_LABEL[c.shell] || c.shell || '') + (c.requires_admin ? ' · ' + t('rf.backup.admin') : '');
          det.appendChild(U.el('p', { class: 'muted', text: L(c.desc) }));
          det.appendChild(codeBlock(label, c.cmd));
        });
        card.appendChild(det);
      });
      box.appendChild(card);
    });
    m.appendChild(box);
  }

  /* ---------- Kits ---------- */
  function renderKits() {
    var m = U.$('#mount-kits');
    if (!m) return;
    U.clear(m);
    var kd = FN.data.get('kits');
    if (!kd || !kd.kits) return;
    var s = FN.state;
    var box = U.el('div', { class: 'section-block stack' },
      U.el('h2', { text: t('rf.kits.title') }), U.el('p', { class: 'muted', text: t('rf.kits.intro') }));
    var grid = U.el('div', { class: 'grid cols-3' });
    kd.kits.forEach(function (k) {
      var active = s.kit === k.id;
      grid.appendChild(U.el('button', {
        type: 'button', id: 'kit-' + k.id,
        class: 'kit' + (active ? ' is-active' : '') + (k.id === 'extreme' ? ' is-extreme' : ''),
        'aria-pressed': String(active),
        onclick: function () { FN.setState({ kit: active ? null : k.id }); }
      },
        U.el('h3', { text: L(k.title) }),
        U.el('p', { text: L(k.description) }),
        U.el('span', { class: 'faint', text: t('rf.kits.count', { n: kitCount(k.id) }) })));
    });
    box.appendChild(grid);
    var active = s.kit ? kitById(s.kit) : null;
    if (active && active.warning) box.appendChild(notice(active.id === 'extreme' ? 'danger' : 'warn', L(active.title), L(active.warning)));
    (kd.filters || []).forEach(function (flt) {
      if (flt.id !== 'safe-only') return;
      var cb = U.el('input', { type: 'checkbox', id: 'flt-safe' });
      cb.checked = !!s.safeOnly;
      cb.addEventListener('change', function () { FN.setState({ safeOnly: cb.checked }); });
      box.appendChild(U.el('div', { class: 'card' },
        U.el('label', { class: 'check', 'for': 'flt-safe' }, cb,
          U.el('span', null, U.el('strong', { text: L(flt.label) }), U.el('br'),
            U.el('span', { class: 'muted', text: L(flt.note) })))));
    });
    m.appendChild(box);
  }

  /* ---------- Fichas ---------- */
  function fillBody(body, f) {
    var s = FN.state, fam = family();
    body.appendChild(U.el('p', null, U.el('strong', { text: t('rf.sec.impact') + ': ' }), L(f.impact)));
    body.appendChild(U.el('div', { class: 'ba' },
      U.el('div', { class: 'ba-card before' }, U.el('h4', { text: t('rf.sec.before') }), U.el('p', { text: L(f.before) })),
      U.el('div', { class: 'ba-card after' }, U.el('h4', { text: t('rf.sec.after') }), U.el('p', { text: L(f.after) }))));
    if (f.verification === 'needs-test') body.appendChild(notice('warn', null, t('rf.note.needstest')));
    if (f.modifies_system === false) body.appendChild(notice('', null, t('rf.note.readonly')));

    var steps = (f.gui_steps && (f.gui_steps[FN.i18n.lang] || f.gui_steps.es)) || [];
    if (steps.length) {
      body.appendChild(U.el('div', null, U.el('h4', { text: t('rf.sec.gui') }),
        U.el('ol', { class: 'steps' }, steps.map(function (x) { return U.el('li', { text: x }); }))));
    }

    var apply = codeFor(f, 'apply'), undo = codeFor(f, 'undo');
    var copyApply = fam === 'linux' && FN.linux ? FN.linux.withPrivilege(apply) : apply;
    var copyUndo = fam === 'linux' && FN.linux ? FN.linux.withPrivilege(undo) : undo;
    var label = (SHELL_LABEL[f.shell] || f.shell || '') + (f.requires_admin ? ' · ' + t('rf.flag.admin') : '');

    var cmdBox = U.el('div', null, U.el('h4', { text: t('rf.sec.apply') }));
    if (fam === 'linux' && FN.linux && FN.linux.hasTokens(f.cmd_apply + '\n' + f.cmd_undo)) {
      cmdBox.appendChild(U.el('p', { class: 'faint', text: s.linuxBase ?
        t('rf.cmd.resolved', { base: FN.linux.baseLabel(s.linuxBase) }) : t('rf.cmd.pickbase') }));
    }
    if (f.automatable === false) cmdBox.appendChild(notice('', null, t('rf.note.manual')));
    cmdBox.appendChild(codeBlock(label, apply, copyApply));
    if (f.requires_admin) cmdBox.appendChild(U.el('p', { class: 'faint', text: t('rf.note.admin') }));
    if (f.reboot) cmdBox.appendChild(U.el('p', { class: 'faint', text: t('rf.note.reboot') }));
    body.appendChild(cmdBox);

    body.appendChild(U.el('div', null, U.el('h4', { text: t('rf.sec.undo') }), codeBlock(label, undo, copyUndo)));

    body.appendChild(U.el('div', { class: 'row' },
      U.el('button', { type: 'button', class: 'btn btn-primary btn-sm', text: t('rf.generate.one'),
        onclick: function () { openScript([f.id]); } })));

    var meta = U.el('div', { class: 'faint' });
    if (f.tested_versions) meta.appendChild(U.el('p', { text: t('rf.sec.versions') + ': ' + f.tested_versions }));
    var src = (f.sources || []).filter(function (u) { return U.safeUrl(u); });
    if (src.length) {
      var p = U.el('p', null, t('rf.sec.sources') + ': ');
      src.forEach(function (u, i) {
        var host = u;
        try { host = new URL(u).hostname; } catch (e) { /* url rara */ }
        if (i) p.appendChild(document.createTextNode(' · '));
        p.appendChild(U.el('a', { href: u, target: '_blank', rel: 'noopener noreferrer', text: host }));
      });
      meta.appendChild(p);
    }
    if (meta.firstChild) body.appendChild(meta);
  }

  function buildCard(f) {
    var sel = getSel().indexOf(f.id) >= 0;
    var cb = U.el('input', { type: 'checkbox', id: 'sel-' + f.id, 'aria-label': t('rf.select') + ': ' + (L(f.title) || f.id) });
    cb.checked = sel;
    cb.addEventListener('change', function () { toggleSel(f.id, cb.checked); });

    var badges = U.el('div', { class: 'badges' },
      badge('risk-' + f.risk, t('rf.risk.' + f.risk)),
      badge('v-' + f.verification, t('rf.ver.' + f.verification), t('rf.ver.' + f.verification + '.tip')),
      f.tested_by_fn ? badge('t-yes', t('rf.tested.yes')) : badge('t-no', t('rf.tested.no')),
      badge('', t('rf.mode.' + f.mode)),
      f.requires_admin ? badge('', t('rf.flag.admin')) : null,
      f.reboot ? badge('', t('rf.flag.reboot')) : null,
      f.modifies_system === false ? badge('', t('rf.flag.readonly')) : null,
      f.automatable === false ? badge('', t('rf.flag.manual')) : null);

    var body = U.el('div', { class: 'ficha-body', id: 'fb-' + f.id });
    var btn = U.el('button', { type: 'button', class: 'btn btn-sm btn-ghost', 'aria-controls': 'fb-' + f.id });

    function setExpanded(on) {
      expanded[f.id] = !!on;
      if (on && !body.firstChild) fillBody(body, f);
      if (on) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', String(!!on));
      btn.textContent = t(on ? 'rf.hide' : 'rf.show');
    }
    btn.addEventListener('click', function () { setExpanded(!expanded[f.id]); });

    var card = U.el('article', { class: 'ficha risk-' + f.risk + (sel ? ' is-selected' : ''), id: 'ficha-' + f.id },
      U.el('div', { class: 'ficha-head' },
        U.el('label', { class: 'check', 'for': 'sel-' + f.id, title: t('rf.select') }, cb),
        U.el('div', { class: 'grow' }, U.el('h3', { text: L(f.title) || f.id }), badges),
        btn),
      body);
    setExpanded(!!expanded[f.id]);
    nodes[f.id] = { card: card, cb: cb, setExpanded: setExpanded };
    return card;
  }

  function renderFichas() {
    var m = U.$('#mount-fichas');
    if (!m) return;
    U.clear(m);
    nodes = {};
    var s = FN.state, fam = family();
    var vis = FN.data.fichas().filter(visible);
    var sec = U.el('div', { class: 'section-block stack' },
      U.el('h2', { text: t('rf.fichas.title') }),
      U.el('p', { class: 'muted', text: t('rf.fichas.count', { n: vis.length }) }));

    if (fam === 'linux') {
      var lk = linuxLocks();
      if (!s.de && lk.de > 0) sec.appendChild(notice('warn', null, t('rf.linux.de', { n: lk.de })));
      if (!s.linuxBase && lk.base > 0) sec.appendChild(notice('warn', null, t('rf.linux.base', { n: lk.base })));
    }

    if (!vis.length) {
      sec.appendChild(notice('', null, t('rf.empty')));
      m.appendChild(sec);
      return;
    }

    sec.appendChild(U.el('div', { class: 'row' },
      U.el('button', { type: 'button', class: 'btn btn-sm', text: t('rf.select.visible'),
        onclick: function () { addSel(vis.map(function (f) { return f.id; })); } }),
      U.el('button', { type: 'button', class: 'btn btn-sm', text: t('rf.select.safe'),
        onclick: function () { addSel(vis.filter(function (f) { return f.risk === 'seguro'; }).map(function (f) { return f.id; })); } }),
      U.el('button', { type: 'button', class: 'btn btn-sm btn-ghost', text: t('rf.select.clear'),
        onclick: function () { setSel([]); } })));

    var byBlock = {};
    sortDisplay(vis).forEach(function (f) { (byBlock[f.block_id] = byBlock[f.block_id] || []).push(f); });
    var blocks = ((FN.data.get('blocks') || {}).blocks || [])
      .filter(function (b) { return b.os_family === fam && byBlock[b.id]; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var known = {};
    var frag = document.createDocumentFragment();
    blocks.forEach(function (b) {
      known[b.id] = true;
      var blk = U.el('section', { class: 'block' },
        U.el('div', { class: 'block-head' }, U.el('h3', { text: L(b.title) }), U.el('p', { text: L(b.summary) })));
      var bf = document.createDocumentFragment();
      byBlock[b.id].forEach(function (f) { bf.appendChild(buildCard(f)); });
      blk.appendChild(bf);
      frag.appendChild(blk);
    });
    Object.keys(byBlock).forEach(function (id) {
      if (known[id]) return;
      var blk = U.el('section', { class: 'block' }, U.el('div', { class: 'block-head' }, U.el('h3', { text: id })));
      var bf = document.createDocumentFragment();
      byBlock[id].forEach(function (f) { bf.appendChild(buildCard(f)); });
      blk.appendChild(bf);
      frag.appendChild(blk);
    });
    sec.appendChild(frag);
    m.appendChild(sec);
  }

  /* ---------- Barra de selección ---------- */
  function deepLink() {
    var up = CFG.urlParams || {}, s = FN.state;
    var q = [];
    q.push((up.os || 'os') + '=' + encodeURIComponent(s.os));
    q.push((up.mode || 'mode') + '=' + encodeURIComponent(s.mode));
    if (getSel().length) q.push((up.selection || 'sel') + '=' + encodeURIComponent(getSel().join(',')));
    q.push((up.lang || 'lang') + '=' + encodeURIComponent(FN.i18n.lang));
    return location.origin + location.pathname + '?' + q.join('&');
  }

  function renderSelbar() {
    var m = U.$('#mount-selbar');
    if (!m) return;
    U.clear(m);
    if (!getSel().length) return;
    var list = selectedApplicable();
    var other = getSel().length - list.length;
    var maxRisk = 0;
    list.forEach(function (f) { if (RISK[f.risk] > maxRisk) maxRisk = RISK[f.risk]; });
    var countStat = U.el('div', { class: 'stat' }, U.el('strong', { text: t('rf.sel.count', { n: list.length }) }));
    if (other > 0) countStat.appendChild(U.el('span', { text: t('rf.sel.other', { n: other }) }));
    m.appendChild(U.el('div', { class: 'selbar', role: 'region', 'aria-label': t('rf.sel.count', { n: list.length }) },
      countStat,
      list.length ? U.el('div', { class: 'stat' }, U.el('span', { text: t('rf.sel.risk') }),
        badge('risk-' + RISK_BY_N[maxRisk], t('rf.risk.' + RISK_BY_N[maxRisk]))) : null,
      U.el('span', { class: 'spacer' }),
      U.el('button', { type: 'button', class: 'btn', text: t('rf.sel.link'), onclick: function () {
        U.copy(deepLink()).then(function (ok) { if (ok) U.toast(t('rf.sel.linkcopied')); });
      } }),
      U.el('button', { type: 'button', class: 'btn btn-ghost', text: t('rf.sel.clear'), onclick: function () { setSel([]); } }),
      U.el('button', { type: 'button', class: 'btn btn-primary', text: t('rf.sel.generate'), disabled: list.length ? null : true,
        onclick: function () { openScript(getSel()); } })));
  }

  function updateSelectionUI() {
    var sel = getSel();
    Object.keys(nodes).forEach(function (id) {
      var on = sel.indexOf(id) >= 0;
      nodes[id].cb.checked = on;
      if (on) nodes[id].card.classList.add('is-selected'); else nodes[id].card.classList.remove('is-selected');
    });
    renderSelbar();
  }

  /* ---------- Modal del script ---------- */
  function openScript(ids) {
    var list = listFor(ids);
    if (!list.length) { U.toast(t('rf.m.empty')); return; }
    var fmts = formats();
    var cur = { mode: 'apply', fmt: fmts[0] };
    var needBackup = list.some(function (f) { return f.modifies_system !== false; });
    var advanced = list.filter(function (f) { return f.risk === 'avanzado'; });
    var needRisk = advanced.length > 0 || FN.state.kit === 'extreme';

    var modeSel = U.el('select', { id: 'sc-mode' },
      U.el('option', { value: 'apply', text: t('rf.m.apply') }), U.el('option', { value: 'undo', text: t('rf.m.undo') }));
    var fmtSel = U.el('select', { id: 'sc-fmt' }, fmts.map(function (f) { return U.el('option', { value: f, text: '.' + f }); }));
    var ackB = U.el('input', { type: 'checkbox', id: 'sc-ack-b' });
    var ackR = U.el('input', { type: 'checkbox', id: 'sc-ack-r' });
    var notes = U.el('div', { class: 'stack' });
    var howto = U.el('p', { class: 'muted' });
    var pre = U.el('pre', { tabindex: '0', style: 'max-height:340px;overflow:auto' });
    var dlBtn = U.el('button', { type: 'button', class: 'btn btn-primary', text: t('rf.m.download') });
    var cpBtn = U.el('button', { type: 'button', class: 'btn', text: t('rf.m.copy') });
    var ackWrap = U.el('div', { class: 'stack' });
    var last = null;

    if (needBackup) ackWrap.appendChild(U.el('label', { class: 'check', 'for': 'sc-ack-b' }, ackB, U.el('span', { text: t('rf.m.ack.backup') })));
    if (needRisk) ackWrap.appendChild(U.el('label', { class: 'check', 'for': 'sc-ack-r' }, ackR, U.el('span', { text: t('rf.m.ack.risk') })));
    if (needBackup || needRisk) ackWrap.appendChild(U.el('p', { class: 'faint', text: t('rf.m.ack.needed') }));

    function ids3(arr) { return arr.join(', '); }

    function update() {
      var apply = cur.mode === 'apply';
      var work = apply ? list : list.slice().reverse();
      var r = generate(work, cur.mode, cur.fmt);
      last = r;
      pre.textContent = r.text;

      U.clear(notes);
      if (FN.state.kit === 'extreme') {
        var k = kitById('extreme');
        if (k && k.warning) notes.appendChild(notice('danger', L(k.title), L(k.warning)));
      }
      if (advanced.length) notes.appendChild(notice('danger', null, t('rf.m.advanced', { list: ids3(advanced.map(function (f) { return f.id; })) })));
      if (cur.fmt !== 'reg') {
        if (work.some(function (f) { return f.requires_admin; })) notes.appendChild(U.el('p', { class: 'faint', text: t('rf.m.admin') }));
        if (work.some(function (f) { return f.reboot; })) notes.appendChild(U.el('p', { class: 'faint', text: t('rf.m.reboot') }));
      }
      if (cur.fmt === 'sh' && family() === 'linux' && FN.state.linuxBase && FN.state.linuxBase !== 'posix' && FN.linux) {
        notes.appendChild(U.el('p', { class: 'faint', text: t('rf.m.linux', { base: FN.linux.baseLabel(FN.state.linuxBase) }) }));
      }
      if (r.manual && r.manual.length) notes.appendChild(U.el('p', { class: 'faint', text: t('rf.m.manual', { list: ids3(r.manual) }) }));
      if (r.skippedPs && r.skippedPs.length) notes.appendChild(notice('warn', null, t('rf.m.legacy.ps', { list: ids3(r.skippedPs) })));
      if (r.skippedShell && r.skippedShell.length) notes.appendChild(notice('warn', null, t('rf.m.skipped.shell', { list: ids3(r.skippedShell) })));
      if (cur.fmt === 'reg') {
        if (!r.included.length) notes.appendChild(notice('warn', null, t('rf.m.reg.none')));
        else if (r.skipped.length) notes.appendChild(notice('warn', null, t('rf.m.reg.skipped', { list: ids3(r.skipped) })));
      }

      howto.textContent = t('rf.m.run.' + cur.fmt, { file: r.name });
      ackWrap.hidden = !(apply && (needBackup || needRisk));
      var ok = !apply || ((!needBackup || ackB.checked) && (!needRisk || ackR.checked));
      var empty = cur.fmt === 'reg' && !r.included.length;
      dlBtn.disabled = !ok || empty;
      cpBtn.disabled = !ok || empty;
    }

    modeSel.addEventListener('change', function () { cur.mode = modeSel.value; update(); });
    fmtSel.addEventListener('change', function () { cur.fmt = fmtSel.value; update(); });
    ackB.addEventListener('change', update);
    ackR.addEventListener('change', update);
    dlBtn.addEventListener('click', function () { if (last) saveFile(last.name, cur.fmt, last.text); });
    cpBtn.addEventListener('click', function () {
      if (!last) return;
      U.copy(last.text).then(function (ok) {
        cpBtn.textContent = ok ? t('common.copied') : t('rf.m.copy');
        setTimeout(function () { cpBtn.textContent = t('rf.m.copy'); }, 1500);
      });
    });

    var listBox = U.el('ul', { class: 'steps' }, list.map(function (f) {
      return U.el('li', null, badge('risk-' + f.risk, t('rf.risk.' + f.risk)), ' ', L(f.title) || f.id);
    }));

    FN.modal.open(t('rf.m.title', { n: list.length }), U.el('div', { class: 'stack' },
      listBox,
      U.el('div', { class: 'form-grid' },
        U.el('div', { class: 'field' }, U.el('label', { 'for': 'sc-mode', text: t('rf.m.mode') }), modeSel),
        U.el('div', { class: 'field' }, U.el('label', { 'for': 'sc-fmt', text: t('rf.m.format') }), fmtSel)),
      notes,
      ackWrap,
      howto,
      U.el('div', { class: 'row' }, dlBtn, cpBtn),
      U.el('div', null, U.el('h4', { text: t('rf.m.preview') }), U.el('div', { class: 'code' }, pre))));
    update();
  }

  /* ======================================================================
     Orquestación
     ====================================================================== */
  function allFichasReady() {
    return FN.data.FICHA_FILES.every(function (f) { return !!FN.data.get(f); });
  }

  function renderAll() {
    renderBackup();
    renderKits();
    renderFichas();
    renderSelbar();
  }

  function init() {
    var sel = (FN.state.selection || []).slice();
    if (!sel.length) {
      try {
        var raw = localStorage.getItem(LS_SEL);
        var arr = raw ? JSON.parse(raw) : [];
        if (Array.isArray(arr)) sel = arr.filter(function (id) { return typeof id === 'string'; });
      } catch (e) { /* sin selección guardada */ }
    }
    FN.state.selection = sel;
    if (allFichasReady()) pruneUnknown();
  }

  FN.on('data:all', function () {
    pruneUnknown();
    renderAll();
  });

  FN.on('state:change', function (d) {
    var patch = (d && d.patch) || {};
    var keys = Object.keys(patch);
    if (keys.length === 1 && keys[0] === 'selection') {
      saveSel();
      updateSelectionUI();
      return;
    }

    var focusEl = document.activeElement;
    var focusId = focusEl && focusEl.id ? focusEl.id : null;
    var oldTop = (focusId && (focusId.indexOf('kit-') === 0 || focusId === 'flt-safe')) && focusEl.getBoundingClientRect
      ? focusEl.getBoundingClientRect().top : null;

    if ('os' in patch) renderBackup();
    renderKits();
    renderFichas();
    renderSelbar();

    if (focusId) {
      var target = document.getElementById(focusId);
      if (target && target.focus) {
        try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
        if (oldTop !== null && target.getBoundingClientRect) {
          var diff = target.getBoundingClientRect().top - oldTop;
          if (Math.abs(diff) > 1) window.scrollBy(0, diff);
        }
      }
    }
  });

  FN.fichasUI = {
    reveal: function (id) {
      var n = nodes[id];
      if (!n) return false;
      n.setExpanded(true);
      if (n.card.scrollIntoView) n.card.scrollIntoView({ block: 'center' });
      return true;
    },
    openScript: openScript
  };

  FN.register('render-fichas', { init: init, render: renderAll });
})();