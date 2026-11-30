/* ============================================================
   Адаптивная версия примеров — попап «Планшет 768 / Телефон 360» (общий)
   ------------------------------------------------------------
   Что делает:
     · в строке заголовка каждого примера (раздел «Примеры в интерфейсе»)
       ставит кнопку-иконку с подсказкой «Адаптивная версия для планшета
       768 и телефона 360» (если у страницы уже есть своя такая кнопка —
       использует её);
     · клик открывает попап с тем же живым примером: узлы .example-window
       переезжают внутрь и при закрытии возвращаются на место — состояние
       и обработчики сохраняются;
     · в попапе вкладки ДС «Планшет 768» (первая, открывается всегда) и
       «Телефон 360»; на телефоне раскладка мобильная (класс is-phone на
       попапе, правила — в examples.css), на планшете — десктопная в окне 768;
     · закрытие: крестик, затемнение, Esc (сначала закрывает диалог/панель
       внутри примера); фокус возвращается на иконку.

   Мобильный слой ДС (data-mode="mobile") пока НЕ подключается — показ
   на десктопных компонентах, меняется только раскладка.
   Подключение: <script src="../../examples-360.js" defer></script>
   (стили — в общем examples.css).
   ============================================================ */
(function () {
  'use strict';

  /* уже есть попап (например, старая разметка страницы) — не дублируем */
  if (document.querySelector('[data-ex360-popup]')) return;

  var TIP = 'Адаптивная версия для планшета 768 и телефона 360';
  var ARIA = 'Показать пример на телефоне 360 и планшете 768';

  /* окна примеров — только после заголовка «Примеры в интерфейсе»:
     страницы кладут примеры в свои блоки, поэтому берём все окна #main,
     которые идут после этого заголовка (примеры из «Поведения» не трогаем) */
  var main = document.getElementById('main') || document.body;
  var anchor = document.getElementById('examples');
  var all = Array.prototype.slice.call(main.querySelectorAll('.example-window'));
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
        '<button type="button" class="ds-tab" role="tab" aria-selected="false" data-ex360-size="360">Телефон 360</button>' +
      '</div>' +
    '</div>' +
    '<div class="ex360__stage" data-ex360-stage></div>';

  document.body.appendChild(scrim);
  document.body.appendChild(popup);

  var stage = popup.querySelector('[data-ex360-stage]');
  var titleEl = popup.querySelector('[data-ex360-title]');
  var closeBtn = popup.querySelector('[data-ex360-close]');
  var sizeTabs = popup.querySelectorAll('[data-ex360-size]');
  var currentWin = null;
  var holder = null;
  var trigger = null;

  function setMode(size) {
    popup.classList.toggle('is-phone', size === '360');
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

  function open(btn, win) {
    if (!win) return;
    /* заголовок ищем до переноса окна в попап */
    var head = headingFor(win);
    trigger = btn;
    holder = document.createComment('ex360');
    win.parentNode.insertBefore(holder, win);
    stage.appendChild(win);
    titleEl.textContent = titleOf(head || (btn && btn.closest('.ex-h') ? btn.closest('.ex-h').querySelector('h2, h3') : null));
    /* каждый попап открывается с планшета — первый таб */
    setMode('768');
    scrim.hidden = false;
    popup.hidden = false;
    document.body.style.overflow = 'hidden';
    currentWin = win;
    closeBtn.focus();
  }

  function close(refocus) {
    if (!currentWin) return;
    if (holder && holder.parentNode) {
      holder.parentNode.insertBefore(currentWin, holder);
      holder.parentNode.removeChild(holder);
    }
    currentWin = null;
    holder = null;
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
  windows.forEach(function (win) {
    var holder = holderFor(win);
    if (!holder) return;
    /* у одного заголовка может быть несколько окон — каждому своя кнопка */
    var btn = holder.querySelector('[data-ex360-open]:not([data-ex-wired])');
    if (!btn) {
      btn = makeTrigger();
      holder.appendChild(btn);
    }
    btn.setAttribute('data-ex-wired', '');
    btn.addEventListener('click', function () { open(btn, win); });
  });

  closeBtn.addEventListener('click', function () { close(true); });
  scrim.addEventListener('click', function () { close(true); });
  document.addEventListener('keydown', function (e) {
    if (!currentWin || e.key !== 'Escape') return;
    /* сначала Esc закрывает диалог или панель внутри примера, потом — попап */
    var innerDlg = popup.querySelector('[data-dlg]');
    if (innerDlg && !innerDlg.hidden) return;
    if (popup.querySelector('.app-rp:not([hidden])')) return;
    close(true);
  }, true);
})();
