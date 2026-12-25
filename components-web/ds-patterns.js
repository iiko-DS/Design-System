/* ============================================================================
   iiko DS · Паттерны поведения для прототипов (20.10.2026)
   ----------------------------------------------------------------------------
   Единые механики, которые раньше дублировались в каждой странице (и из-за
   дублей расходились). Страницы подключают этот файл ДО своего inline-скрипта:

     <script src="../../../Design-System/components-web/ds-patterns.js"></script>

   Что здесь:
     - скролл списков компонентом Scroll (инстанс `ds-scroll--v`, см. fixes.css):
       показ полосы по переполнению, длина ползунка — пропорционально видимой
       части, позиция — по scrollTop; колесо над полосой крутит список, ползунок
       перетаскивается (как на стендах Menu (Container) / Select);
     - перетаскивание колонок за шапку таблицы (`DSPatterns.colDrag.register(id, …)`):
       призрак колонки, синяя линия вставки, порядок — в модели страницы;
     - ничего более; при добавлении новых общих механик — только сюда, не в
       страницы.
   ========================================================================== */
(function () {
  'use strict';

  /* ── Скролл списка (вертикальный вариант Scroll) ─────────────────────────
     list  — прокручиваемый элемент (.fpop__scroll / .mass-edit__list …)
     strip — полоса компонента Scroll (.fscroll с .ds-scroll__background/__knob)
     Минимальная длина ползунка — 24 px (длина ползунка Scroll S, fixes.css). */
  function scrollSync(list, strip) {
    if (!list || !strip) return;
    /* интерактив — один раз на полосу, как на стендах Menu/Select: колесо над
       полосой крутит список, ползунок перетаскивается мышью */
    if (!strip.__dsScrollInit) {
      strip.__dsScrollInit = true;
      strip.addEventListener('wheel', function (e) {
        list.scrollTop += e.deltaY;
        scrollSync(list, strip);
        e.preventDefault();
      }, { passive: false });
      var knob = strip.querySelector('.ds-scroll__knob');
      var track = strip.querySelector('.ds-scroll__background');
      if (knob && track) {
        knob.addEventListener('mousedown', function (e) {
          e.preventDefault();
          var startY = e.clientY;
          var startTop = list.scrollTop;
          var range = track.clientHeight - knob.offsetHeight;
          var max = list.scrollHeight - list.clientHeight;
          function move(ev) {
            list.scrollTop = startTop + (ev.clientY - startY) * max / Math.max(1, range);
            scrollSync(list, strip);
          }
          function up() {
            document.removeEventListener('mousemove', move);
            document.removeEventListener('mouseup', up);
          }
          document.addEventListener('mousemove', move);
          document.addEventListener('mouseup', up);
        });
      }
    }
    var can = list.scrollHeight > list.clientHeight + 1;
    strip.hidden = !can;
    if (!can) return;
    var track = strip.querySelector('.ds-scroll__background');
    var knob = strip.querySelector('.ds-scroll__knob');
    if (!track || !knob) return;
    var trackH = track.clientHeight;
    var knobH = Math.max(24, Math.round(trackH * list.clientHeight / list.scrollHeight));
    var maxTop = trackH - knobH;
    var ratio = list.scrollTop / (list.scrollHeight - list.clientHeight);
    knob.style.height = knobH + 'px';
    knob.style.marginTop = Math.round(maxTop * ratio) + 'px';
  }

  /* вешает слушатель прокрутки и сразу синхронизирует; возвращает функцию
     обновления — вызывать её после перестроения списка (поиск/фильтр/раскрытие) */
  function initScroll(list, strip) {
    var sync = function () { scrollSync(list, strip); };
    list.addEventListener('scroll', sync);
    sync();
    return sync;
  }

  /* ── Search: крестик очистки значения ─────────────────────────────────────
     Паттерн (20.10.2026): при непустом значении в правом слоте компонента
     Search (.ds-search__right-icon) показывается ✕; клик очищает значение,
     шлёт input (фильтры страницы пересчитываются) и возвращает фокус в поле.
     Иконка — Icon size (S/XS — 20, M — 24), цвет — как у иконки поиска.
     Подключается само для всех .ds-search с input.ds-search__label; для
     разметки, добавленной позже, — вызвать DSPatterns.initSearchClear(root). */
  function initSearchClear(root) {
    var scope = root || document;
    var boxes = scope.querySelectorAll ? scope.querySelectorAll('.ds-search') : [];
    Array.prototype.forEach.call(boxes, function (box) {
      var input = box.querySelector('input.ds-search__label');
      if (!input || box.__dsClearInit || box.querySelector('.hc-search__clear')) return;   /* у старого шапочного поиска свой крестик — не дублируем */
      box.__dsClearInit = true;
      var slot = box.querySelector('.ds-search__right-icon');
      if (!slot) {
        slot = document.createElement('span');
        slot.className = 'ds-search__right-icon';
        box.appendChild(slot);
      }
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ds-search__clear';
      btn.setAttribute('aria-label', 'Очистить');
      btn.hidden = true;
      btn.innerHTML = '<span class="ds-icon-size ds-icon-size--state ' + (box.classList.contains('ds-search--m') ? 'ds-icon-size--6x' : 'ds-icon-size--5x') + '"><span class="material-icons" aria-hidden="true">close</span></span>';
      slot.insertBefore(btn, slot.firstChild);
      var sync = function () { btn.hidden = !input.value; };
      input.addEventListener('input', sync);
      input.addEventListener('change', sync);
      btn.addEventListener('mousedown', function (e) { e.preventDefault(); });   /* фокус остаётся в поле */
      btn.addEventListener('click', function () {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
        sync();
      });
      sync();
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initSearchClear(document); });
  } else {
    initSearchClear(document);
  }

  /* ── Input: Empty → Focus — подпись уезжает наверх (06.11.2026) ────────────
     Один паттерн на все страницы: раньше каждая страница дублировала переключение
     подписи «по значению» — и на фокусе пустого поля подпись НЕ поднималась,
     хотя у Textarea по фокусу она уезжает вверх (журнал ДС №262) → на одном экране
     два поля формы вели себя по-разному (замечание заказчика: «почему поведение
     отличается… всё одинаковое везде»). Правило: подпись видна, если в поле есть
     текст ИЛИ поле в фокусе, плейсхолдер в этот момент скрыт (он и есть подпись
     состояния Empty); ушли из пустого поля — вернулся плейсхолдер. */
  function initFloatLabel(root) {
    var wraps = (root || document).querySelectorAll('.ds-input');
    Array.prototype.forEach.call(wraps, function (wrap) {
      if (wrap.__dsFloatInit) return;
      var field = wrap.querySelector('input.ds-input__field');
      var label = wrap.querySelector('.ds-input__label');
      if (!field || !label) return;                 /* S/XS и поля-селекты — без подписи */
      wrap.__dsFloatInit = true;
      if (!field.hasAttribute('data-ph')) field.setAttribute('data-ph', field.placeholder || '');
      var sync = function () {
        var up = !!field.value || document.activeElement === field;
        label.hidden = !up;
        wrap.classList.toggle('ds-input--populated', up);
        wrap.classList.toggle('ds-input--empty', !up);
        field.placeholder = up ? '' : (field.getAttribute('data-ph') || '');
      };
      field.addEventListener('focus', sync);
      field.addEventListener('blur', sync);
      field.addEventListener('input', sync);
      wrap.__dsFloatSync = sync;
      sync();
    });
  }
  /* пересчитать подпись после ПРОГРАММНОГО заполнения поля (страница ставит value сама) */
  function syncFloatLabel(wrap) {
    if (wrap && typeof wrap.__dsFloatSync === 'function') wrap.__dsFloatSync();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initFloatLabel(document); });
  } else {
    initFloatLabel(document);
  }

  /* ── Перетаскивание колонок за шапку (Table_DS, сценарий «Перетаскивание колонок») ──
     Один механизм на все таблицы прототипов: колонку берут за ячейку шапки
     (.ds-table-header-cell[data-col] внутри .mp-tbl) и тянут влево/вправо; колонка
     летит за курсором призраком (.th-ghost — шапка + её ячейки), синяя линия
     (.th-drop) показывает, куда она встанет. Короткое нажатие без движения —
     обычный клик (сортировка, как было).
     Страница регистрирует модель колонок таблицы по id контейнера:
       DSPatterns.colDrag.register('tbl', {
         locked: function (key) { return true; },      // нельзя брать и перед ней ставить
         move: function (key, targetKey, before) {}    // перенести колонку в модели и перерисовать
       });
     Игнорируются ручка ширины (.th-resizer), иконка фильтра столбца, шестерёнка «Столбцы»
     и элементы форм. */
  var colDragCfg = {};
  function ensureColDragCss() {
    if (document.getElementById('dsColDragStyle')) return;
    var st = document.createElement('style');
    st.id = 'dsColDragStyle';
    st.textContent =
      'body.ds-coldrag, body.ds-coldrag * { cursor: grabbing !important; user-select: none !important; -webkit-user-select: none !important; }' +
      '.ds-table-header-cell.th-dragging { opacity: .4; }' +
      '.th-ghost { position: fixed; z-index: 400; pointer-events: none; opacity: .92; display: flex; flex-direction: column; overflow: hidden;' +
      ' background: var(--ds-color-table-row-content-default-background, #ffffff); border: 1px solid var(--ds-color-stroke-default, #e0e0e0);' +
      ' border-radius: 8px; box-shadow: 0 10px 28px rgba(0, 0, 0, .18); }' +
      '.th-ghost .ds-table-header-cell { flex: 0 0 auto; background: var(--ds-color-table-cell-header-default-background, #f0f5ff); }' +
      '.th-ghost .ds-table-content-cell { flex: 0 0 auto; }' +
      '.th-drop { position: fixed; display: none; width: 2px; background: var(--ds-color-icon-accent, #448aff); pointer-events: none; z-index: 450; border-radius: 1px; }' +
      /* ручка перетаскивания колонки (Table_DS, «Перетаскивание колонок»): иконка из шести точек по центру
         шапки столбца, видна при наведении на столбец; в шапке шапки-таблицы (sticky) половина выше
         шапки обрезается контейнером, поэтому ручка внутри верхней кромки ячейки */
      '.th-drag { position: absolute; left: 50%; top: 0; transform: translateX(-50%); width: 20px; height: 16px; display: none; align-items: center; justify-content: center; padding: 0; border: 0; background: transparent; color: var(--ds-color-icon-primary, #616161); cursor: grab; z-index: 8; border-radius: 4px; }' +
      '.th-drag:active { cursor: grabbing; }' +
      '.th-drag:hover { color: var(--ds-color-text-primary, #333333); }' +
      '.th-drag .ds-icon-size { transform: rotate(90deg); }' +
      '.ds-table-header-cell[data-col]:hover > .th-drag { display: inline-flex; }';
    (document.head || document.documentElement).appendChild(st);
  }
  function colDragRegister(id, cfg) { if (id && cfg) { colDragCfg[id] = cfg; ensureColDragCss(); } }
  function startColDrag(ev, cell, root, cfg, key) {
    ensureColDragCss();
    var row = cell.parentNode;
    var w = Math.round(cell.getBoundingClientRect().width);
    var ghost = document.createElement('div');
    ghost.className = 'th-ghost';
    ghost.style.width = w + 'px';
    var gh = cell.cloneNode(true);
    Array.prototype.forEach.call(gh.querySelectorAll('.th-resizer, .th-drag, .th-ico'), function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    gh.style.flex = '0 0 auto';
    gh.style.width = w + 'px';
    gh.style.minWidth = '0';
    ghost.appendChild(gh);
    Array.prototype.forEach.call(root.querySelectorAll('[data-col="' + key + '"]'), function (td) {
      if (td === cell || (cell.parentNode && cell.parentNode.contains(td))) return;
      var c = td.cloneNode(true);
      c.style.flex = '0 0 auto';
      c.style.width = w + 'px';
      c.style.minWidth = '0';
      ghost.appendChild(c);
    });
    ghost.style.left = (ev.clientX + 12) + 'px';
    ghost.style.top = (ev.clientY + 12) + 'px';
    document.body.appendChild(ghost);
    cell.classList.add('th-dragging');
    document.body.classList.add('ds-coldrag');

    var line = document.createElement('div');
    line.className = 'th-drop';
    document.body.appendChild(line);
    var targetKey = null, before = false;

    function move(e2) {
      ghost.style.left = (e2.clientX + 12) + 'px';
      ghost.style.top = (e2.clientY + 12) + 'px';
      /* цель переноса — по горизонтали (X): какую колонку шапки пересекает курсор, и до/после неё.
         Раньше цель брали строго по элементу под курсором — если мышь уходила чуть вниз (на строки)
         или за шапку, цель терялась и перенос не срабатывал; теперь тянуть можно куда угодно. */
      var head = root.querySelector('.ds-table-header-row') || row;
      var list = head ? head.querySelectorAll('.ds-table-header-cell[data-col]') : [];
      var tgt = null;
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        var tkey0 = c.getAttribute('data-col');
        if (!tkey0 || tkey0 === key || (cfg.locked && cfg.locked(tkey0))) continue;
        var rr = c.getBoundingClientRect();
        if (e2.clientX <= rr.left) { tgt = c; break; }
        if (e2.clientX < rr.right) { tgt = c; break; }
        tgt = c;   /* правее — кандидат на «после последней» */
      }
      if (!tgt) { line.style.display = 'none'; targetKey = null; return; }
      var tkey = tgt.getAttribute('data-col');
      if (!tkey || tkey === key || (cfg.locked && cfg.locked(tkey))) { line.style.display = 'none'; targetKey = null; return; }
      targetKey = tkey;
      var r = tgt.getBoundingClientRect();
      before = e2.clientX < r.left + r.width / 2;
      var tableRect = root.getBoundingClientRect();
      var topY = head ? head.getBoundingClientRect().top : tableRect.top;
      var bottomY = Math.min(tableRect.bottom, window.innerHeight);
      line.style.display = 'block';
      line.style.left = Math.round((before ? r.left : r.right) - 1) + 'px';
      line.style.top = Math.round(topY) + 'px';
      line.style.height = Math.max(0, Math.round(bottomY - topY)) + 'px';
    }
    function noNativeDrag(e2) { e2.preventDefault(); }
    function cleanup() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', cancelDrag);
      document.removeEventListener('dragstart', noNativeDrag, true);
      document.removeEventListener('keydown', keydown, true);
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      if (line.parentNode) line.parentNode.removeChild(line);
      cell.classList.remove('th-dragging');
      document.body.classList.remove('ds-coldrag');
    }
    function cancelDrag() { cleanup(); }
    function keydown(e2) { if (e2.key === 'Escape') { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); cleanup(); } }
    function up() {
      var tk = targetKey, bf = before;
      cleanup();
      if (!tk) return;
      colDragJustDragged = true;
      setTimeout(function () { colDragJustDragged = false; }, 60);
      if (cfg.move) cfg.move(key, tk, bf);
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', cancelDrag);
    document.addEventListener('dragstart', noNativeDrag, true);
    document.addEventListener('keydown', keydown, true);
  }
  /* после перетаскивания клик по шапке не должен запускать сортировку */
  var colDragJustDragged = false;
  document.addEventListener('click', function (e) {
    if (colDragJustDragged) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  document.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || !e.target || !e.target.closest) return;
    var handleBtn = e.target.closest('.th-drag');
    if (!handleBtn && e.target.closest('.th-resizer, [data-colfilter], .mp-colsettings, button, a, input, select, textarea, .dsr-bar, .dsr-summary-page')) return;
    var cell = e.target.closest('.ds-table-header-cell[data-col]');
    if (!cell) return;
    var root = cell.closest('.mp-tbl');
    if (!root || !root.id) return;
    var cfg = colDragCfg[root.id];
    if (!cfg) return;
    var key = cell.getAttribute('data-col');
    if (!key || (cfg.locked && cfg.locked(key))) return;
    /* захват указателя: события мыши/перетаскивания приходят, даже если курсор вышел за окно */
    try { if (e.pointerId !== undefined && cell.setPointerCapture) cell.setPointerCapture(e.pointerId); } catch (err) {}
    var startX = e.clientX, startY = e.clientY, started = false;
    function onMove(ev2) {
      if (started) return;
      if (Math.abs(ev2.clientX - startX) < 6 && Math.abs(ev2.clientY - startY) < 6) return;
      started = true;
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
      startColDrag(ev2, cell, root, cfg, key);
    }
    function onUp() {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
    }
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
  }, true);

  /* ручка перетаскивания колонки появляется при наведении на столбец (Table_DS «Перетаскивание колонок»):
     вставляем её в ячейку шапки по наведению — шапки перерисовываются, поэтому ручка ставится заново */
  document.addEventListener('mouseover', function (e) {
    if (!e.target || !e.target.closest) return;
    var cell = e.target.closest('.ds-table-header-cell[data-col]');
    if (!cell) return;
    var root = cell.closest('.mp-tbl');
    if (!root || !root.id) return;
    var cfg = colDragCfg[root.id];
    if (!cfg) return;
    var key = cell.getAttribute('data-col');
    if (!key || (cfg.locked && cfg.locked(key))) return;
    if (cell.querySelector('.th-drag')) return;
    var d = document.createElement('button');
    d.type = 'button';
    d.className = 'th-drag';
    d.setAttribute('data-dragcol', key);
    d.setAttribute('title', 'Перетащить колонку');
    d.setAttribute('aria-label', 'Перетащить колонку');
    d.innerHTML = '<span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">drag_indicator</span></span>';
    cell.appendChild(d);
  });

  window.DSPatterns = {
    scrollSync: scrollSync,
    initScroll: initScroll,
    initSearchClear: initSearchClear,
    initFloatLabel: initFloatLabel,
    syncFloatLabel: syncFloatLabel,
    colDrag: { register: colDragRegister }
  };
})();
