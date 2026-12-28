/* icons.js — иконки берутся из библиотеки ДС (icons/<раздел>/*.svg), шрифт Google — только резерв.
   Класс .material-icons с именем-лигатурой превращается в маску i-<имя> из icons.css;
   если правила для имени нет (в Figma такой иконки нет) — остаётся лигатура и её рисует шрифт.

   Страницам ничего подключать не нужно: и css, и этот файл тянет connect.js,
   а демо-стенды подключают их напрямую. */
(function () {
  'use strict';
  var SEL = '.material-icons, .material-icons-outlined';

  /* icons.css весит ~3 МБ, а этот файл connect.js подключает сразу — маски часто
     приезжают ПОЗЖЕ, чем выполняется скрипт. Поэтому «маски пока нет» не приговор:
     иконка прячется от лигатуры, встаёт в очередь и оживает, как только маска применилась. */
  var RETRY_MS = 100;
  var RETRY_LIMIT_MS = 15000;
  var pending = [];
  var pendingSince = 0;
  var retryTimer = null;
  var warned = {};

  function warnOnce(name) {
    if (warned[name] || !window.console || !console.warn) return;
    warned[name] = true;
    console.warn('[icons] нет иконки в ДС:', name);
  }

  function queue(el) {
    if (pending.indexOf(el) >= 0) return;
    if (!pending.length) pendingSince = Date.now();
    pending.push(el);
    scheduleRetry();
  }

  function scheduleRetry() {
    if (retryTimer) return;
    retryTimer = setTimeout(function () { retryTimer = null; sweepPending(); }, RETRY_MS);
  }

  function sweepPending() {
    if (!pending.length) return;
    var left = [];
    for (var i = 0; i < pending.length; i++) {
      var el = pending[i];
      if (!document.documentElement.contains(el)) continue;
      if (!applyOne(el)) left.push(el);
    }
    pending = left;
    if (!pending.length) return;
    if (Date.now() - pendingSince < RETRY_LIMIT_MS) { scheduleRetry(); return; }
    /* стили иконок так и не пришли (или такой иконки нет в Figma) — прячем лигатуру */
    for (var j = 0; j < pending.length; j++) {
      pending[j].hidden = true;
      warnOnce((pending[j].textContent || '').trim());
    }
    pending = [];
  }

  function iconClass(name) {
    return 'i-' + name.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
  }
  function clearIconClass(el) {
    var list = (el.className || '').split(/\s+/);
    for (var i = 0; i < list.length; i++) if (list[i].indexOf('i-') === 0) el.classList.remove(list[i]);
  }
  function applyOne(el) {
    /* лигатура может поменяться в том же узле (autorenew ↔ check_circle): текст узла —
       новый источник имени, имя последней применённой маски хранится в data-ds-icon-name */
    var raw = (el.textContent || '').replace(/\s+/g, ' ').trim();
    var name = raw || el.getAttribute('data-ds-icon-name') || '';
    if (!name) return true;
    var c = iconClass(name);
    /* иконку может спрятать сама страница (hidden на .material-icons — стрелка «вверх» у Select,
       иконка в скрытом состоянии) — такой hidden не трогаем: el.__dsWaitHidden = прятали мы сами */
    var authorHidden = el.hidden && !el.__dsWaitHidden;
    if (el.getAttribute('data-ds-icon') === '1' && !raw && el.classList.contains(c) && !el.__dsWaitHidden) return true;
    clearIconClass(el);
    el.classList.add(c);
    var cs = window.getComputedStyle(el);
    var mask = cs.maskImage || cs.webkitMaskImage || '';
    if (!mask || mask === 'none') {
      /* маска ещё не применилась: убираем класс, прячем слово-лигатуру и пробуем позже */
      el.classList.remove(c);
      if (!authorHidden) { el.hidden = true; el.__dsWaitHidden = true; }
      queue(el);
      return false;
    }
    if (el.__dsWaitHidden) { el.hidden = false; el.__dsWaitHidden = false; }
    el.setAttribute('data-ds-icon', '1');
    el.setAttribute('data-ds-icon-name', name);
    el.setAttribute('aria-hidden', 'true');
    if (raw) el.textContent = '';
    return true;
  }

  function applyTo(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.matches && node.matches(SEL)) applyOne(node);
    if (!node.querySelectorAll) return;
    var list = node.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) applyOne(list[i]);
  }

  function apply(root) {
    var scope = root || document;
    if (scope.nodeType === 1) { applyTo(scope); return; }
    var list = scope.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) applyOne(list[i]);
  }

  function run() { apply(document.documentElement); observe(); }

  /* любая догрузившаяся таблица стилей (и полная загрузка страницы) — повод пройти
     по иконкам ещё раз: те, что ждут в очереди, в этот момент и оживают */
  window.addEventListener('load', function (e) {
    var t = e.target;
    if (!t || t === window || t === document || (t.tagName && t.tagName === 'LINK')) {
      apply(document.documentElement);
    }
  }, true);

  function observe() {
    if (!window.MutationObserver) return;
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'characterData') {
          var parent = m.target && m.target.parentNode;
          if (parent && parent.nodeType === 1) applyTo(parent);
          continue;
        }
        var added = m.addedNodes;
        for (var j = 0; j < added.length; j++) if (added[j].nodeType === 1) applyTo(added[j]);
        /* смена лигатуры в уже размеченной иконке: el.textContent = 'другое_имя' добавляет текстовый узел */
        if (m.target && m.target.nodeType === 1 && m.target.matches && m.target.matches(SEL)) applyOne(m.target);
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();

  window.DSIcons = { apply: apply, count: 1178 };
})();
