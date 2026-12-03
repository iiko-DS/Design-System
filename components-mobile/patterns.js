/* ============================================================
   components-mobile — Паттерны поведения (рантайм, один источник)
   ------------------------------------------------------------
   Два уровня:
     1) ЗДЕСЬ — реализации самих поведений (свайп, long-press, шторка,
        скрим, таймер, прокрутка активной вкладки). Каждое поведение
        написано один раз.
     2) components/<Имя>_DS/patterns.js — манифест компонента: какие
        селекторы с какими поведениями связаны («файл паттернов
        компонента»). Правишь манифест — паттерн добавляется/убирается
        у компонента везде, где подключён мобильный слой.

   Поведения срабатывают только в активном мобильном контексте:
     data-mode="mobile" (и без вложенного data-mode="desktop"), как CSS.

   Подключение — через connect.js (data-mobile / data-auto-mobile)
   или examples-360.js: подтягиваются patterns.css + этот файл.
   ============================================================ */
(function () {
  'use strict';

  var cs = document.currentScript;
  if (!cs) {
    var all = document.getElementsByTagName('script');
    for (var i = all.length - 1; i >= 0; i--) {
      if (/patterns\.js$/.test(all[i].src || '')) { cs = all[i]; break; }
    }
  }
  var BASE = (cs && cs.src) ? cs.src.replace(/patterns\.js.*$/, '') : '';

  /* манифест: какие компоненты имеют файл patterns.js (один список) */
  var COMPONENTS = [
    'Snackbar_DS',
    'Hint-Tooltip_DS',
    'Backdrop_DS',
    'Tabs_DS',
    'Menu_DS',
    'Select_DS'
  ];

  /* ── мобильный контекст ───────────────────────────────────── */
  function isMobile(el) {
    if (!el || !el.closest) return false;
    var html = document.documentElement;
    if (html.getAttribute('data-mode') === 'mobile') return !el.closest('[data-mode="desktop"]');
    return !!el.closest('[data-mode="mobile"]');
  }

  /* ── общие утилиты ────────────────────────────────────────── */
  var tooltip = null;
  function ensureTooltip() {
    if (tooltip && document.body.contains(tooltip)) return tooltip;
    tooltip = document.createElement('div');
    tooltip.className = 'ds-mob-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    document.body.appendChild(tooltip);
    return tooltip;
  }

  function openSheet(sheet) {
    if (!sheet) return;
    sheet.removeAttribute('hidden');
    var scrim = document.querySelector('.ds-backdrop[data-mob-sheet-scrim]');
    if (!scrim) {
      scrim = document.createElement('div');
      scrim.className = 'ds-backdrop ds-mob-sheet-scrim';
      scrim.setAttribute('data-mob-sheet-scrim', '');
      scrim.setAttribute('aria-hidden', 'true');
      document.body.appendChild(scrim);
    }
    scrim.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    sheet.__dsmobScrim = scrim;
    /* тап по затемнению шторки закрывает её */
    scrim.onclick = function () { closeSheet(sheet); };
  }

  function closeSheet(sheet) {
    if (!sheet) return;
    sheet.setAttribute('hidden', '');
    if (sheet.__dsmobScrim && sheet.__dsmobScrim.parentNode) {
      sheet.__dsmobScrim.setAttribute('hidden', '');
    }
    if (!document.querySelector('.ds-mob-sheet:not([hidden])')) {
      document.body.style.overflow = '';
    }
  }

  function dismiss(el) {
    el.setAttribute('hidden', '');
    el.dispatchEvent(new CustomEvent('ds-mob-dismiss', { bubbles: true }));
  }

  /* ── реализации поведений ─────────────────────────────────── */
  var BEHAVIORS = {

    /* снекбар/плашка закрывается свайпом вниз */
    'swipe-dismiss': { type: 'pointerdown', fn: function (el, e) {
      if (!e.isPrimary) return;
      var startY = e.clientY, startH = el.getBoundingClientRect().height, moved = false;
      function move(ev) {
        var dy = Math.max(0, ev.clientY - startY);
        moved = moved || dy > 6;
        if (!moved) return;
        el.style.transform = 'translateY(' + dy + 'px)';
        el.style.opacity = String(Math.max(0, 1 - dy / startH));
      }
      function up(ev) {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        el.style.transform = '';
        el.style.opacity = '';
        if (ev.clientY - startY > startH * 0.4) dismiss(el);
      }
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    } },

    /* подсказка по долгому нажатию: текст — из data-mob-longpress/aria-label */
    'long-press': { type: 'pointerdown', fn: function (el, e) {
      if (!e.isPrimary) return;
      var timer = setTimeout(function () {
        var tip = ensureTooltip();
        tip.textContent = el.getAttribute('data-mob-longpress') || el.getAttribute('aria-label') || '';
        var r = el.getBoundingClientRect();
        tip.style.left = (r.left + r.width / 2) + 'px';
        tip.style.top = r.top + 'px';
        tip.classList.add('is-on');
      }, 500);
      function clear() {
        clearTimeout(timer);
        if (tooltip) tooltip.classList.remove('is-on');
        document.removeEventListener('pointerup', clear);
        document.removeEventListener('pointercancel', clear);
      }
      document.addEventListener('pointerup', clear);
      document.addEventListener('pointercancel', clear);
    } },

    /* тап по затемнению закрывает связанный оверлей */
    'scrim-close': { type: 'click', fn: function (el) {
      var target = el.getAttribute('data-mob-scrim');
      if (target) {
        var t = document.querySelector(target);
        if (t) dismiss(t);
      }
      el.setAttribute('hidden', '');
    } },

    /* открыть шторку (selector — в data-mob-sheet-open) */
    'sheet-open': { type: 'click', fn: function (el) {
      var target = el.getAttribute('data-mob-sheet-open');
      if (target) openSheet(document.querySelector(target));
    } },

    /* закрыть ближайшую шторку */
    'sheet-close': { type: 'click', fn: function (el) {
      closeSheet(el.closest('.ds-mob-sheet'));
    } },

    /* кнопка закрывает родительский контейнер (снекбар/диалог) */
    'parent-close': { type: 'click', fn: function (el) {
      var host = el.closest('.ds-snackbar, .ds-mob-sheet, .ds-dialog-view');
      if (host) dismiss(host);
    } },

    /* активная вкладка подтягивается в видимую часть */
    'active-into-view': { type: 'click', fn: function (el) {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    } }
  };

  /* ── публичный API ────────────────────────────────────────── */
  function on(type, sel, fn) {
    document.addEventListener(type, function (e) {
      var el = e.target && e.target.closest ? e.target.closest(sel) : null;
      if (!el || !isMobile(el)) return;
      fn(el, e);
    }, true);
  }

  var bound = {};
  function component(name, spec) {
    Object.keys(spec).forEach(function (sel) {
      spec[sel].forEach(function (bname) {
        var b = BEHAVIORS[bname];
        if (!b || !b.type) return;
        var key = b.type + '|' + sel + '|' + bname;
        if (bound[key]) return;
        bound[key] = true;
        on(b.type, sel, b.fn);
      });
    });
  }

  window.DSMobilePatterns = { component: component, isMobile: isMobile, on: on };

  /* Esc закрывает шторки (и возвращает прокрутку), если они открыты */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('.ds-mob-sheet:not([hidden])');
    if (open) closeSheet(open);
  });

  /* ── загрузка манифестов компонентов ──────────────────────── */
  function load(name) {
    if (!BASE) return;
    var s = document.createElement('script');
    s.src = BASE + 'components/' + name + '/patterns.js';
    s.async = false;
    document.body.appendChild(s);
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  ready(function () { COMPONENTS.forEach(load); });
})();
