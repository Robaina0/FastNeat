#!/usr/bin/env node
/* FastNeat — audit-fn.js
   Auditoría local sin dependencias externas (Node 18+, fetch nativo).
   Uso: node audit-fn.js [url_base]   (por defecto: http://localhost:8000/) */
'use strict';

const vm = require('vm');

const BASE = (process.argv[2] || 'http://localhost:8000/').replace(/\/+$/, '') + '/';
const fails = [];
const warns = [];
let passes = 0;

function pass(msg) { passes++; console.log('[PASS] ' + msg); }
function warn(msg) { warns.push(msg); console.warn('[WARN] ' + msg); }
function fail(msg) { fails.push(msg); console.error('[FAIL] ' + msg); }

async function get(rel) {
  const url = new URL(rel, BASE).href;
  try {
    const res = await fetch(url);
    return { ok: res.ok, status: res.status, url, text: await res.text() };
  } catch (e) {
    return { ok: false, status: 0, url, text: '', error: e.message };
  }
}

async function headOrGet(rel) {
  const url = new URL(rel, BASE).href;
  try {
    let res = await fetch(url, { method: 'HEAD' });
    if (res.status === 405) res = await fetch(url);
    return { ok: res.ok, status: res.status, url };
  } catch (e) {
    return { ok: false, status: 0, url, error: e.message };
  }
}

function loadConfigFromText(text) {
  const sandbox = { window: {}, self: {}, module: { exports: {} } };
  vm.runInNewContext(text, sandbox);
  return sandbox.window.FN_CONFIG || sandbox.module.exports || {};
}

function scanStrings(obj, pathStr, cb) {
  if (obj === null || obj === undefined) return;
  if (typeof obj === 'string') { cb(obj, pathStr); return; }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => scanStrings(v, pathStr + '[' + i + ']', cb));
    return;
  }
  if (typeof obj === 'object') {
    if (typeof obj.es === 'string' || typeof obj.en === 'string') {
      cb(obj, pathStr, true);
      return;
    }
    Object.keys(obj).forEach((k) => scanStrings(obj[k], pathStr ? pathStr + '.' + k : k, cb));
  }
}

function extractMatches(str, regex, group = 1) {
  const out = [];
  let m;
  while ((m = regex.exec(str)) !== null) out.push(m[group]);
  return out;
}

async function auditHtml(file, i18n) {
  const res = await get(file);
  if (!res.ok) { fail(file + ' -> HTTP ' + res.status); return; }
  pass(file + ' -> HTTP ' + res.status);

  const html = res.text;
  const symbols = new Set(extractMatches(html, /<symbol\b[^>]*\bid=["']([^"']+)["']/gi));
  const uses = extractMatches(html, /<use\b[^>]*\bhref=["']#([^"']+)["']/gi);
  for (const id of uses) {
    if (!symbols.has(id)) fail(file + ': <use href="#' + id + '"> sin <symbol id="' + id + '"> en la misma página');
  }

  // Rutas absolutas desde raíz (rompen GitHub Pages /FastNeat/)
  const rootPaths = extractMatches(html, /\b(?:href|src)=["'](\/(?!\/)[^"']*)["']/gi);
  for (const p of rootPaths) fail(file + ': ruta absoluta desde raíz "' + p + '" (usar "./...")');

  // Enlaces locales ./
  const localRefs = new Set(extractMatches(html, /\b(?:href|src)=["'](\.\/[^"'#?]+)["']/gi));
  for (const r of localRefs) {
    const chk = await headOrGet(r);
    if (!chk.ok) fail(file + ': recurso local roto "' + r + '" (HTTP ' + chk.status + ')');
  }

  // target="_blank" sin noopener noreferrer
  const blanks = extractMatches(html, /(<a\b[^>]*\btarget=["']_blank["'][^>]*>)/gi);
  for (const tag of blanks) {
    const rel = /\brel=["']([^"']*)["']/i.exec(tag);
    const val = rel ? rel[1].toLowerCase() : '';
    if (!val.includes('noopener') || !val.includes('noreferrer')) {
      fail(file + ': <a> con target="_blank" sin rel="noopener noreferrer": ' + tag);
    }
  }

  // data-i18n: claves existentes y sin <svg> dentro del nodo
  const i18nTags = extractMatches(html, /(<[a-z0-9-]+\b[^>]*\bdata-i18n=["']([^"']+)["'][^>]*>[\s\S]*?<\/[a-z0-9-]+>)/gi, 0);
  for (const block of i18nTags) {
    const keyM = /\bdata-i18n=["']([^"']+)["']/i.exec(block);
    if (!keyM) continue;
    const key = keyM[1];
    if (i18n && (!i18n.es || !(key in i18n.es))) warn(file + ': data-i18n="' + key + '" falta en data/i18n.json (es)');
    if (i18n && (!i18n.en || !(key in i18n.en))) warn(file + ': data-i18n="' + key + '" falta en data/i18n.json (en)');
    if (/<svg\b/i.test(block)) fail(file + ': data-i18n="' + key + '" envuelve un <svg> y lo borrará al traducir');
  }

  const attrMatches = extractMatches(html, /\bdata-i18n-attr=["']([^"']+)["']/gi);
  for (const pairs of attrMatches) {
    for (const pair of pairs.split(',')) {
      const idx = pair.indexOf(':');
      if (idx < 0) continue;
      const key = pair.slice(idx + 1).trim();
      if (i18n && (!i18n.es || !(key in i18n.es))) warn(file + ': data-i18n-attr="' + key + '" falta en data/i18n.json (es)');
      if (i18n && (!i18n.en || !(key in i18n.en))) warn(file + ': data-i18n-attr="' + key + '" falta en data/i18n.json (en)');
    }
  }
}

async function main() {
  console.log('Auditando FastNeat contra: ' + BASE);

  const cfgRes = await get('config.js');
  if (!cfgRes.ok) { fail('config.js -> HTTP ' + cfgRes.status); process.exit(1); }
  pass('config.js -> HTTP ' + cfgRes.status);
  const CFG = loadConfigFromText(cfgRes.text);

  // 1. Cargar y validar todos los JSON
  const dataPath = CFG.dataPath || 'data/';
  const dataFiles = CFG.dataFiles || [];
  const dataMap = {};

  for (const f of dataFiles) {
    const r = await get(dataPath + f);
    if (!r.ok) { fail(dataPath + f + ' -> HTTP ' + r.status); continue; }
    try {
      dataMap[f] = JSON.parse(r.text);
      pass(dataPath + f + ' JSON válido');
    } catch (e) {
      fail(dataPath + f + ' JSON inválido: ' + e.message);
    }
  }

  // 2. Paridad ES/EN de i18n.json
  const i18n = dataMap['i18n.json'];
  if (i18n && i18n.es && i18n.en) {
    const esKeys = Object.keys(i18n.es);
    const enKeys = Object.keys(i18n.en);
    esKeys.forEach((k) => { if (!(k in i18n.en)) fail('i18n.json: falta clave "' + k + '" en "en"'); });
    enKeys.forEach((k) => { if (!(k in i18n.es)) fail('i18n.json: falta clave "' + k + '" en "es"'); });
    pass('i18n.json paridad revisada (' + esKeys.length + ' es / ' + enKeys.length + ' en)');
  }

  // 3. Integridad referencial de fichas
  const schema = dataMap['schema.json'];
  const coreKeys = (schema && schema.ficha && schema.ficha.core_keys) || [];
  const blockIds = new Set(((dataMap['blocks.json'] && dataMap['blocks.json'].blocks) || []).map((b) => b.id));
  const kitIds = new Set(((dataMap['kits.json'] && dataMap['kits.json'].kits) || []).map((k) => k.id));
  const osIds = new Set(((dataMap['profile-options.json'] && dataMap['profile-options.json'].os) || []).map((o) => o.id));
  const seenFichas = new Set();

  for (const f of dataFiles.filter((n) => n.startsWith('fichas.'))) {
    const list = (dataMap[f] && (Array.isArray(dataMap[f]) ? dataMap[f] : dataMap[f].fichas)) || [];
    for (const item of list) {
      const id = item.id || '(sin id)';
      coreKeys.forEach((k) => { if (!(k in item)) fail(f + ' -> ' + id + ': falta clave núcleo "' + k + '"'); });
      if (seenFichas.has(id)) fail(f + ': ID duplicado "' + id + '"');
      seenFichas.add(id);
      if (item.block_id && !blockIds.has(item.block_id)) fail(f + ' -> ' + id + ': block_id roto "' + item.block_id + '"');
      (item.os || []).forEach((o) => { if (!osIds.has(o)) fail(f + ' -> ' + id + ': os desconocido "' + o + '"'); });
      (item.kits || []).forEach((k) => { if (!kitIds.has(k)) fail(f + ' -> ' + id + ': kit desconocido "' + k + '"'); });
    }
  }
  pass('Fichas auditadas: ' + seenFichas.size + ' en total');

  // 4. Escaneo bilingüe y calidad de copy en todos los JSON
  const techTokenRe = /\b(safe_filter|block_id|cmd_apply|cmd_undo|requires_admin|tested_by_fn|desktop_env|linux_base)\b/;
  const rawUrlRe = /https?:\/\/\S+/;
  const ignoreUrlField = /(\.|^)(url|repo|guideUrl|ublock_url|sources|cmd|cmd_apply|cmd_undo|log_cmd|winget)(\[|$|\.)/;

  for (const f of dataFiles) {
    const json = dataMap[f];
    if (!json) continue;
    scanStrings(json, f, (val, p, isBi) => {
      if (isBi) {
        if (!val.es && val.es !== '') warn(p + ': falta texto "es"');
        if (!val.en && val.en !== '') warn(p + ': falta texto "en"');
        if (typeof val.es === 'string') {
          if (/^(All|Careful|Warning|Yes|No)$/i.test(val.es.trim())) warn(p + '.es: posible palabra en inglés sin traducir "' + val.es + '"');
          if (techTokenRe.test(val.es)) warn(p + '.es: posible clave técnica expuesta (' + val.es + ')');
          if (rawUrlRe.test(val.es) && !ignoreUrlField.test(p)) warn(p + '.es: URL cruda dentro de texto descriptivo (' + val.es.slice(0, 80) + '…)');
        }
        if (typeof val.en === 'string') {
          if (/^(Ojo|Precaución|Todos|Todas)$/i.test(val.en.trim())) warn(p + '.en: posible palabra en español sin traducir "' + val.en + '"');
          if (techTokenRe.test(val.en)) warn(p + '.en: posible clave técnica expuesta (' + val.en + ')');
          if (rawUrlRe.test(val.en) && !ignoreUrlField.test(p)) warn(p + '.en: URL cruda dentro de texto descriptivo (' + val.en.slice(0, 80) + '…)');
        }
      } else if (/\.browser$/.test(p) && typeof val === 'string' && /^(All)$/i.test(val.trim())) {
        warn(p + ': título sin localizar "' + val + '"');
      }
    });
  }

  // 5. HTML + CSS + Manifest + SW + JS
  await auditHtml('index.html', i18n);
  await auditHtml('valoraciones.html', i18n);
  await auditHtml('404.html', i18n);

  const cssRes = await get('css/styles.css');
  if (!cssRes.ok) fail('css/styles.css -> HTTP ' + cssRes.status);
  else {
    pass('css/styles.css -> HTTP ' + cssRes.status);
    ['.os-ico', '.os-heading', '.footer-ico', '.grid.cols-2', '.is-selected', '.is-active'].forEach((sel) => {
      if (!cssRes.text.includes(sel)) warn('css/styles.css: falta selector esperado "' + sel + '"');
    });
  }

  const manRes = await get('manifest.json');
  if (!manRes.ok) fail('manifest.json -> HTTP ' + manRes.status);
  else {
    try {
      const man = JSON.parse(manRes.text);
      pass('manifest.json válido');
      for (const ic of (man.icons || [])) {
        const icRes = await headOrGet(ic.src);
        if (!icRes.ok) fail('manifest.json icono roto: ' + ic.src + ' (HTTP ' + icRes.status + ')');
        if (ic.purpose && /\bany\b/.test(ic.purpose) && /\bmaskable\b/.test(ic.purpose)) {
          warn('manifest.json: separa "any" y "maskable" en entradas distintas para ' + ic.src);
        }
      }
    } catch (e) { fail('manifest.json inválido: ' + e.message); }
  }

  const swRes = await get('sw.js');
  if (!swRes.ok) fail('sw.js -> HTTP ' + swRes.status);
  else pass('sw.js -> HTTP ' + swRes.status);

  const jsFiles = [
    'js/i18n.js', 'js/data.js', 'js/app.js', 'js/profile.js',
    'js/linux-tokens.js', 'js/render-fichas.js', 'js/search.js',
    'js/render-info.js', 'js/support.js'
  ];
  for (const jf of jsFiles) {
    const jr = await headOrGet(jf);
    if (!jr.ok) fail(jf + ' -> HTTP ' + jr.status);
    else pass(jf + ' -> HTTP ' + jr.status);
  }

  console.log('\n--- Resumen: ' + passes + ' PASS · ' + warns.length + ' WARN · ' + fails.length + ' FAIL ---');
  if (fails.length) process.exit(1);
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});