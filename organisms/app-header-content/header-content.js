/* header-content — СОВМЕСТИМОСТЬ (legacy-путь).
   Реализация перенесена в molecules/base/header-content/ — единственный источник:
   molecules/base/header-content/header-content.js.
   Этот файл — тонкий загрузчик: подключает канонический скрипт и до его загрузки держит
   вызовы HeaderContent.apply / set / applyConfigs в очереди (публичный API прежний:
   HeaderContent.apply, HeaderContent.set, HeaderContent.parts). */
(function () {
  'use strict';

  if (window.HeaderContent) return;   /* реализация уже загружена (каноническая или этот же загрузчик) */

  var cs = document.currentScript;
  if (!cs) {
    var ss = document.getElementsByTagName('script');
    for (var i = ss.length - 1; i >= 0; i--) {
      if (/app-header-content\/header-content\.js/.test(ss[i].src || '')) { cs = ss[i]; break; }
    }
  }
  var src = (cs && cs.src) || '';
  var target = src.replace(/organisms\/app-header-content\/header-content\.js(\?.*)?$/, 'molecules/base/header-content/header-content.js');
  if (target === src) target = src.replace(/app-header-content\/header-content\.js(\?.*)?$/, 'molecules/base/header-content/header-content.js');
  if (!target || target === src) {
    if (window.console && console.warn) console.warn('[HeaderContent] legacy-путь: не удалось вычислить адрес molecules/base/header-content/header-content.js');
    return;
  }

  var PARTS = ['arrow', 'subtitle', 'status', 'after', 'search', 'actions', 'menu'];
  var queue = [];
  window.HeaderContent = {
    __legacyShim: true,
    parts: PARTS,
    apply: function (root) { queue.push([0, root]); },
    set: function (root, parts) { queue.push([1, root, parts]); },
    applyConfigs: function (root) { queue.push([2, root]); }
  };

  var utilSrc = target.replace(/molecules\/base\/header-content\/header-content\.js(\?.*)?$/, 'blocks/shared/block-util.js');
  var head = document.head || document.documentElement;
  function loadCanonical() {
    var s = document.createElement('script');
    s.src = target;
    s.async = false;
    s.setAttribute('data-hc-compat', '1');
    s.onload = function () {
      var hc = window.HeaderContent;
      if (!hc || hc.__legacyShim) return;
      var q = queue; queue = [];
      for (var k = 0; k < q.length; k++) {
        var c = q[k];
        if (c[0] === 0) hc.apply(c[1]);
        else if (c[0] === 1) hc.set(c[1], c[2]);
        else if (c[0] === 2) hc.applyConfigs(c[1]);
      }
    };
    s.onerror = function () {
      if (window.console && console.warn) console.warn('[HeaderContent] не загрузился ' + target);
    };
    head.appendChild(s);
  }
  if (window.DSBlockUtil || !utilSrc || utilSrc === target) { loadCanonical(); return; }
  var u = document.createElement('script');
  u.src = utilSrc;
  u.async = false;
  u.onload = loadCanonical;
  u.onerror = loadCanonical;
  head.appendChild(u);
})();