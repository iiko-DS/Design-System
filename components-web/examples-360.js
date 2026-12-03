/* ============================================================
   Адаптивная версия примеров — попап «Планшет 768 / Телефон 375» (общий)
   ------------------------------------------------------------
   Что делает:
     · в строке заголовка каждого примера (раздел «Примеры в интерфейсе»)
       ставит кнопку-иконку с подсказкой «Адаптивная версия для планшета
       768 и телефона 375» (если у страницы уже есть своя такая кнопка —
       использует её);
     · клик открывает попап с тем же живым примером: узлы .example-window
       переезжают внутрь и при закрытии возвращаются на место — состояние
       и обработчики сохраняются;
     · в попапе вкладки ДС «Планшет 768» (первая, открывается всегда) и
       «Телефон 375»; на телефоне — мобильная раскладка (класс is-phone на
       попапе, правила — в examples.css) плюс мобильный слой ДС
       (data-mode="mobile" на сцене примера), на планшете — десктопная
       раскладка в окне 768;
     · закрытие: крестик, затемнение, Esc (сначала закрывает диалог/панель
       внутри примера); фокус возвращается на иконку.

   Мобильный слой ДС: скрипт сам подтягивает components-mobile/modes.css и
   components-mobile/components/index.css (если страница их ещё не подключила)
   и на телефоне вешает data-mode="mobile" на сцену — компоненты переходят
   на мобильные размеры.
   Подключение: <script src="../../examples-360.js" defer></script>
   (стили — в общем examples.css).
   ============================================================ */
(function () {
  'use strict';

  /* ── мобильный слой ДС: подтягиваем сами, если страница ещё не подключила ──
     Порядок важен: modes.css и index.css должны идти ПОСЛЕ десктопных
     components-web (страница подключает их в head, поэтому добавляем в конец). */
  var cs = document.currentScript;
  if (!cs) {
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (/examples-360\.js/.test(scripts[i].src || '')) { cs = scripts[i]; break; }
    }
  }
  var BASE = (cs && cs.src) ? cs.src.replace(/examples-360\.js.*$/, '') : '';
  function hasLink(marker) {
    return !!document.querySelector('link[href*="' + marker + '"]');
  }
  function addCss(href) {
    if (!href) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }
  function hasScript(marker) {
    var ss = document.getElementsByTagName('script');
    for (var i = 0; i < ss.length; i++) {
      if ((ss[i].getAttribute('src') || '').indexOf(marker) >= 0) return true;
    }
    return false;
  }
  function addJs(src) {
    if (!src) return;
    var s = document.createElement('script');
    s.src = src;
    s.async = false;
    document.body.appendChild(s);
  }
  if (BASE) {
    if (!hasLink('components-mobile/modes.css')) addCss(BASE + '../components-mobile/modes.css');
    if (!hasLink('components-mobile/components/index.css')) addCss(BASE + '../components-mobile/components/index.css');
    if (!hasLink('components-mobile/patterns.css')) addCss(BASE + '../components-mobile/patterns.css');
    if (!hasScript('components-mobile/patterns.js')) addJs(BASE + '../components-mobile/patterns.js');
  }

  /* уже есть попап (например, старая разметка страницы) — не дублируем */
  if (document.querySelector('[data-ex360-popup]')) return;

  var TIP = 'Адаптивная версия для планшета 768 и телефона 375';
  var ARIA = 'Показать пример на телефоне 375 и планшете 768';

  /* окна примеров — только после заголовка «Примеры в интерфейсе»:
     страницы кладут примеры в свои блоки, поэтому берём все окна #main,
     которые идут после этого заголовка (примеры из «Поведения» не трогаем) */
  var main = document.getElementById('main') || document.body;
  var anchor = document.getElementById('examples');
  var all = Array.prototype.slice.call(main.querySelectorAll('.example-window, [data-ex360-win]'));
  var windows = anchor
    ? all.filter(function (w) { return anchor.compareDocumentPosition(w) & 4; })
    : all;
  if (!windows.length) return;

  function orderTableOf() {
    var found = null;
    windows.forEach(function (w) {
      if (!found) found = w.querySelector('[data-order-table]');
    });
    return found;
  }

  function isHeading(el) {
    return el && el.matches && el.matches('h2, h3');
  }

  /* ближайший заголовок перед окном примера (в том же блоке) */
  function headingFor(win) {
    var node = win.previousElementSibling;
    while (node) {
      if (isHeading(node)) return node;
      if (node.querySelector) {
        var inner = node.querySelector('h2, h3');
        if (inner) return inner;
      }
      node = node.previousElementSibling;
    }
    var parent = win.parentElement;
    while (parent && parent !== document.body) {
      var prev = parent.previousElementSibling;
      while (prev) {
        if (isHeading(prev)) return prev;
        var deep = prev.querySelector ? prev.querySelector('h2, h3') : null;
        if (deep) return deep;
        prev = prev.previousElementSibling;
      }
      parent = parent.parentElement;
    }
    return null;
  }

  function makeTrigger() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text ex-h-tip';
    btn.setAttribute('data-ex360-open', '');
    btn.setAttribute('data-tip', TIP);
    btn.setAttribute('aria-label', ARIA);
    btn.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons">devices</span></span></span>';
    return btn;
  }

  /* строка заголовка: своя уже есть (страница сделала .ex-h) — берём её,
     иначе оборачиваем заголовок и ставим кнопку внутрь */
  function holderFor(win) {
    var head = headingFor(win);
    if (!head) return null;
    var holder = head.parentElement;
    if (holder && holder.classList && holder.classList.contains('ex-h')) return holder;
    var wrap = document.createElement('div');
    wrap.className = 'ex-h';
    head.parentNode.insertBefore(wrap, head);
    wrap.appendChild(head);
    return wrap;
  }

  /* ── попап ───────────────────────────────────────────────── */
  var scrim = document.createElement('div');
  scrim.className = 'ex360-scrim ds-backdrop';
  scrim.setAttribute('data-ex360-scrim', '');
  scrim.hidden = true;

  var popup = document.createElement('div');
  popup.className = 'ex360 ds-card ds-card--shadow';
  popup.setAttribute('data-ex360-popup', '');
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-modal', 'true');
  popup.setAttribute('aria-labelledby', 'ex360-title');
  popup.hidden = true;
  popup.innerHTML =
    '<div class="ex360__head">' +
      '<span class="ex360__title ds-text-body-m-16-normal-medium" id="ex360-title" data-ex360-title>Адаптивная версия</span>' +
      '<button type="button" class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text" data-ex360-close aria-label="Закрыть"><span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons">close</span></span></span></button>' +
    '</div>' +
    '<div class="ex360__tabs">' +
      '<div class="ds-tabs ds-tabs--lvl2" role="tablist" aria-label="Ширина примера">' +
        '<button type="button" class="ds-tab ds-tab--active" role="tab" aria-selected="true" data-ex360-size="768">Планшет 768</button>' +
        '<button type="button" class="ds-tab" role="tab" aria-selected="false" data-ex360-size="375">Телефон 375</button>' +
      '</div>' +
    '</div>' +
    '<div class="ex360__stage" data-ex360-stage></div>';

  document.body.appendChild(scrim);
  document.body.appendChild(popup);

  var stage = popup.querySelector('[data-ex360-stage]');
  var titleEl = popup.querySelector('[data-ex360-title]');
  var closeBtn = popup.querySelector('[data-ex360-close]');
  var sizeTabs = popup.querySelectorAll('[data-ex360-size]');
  var currentWins = [];
  var marks = [];
  var trigger = null;

  function setMode(size) {
    var phone = size === '375';
    popup.classList.toggle('is-phone', phone);
    /* мобильный слой ДС: на телефоне компоненты переходят на мобильные
       размеры, на планшете — остаются десктопными */
    if (phone) stage.setAttribute('data-mode', 'mobile');
    else stage.removeAttribute('data-mode');
    Array.prototype.forEach.call(sizeTabs, function (t) {
      var on = t.getAttribute('data-ex360-size') === size;
      t.classList.toggle('ds-tab--active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  Array.prototype.forEach.call(sizeTabs, function (tab) {
    tab.addEventListener('click', function () {
      setMode(tab.getAttribute('data-ex360-size'));
    });
  });

  /* текст заголовка без ссылки-якоря «#», которую гайд добавляет в h2/h3 */
  function titleOf(head) {
    if (!head) return 'Адаптивная версия';
    var clone = head.cloneNode(true);
    Array.prototype.forEach.call(clone.querySelectorAll('a'), function (a) {
      a.parentNode.removeChild(a);
    });
    return clone.textContent.replace(/\s+/g, ' ').trim() || 'Адаптивная версия';
  }

  function open(btn, wins) {
    if (!wins || !wins.length) return;
    /* заголовок ищем до переноса окон в попап */
    var head = headingFor(wins[0]);
    trigger = btn;
    marks = wins.map(function (w) {
      var m = document.createComment('ex360');
      w.parentNode.insertBefore(m, w);
      stage.appendChild(w);
      return { mark: m, win: w };
    });
    titleEl.textContent = titleOf(head || (btn && btn.closest('.ex-h') ? btn.closest('.ex-h').querySelector('h2, h3') : null));
    /* каждый попап открывается с планшета — первый таб */
    setMode('768');
    scrim.hidden = false;
    popup.hidden = false;
    document.body.style.overflow = 'hidden';
    currentWins = wins.slice();
    closeBtn.focus();
  }

  function close(refocus) {
    if (!currentWins.length) return;
    marks.forEach(function (m) {
      if (m.mark.parentNode) {
        m.mark.parentNode.insertBefore(m.win, m.mark);
        m.mark.parentNode.removeChild(m.mark);
      }
    });
    currentWins = [];
    marks = [];
    scrim.hidden = true;
    popup.hidden = true;
    document.body.style.overflow = '';
    if (refocus !== false && trigger) trigger.focus();
    trigger = null;
  }

  /* ── подписи колонок для карточек на телефоне ───────────────
     метка берётся из шапки той же таблицы; первая колонка-заголовок
     и чекбокс — без метки */
  function labelRows(table, rows) {
    var heads = [];
    var headerRow = table.querySelector('.ds-table-header-row');
    if (headerRow) {
      Array.prototype.forEach.call(headerRow.children, function (cell) {
        heads.push((cell.textContent || '').replace(/\s+/g, ' ').trim());
      });
    }
    Array.prototype.forEach.call(rows, function (row) {
      Array.prototype.forEach.call(row.children, function (cell, i) {
        var quiet = cell.classList.contains('ex-c-name') || cell.classList.contains('ex-o-supplier') || cell.classList.contains('ex-c-check');
        cell.setAttribute('data-label', quiet ? '' : (heads[i] || ''));
      });
    });
  }

  windows.forEach(function (win) {
    Array.prototype.forEach.call(win.querySelectorAll('.ex-tbl'), function (table) {
      labelRows(table, table.querySelectorAll('.ds-table-content-row'));
    });
  });
  /* строки, добавляемые из <template>, тоже получают метки */
  Array.prototype.forEach.call(main.querySelectorAll('template'), function (tpl) {
    if (!tpl.content) return;
    var orderTable = orderTableOf();
    var rows = tpl.content.querySelectorAll('.ds-table-content-row');
    if (orderTable && rows.length) labelRows(orderTable, rows);
  });

  /* ── подключение триггеров ───────────────────────────────── */
  var groups = [];
  windows.forEach(function (win) {
    var holder = holderFor(win);
    if (!holder) return;
    var g = null;
    groups.forEach(function (x) { if (x.holder === holder) g = x; });
    if (!g) { g = { holder: holder, wins: [] }; groups.push(g); }
    g.wins.push(win);
  });
  groups.forEach(function (g) {
    var btn = g.holder.querySelector('[data-ex360-open]:not([data-ex-wired])');
    if (!btn) { btn = makeTrigger(); g.holder.appendChild(btn); }
    btn.setAttribute('data-ex-wired', '');
    btn.addEventListener('click', function () { open(btn, g.wins); });
  });

  closeBtn.addEventListener('click', function () { close(true); });
  scrim.addEventListener('click', function () { close(true); });
  document.addEventListener('keydown', function (e) {
    if (!currentWins.length || e.key !== 'Escape') return;
    /* сначала Esc закрывает диалог или панель внутри примера, потом — попап */
    var innerDlg = popup.querySelector('[data-dlg]');
    if (innerDlg && !innerDlg.hidden) return;
    if (popup.querySelector('.app-rp:not([hidden])')) return;
    close(true);
  }, true);
})();
