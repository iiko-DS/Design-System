/* icons.js — иконки берутся из библиотеки ДС (icons/<раздел>/*.svg), шрифт Google — только резерв.
   Класс .material-icons с именем-лигатурой превращается в маску i-<имя> из icons.css;
   если правила для имени нет (в Figma такой иконки нет) — иконка скрывается с предупреждением.

   Страницам ничего подключать не нужно: и css, и этот файл тянет connect.js,
   а демо-стенды подключают их напрямую. */
(function () {
  'use strict';
  var SEL = '.material-icons, .material-icons-outlined';
  /* Иконки, проверенные до загрузки icons.css, ждут в pending: на холодной загрузке стили ДС
     применяются позже первого прохода (а событие load может задержаться из-за внешних шрифтов),
     поэтому решение принимается по пробе: появилась ли в документе хоть одна маска ДС.
     Пока стили не готовы — ничего не скрываем и повторяем проверку. */
  var pending = [];
  var seen = new WeakSet();
  var finalized = false;
  var tries = 0;
  var MAX_TRIES = 24;      /* ~6 c ожидания стилей, дальше — финальное решение */

  function maskOf(el) {
    var cs = window.getComputedStyle(el);
    return cs.maskImage || cs.webkitMaskImage || '';
  }

  function stylesReady() {
    if (stylesReady.cached) return true;
    if (!document.body) return false;
    var p = document.createElement('span');
    p.className = 'i-close';
    p.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;';
    document.body.appendChild(p);
    var m = maskOf(p);
    p.remove();
    if (m && m !== 'none') stylesReady.cached = true;
    return !!stylesReady.cached;
  }

  function applyOne(el, final) {
    if (el.getAttribute('data-ds-icon') === '1') return;
    var name = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!name) return;
    var c = 'i-' + name.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
    el.classList.add(c);
    var mask = maskOf(el);
    if (!mask || mask === 'none') {
      el.classList.remove(c);
      /* стили ДС ещё не пришли — подождём; иначе решение окончательное */
      if (!stylesReady()) {
        if (!seen.has(el)) { seen.add(el); pending.push(el); scheduleFlush(); }
        return;
      }
      el.hidden = true;
      if (window.console && console.warn) console.warn('[icons] нет иконки в ДС:', name);
      return;
    }
    el.hidden = false;
    el.setAttribute('data-ds-icon', '1');
    el.setAttribute('aria-hidden', 'true');
    el.textContent = '';
  }

  /* обрабатываем очередь всегда, когда стили готовы, — иначе иконки, добавленные
     повторным рендером экрана, навсегда остаются словами-лигатурами */
  function flushPending(finalPass) {
    if (!stylesReady() && !finalPass) { retryLater(); return; }
    var list = pending;
    pending = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].isConnected !== false) applyOne(list[i], true);
    }
    if (finalPass) finalized = true;
  }

  function retryLater() {
    tries++;
    if (tries > MAX_TRIES) { flushPending(true); return; }
    setTimeout(function () {
      if (!finalized) flushPending(false);
    }, 250);
  }

  var flushTimer = 0;
  function scheduleFlush() {
    if (flushTimer) return;
    flushTimer = setTimeout(function () { flushTimer = 0; flushPending(false); }, 0);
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

  function observe() {
    if (!window.MutationObserver) return;
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) applyTo(added[j]);
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  /* первый шанс — сразу после текущего прохода; пока стили не пришли — повторы до 6 c */
  setTimeout(function () { if (!finalized) flushPending(false); }, 0);
  window.addEventListener('load', function () { flushPending(false); });

  window.DSIcons = { apply: apply, count: 1178 };
})();
