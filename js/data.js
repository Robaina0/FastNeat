/* FastNeat — js/data.js
   Carga los JSON de data/ (rutas relativas), los guarda en memoria y valida la integridad. */
(function () {
  'use strict';
  var FN = window.FN = window.FN || {};
  var CFG = window.FN_CONFIG || {};
  var BASE = CFG.dataPath || 'data/';
  var FICHA_FILES = ['fichas.windows-modern.json', 'fichas.windows-legacy.json', 'fichas.linux.json', 'fichas.macos.json'];

  var promises = {};
  var store = {};
  var errors = [];
  var fichasCache = null;

  function load(file) {
    if (promises[file]) return promises[file];
    promises[file] = fetch(BASE + file)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (json) {
        store[file] = json;
        fichasCache = null;
        return json;
      })
      .catch(function (err) {
        errors.push({ file: file, message: String((err && err.message) || err) });
        store[file] = null;
        return null;
      });
    return promises[file];
  }

  function loadAll(files) {
    return Promise.all((files || []).map(load));
  }

  function get(name) {
    var file = String(name).replace(/\.json$/, '') + '.json';
    return store[file] || null;
  }

  /* Todas las fichas de los 4 archivos, cada una con ._src (archivo de origen). */
  function fichas() {
    if (fichasCache) return fichasCache;
    var out = [];
    FICHA_FILES.forEach(function (f) {
      var j = store[f];
      if (!j) return;
      var arr = Array.isArray(j) ? j : (j.fichas || []);
      arr.forEach(function (x) { x._src = f; out.push(x); });
    });
    fichasCache = out;
    return out;
  }

  /* Revisa claves núcleo, IDs duplicados y referencias rotas. Solo avisa por consola. */
  function validate() {
    var issues = [];
    var blocks = {}, kits = {}, osIds = {}, seen = {};
    ((get('blocks') || {}).blocks || []).forEach(function (b) { blocks[b.id] = true; });
    ((get('kits') || {}).kits || []).forEach(function (k) { kits[k.id] = true; });
    ((get('profile-options') || {}).os || []).forEach(function (o) { osIds[o.id] = true; });
    var core = ((get('schema') || {}).ficha || {}).core_keys || [];

    fichas().forEach(function (f) {
      var id = f.id || '(sin id)';
      core.forEach(function (k) { if (!(k in f)) issues.push(id + ': falta la clave núcleo "' + k + '"'); });
      if (seen[f.id]) issues.push(id + ': ID duplicado');
      seen[f.id] = true;
      if (f.block_id && !blocks[f.block_id]) issues.push(id + ': block_id inexistente "' + f.block_id + '"');
      (f.os || []).forEach(function (o) { if (!osIds[o]) issues.push(id + ': os desconocido "' + o + '"'); });
      (f.kits || []).forEach(function (k) { if (!kits[k]) issues.push(id + ': kit desconocido "' + k + '"'); });
    });

    FN.data.issues = issues;
    if (issues.length && window.console) {
      console.warn('[FastNeat] ' + issues.length + ' problema(s) en los datos:\n' + issues.join('\n'));
    }
    return issues;
  }

  FN.data = {
    load: load, loadAll: loadAll, get: get, fichas: fichas, validate: validate,
    errors: errors, issues: [], FICHA_FILES: FICHA_FILES
  };
})();