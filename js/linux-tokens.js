/* FastNeat — js/linux-tokens.js
   Resuelve los tokens de las fichas Linux ({{PKG_INSTALL}}, {{SVC_ENABLE:nombre}}, ...)
   con data/linux-bases.json, y genera el chequeo de distribución para los scripts. */
(function () {
  'use strict';
  var FN = window.FN = window.FN || {};

  function data() { return FN.data.get('linux-bases') || {}; }
  function bases() { return data().bases || {}; }
  function privilege() { return data().privilege_snippet || ''; }

  function unavailable(name) {
    var isPkg = name.indexOf('PKG_') === 0;
    return 'echo "FastNeat: paso no disponible en esta base (' + name + ')" >&2' + (isPkg ? ' #' : '');
  }

  /* Sin base elegida (baseId vacío o desconocido) deja el texto con sus tokens. */
  function resolve(cmd, baseId) {
    var text = (cmd === null || cmd === undefined) ? '' : String(cmd);
    var base = bases()[baseId];
    if (!base) return { text: text, unresolved: [] };
    var unresolved = [];
    text = text.replace(/\{\{([A-Z_]+)(?::([^}]+))?\}\}/g, function (m, name, arg) {
      if (name === 'SVC_ENABLE' || name === 'SVC_DISABLE') {
        var tpl = base.svc && base.svc[name === 'SVC_ENABLE' ? 'enable' : 'disable'];
        if (!tpl || !arg) { unresolved.push(m); return unavailable(name); }
        return tpl.replace(/\{svc\}/g, arg);
      }
      var val = base.tokens && base.tokens[name];
      if (!val) { unresolved.push(m); return unavailable(name); }
      return val;
    });
    return { text: text, unresolved: unresolved };
  }

  function hasTokens(cmd) { return /\{\{[A-Z_]+(?::[^}]+)?\}\}/.test(String(cmd || '')); }
  function usesSudo(cmd) { return /\$SUDO/.test(String(cmd || '')); }

  /* Para copiar y pegar suelto en una terminal: antepone la definición de $SUDO si hace falta. */
  function withPrivilege(text) {
    text = String(text || '');
    return usesSudo(text) && privilege() ? privilege() + '\n' + text : text;
  }

  function baseLabel(baseId) {
    var b = bases()[baseId];
    return b ? b.label : baseId;
  }

  function initKind(baseId) {
    var b = bases()[baseId];
    return b ? b.init : 'any';
  }

  /* Bloque de shell que detiene el script si el sistema no coincide con la base elegida.
     FASTNEAT_FORCE=1 lo salta. Para "posix" no devuelve nada. */
  function verifySnippet(baseId) {
    var b = bases()[baseId];
    if (!b || !b.detect_ids || !b.detect_ids.length) return '';
    var pats = b.detect_ids.map(function (id) { return '*" ' + id + ' "*'; }).join('|');
    var label = String(b.label || baseId).replace(/["$`\\]/g, '');
    return [
      'FN_OSID="$( . /etc/os-release 2>/dev/null; echo "$ID $ID_LIKE" )"',
      'case " $FN_OSID " in',
      '  ' + pats + ') ;;',
      '  *) echo "FastNeat: esta guia es para ' + label + ' pero tu sistema es: $FN_OSID" >&2',
      '     [ "$FASTNEAT_FORCE" = "1" ] || exit 1 ;;',
      'esac'
    ].join('\n');
  }

  FN.linux = {
    resolve: resolve, hasTokens: hasTokens, usesSudo: usesSudo, privilege: privilege,
    withPrivilege: withPrivilege, baseLabel: baseLabel, initKind: initKind,
    verifySnippet: verifySnippet,
    baseIds: function () { return Object.keys(bases()); },
    warnings: function () { return data().warnings || []; }
  };
})();