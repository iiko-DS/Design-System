/* ds-review.js — верхняя панель ревью («надстройка») для страниц-стендов прототипов.
   Служебный слой показа: для владельцев и участников. На юзерских прототипах не подключается.

   ПОДКЛЮЧЕНИЕ (одна строка, после connect.js):
     <script src="../Design-System/ds-review.js" defer></script>
   ДЕМО-СТЕНДЫ КОМПОНЕНТОВ — режим «только подсказки» (панель ревью и серая подложка
   не создаются; кнопка «Подсказки ДС · N» встаёт в [data-hints-host], метки и всплывашки —
   те же, что в панели):
     <script src="../../../ds-review.js" data-hints-only data-registry="layouts.js" defer></script>
   Скрипт сам подтягивает ds-review.css (лежит рядом) и — если он есть — реестр
   `layouts.js` РЯДОМ СО СТРАНИЦЕЙ (другой путь можно задать атрибутом data-registry).

   РЕЕСТР (layouts.js рядом со страницами проекта; без реестра панель покажет только заголовок):
     window.dsLayouts = {
       проект:   'Склад · Документы',            // хлебные крошки; в шапке показываем только последний пункт — «Документы»
       задача: {                                 // НЕОБЯЗАТЕЛЬНО: только если прототип сделан под одну конкретную задачу Jira;
         ключ: 'PB-8431',                        //   демо-стенды, хабы, страницы без задачи и прототипы под несколько
         название: 'Приходная накладная: массовое проведение',  // задач — без блока «задача»; название — summary из Jira дословно
         url: 'https://jira.iiko.ru/browse/PB-8431'             // необязательно; по умолчанию по ключу
       },
       адаптив:  true,                           // показывать секцию «Размеры»; нет — секцию не выводим
       шаги: [                                   // селект «Экраны» (ДС Select) + стрелки ‹ › и счётчик — при одном и более экране; при одном в списке — строка-подсказка
         { file: 'page.html', title: 'Название шага', hint: 'Строка-пояснение' },
         { file: 'page2.html', state: 'edit', title: '…' }   // state — переключение состояния на той же странице
       ],
       пути: [ { label: 'Схемы', url: '…' } ],   // кнопки-ссылки (по умолчанию скрыты, тумбл в ⚙); без url — кнопка никуда не ведёт
       подсказки: [                              // «Подсказки ДС»: номерные маркеры (по умолчанию ВЫКЛ)
         { num: 119, target: '.hint', text: 'Суть пробела ДС…' }   // num — номер пункта журнала DS/fixes.md
       ]
     };

   ПАРАМЕТРЫ СТРАНИЦЫ: ?w=<px>|full — ширина кадра (full — растягивается под экран, макс 1920);
   ?hints=1 — подсказки включены; ?ui=0 — панель полностью скрыта (чистая ссылка юзеру);
   ?ui=1 — показать принудительно.
   Настройки (скрыта ли панель, какие секции видны, ширина) запоминаются в localStorage.
   Клавиатура: ← → — по экранам. Состояния экрана: событие `dsreview:state` (detail.id) или
   необязательная функция window.DSReviewState(id). */
(function () {
  'use strict';
  if (window.__dsrLoaded) return;
  window.__dsrLoaded = true;

  var cs = document.currentScript;
  var BASE = (cs && cs.src) ? cs.src.replace(/ds-review\.js.*$/, '') : '';

  /* ── Параметры и настройки ─────────────────────────────────────────────── */
  function parseQuery() {
    var out = {}, s = location.search.replace(/^\?/, '');
    if (!s) return out;
    s.split('&').forEach(function (p) {
      var i = p.indexOf('=');
      var k = i === -1 ? p : p.slice(0, i);
      var v = i === -1 ? '' : p.slice(i + 1);
      try { out[decodeURIComponent(k)] = decodeURIComponent(v); } catch (e) {}
    });
    return out;
  }
  var Q = parseQuery();

  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function load(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }

  /* Full — кадр тянется по ширине окна, но не шире 1920 px (Full HD); выше — центрируется */
  var FULL = 'full', FULL_MAX = 1920;
  /* версия настроек в localStorage: до появления Full сохранённая ширина (1440) больше не главная —
     один раз сбрасываем её, чтобы старые прототипы подхватили новый дефолт Full */
  var DSR_VER = 2;
  /* версия настройки «Что изменилось»: 22.12.2026 она выключена по умолчанию — старое сохранённое marks
     (тогда оно было включено по умолчанию) сбрасываем один раз */
  var MARKS_VER = 2;
  function normW(v) {
    var s = String(v == null ? '' : v);
    if (/^\d{2,4}$/.test(s)) return s;
    if (s.toLowerCase() === FULL) return FULL;
    return null;
  }
  function isFullW(w) {
    var v = w === undefined ? S.w : w;
    return String(v == null ? '' : v).toLowerCase() === FULL;
  }
  function sizeLabel(v) { return isFullW(v) ? 'Full' : String(v == null ? '' : v); }
  function fullWidth() {
    return Math.max(0, Math.min(FULL_MAX, document.documentElement.clientWidth));
  }
  var saved = load('dsr', {}) || {};
  if (saved.v !== DSR_VER) saved.w = null;
  if (saved.mv !== MARKS_VER) saved.marks = false;
  var lastStoredW = normW(saved.w);   /* последний сохранённый «Размер» — для синхронизации открытых вкладок */
  var S = {
    sections: saved.sections || {},
    hidden: Q.ui === '0' ? true : (Q.ui === '1' ? false : !!saved.hidden),
    w: normW(saved.w) || normW(Q.w),   /* выбор пользователя главнее устаревшего ?w= в адресе */
    marks: saved.marks === true,
    hintsOn: Q.hints === '1',
    registry: window.dsLayouts || null,
    bar: null, restore: null, layer: null, bubble: null, moreBtn: null, moreMenu: null, marksBtn: null,
    badges: [], stepsEls: null, selEls: null, sizeSel: null, titleEl: null, presetH: null, hintsEls: null, pathsEls: null
  };
  /* «Подсказки ДС» и «Пути» — всегда выключены по умолчанию: сохранённое в браузере состояние
     игнорируем, включение в ⚙ действует только на текущую сессию */
  S.sections.hints = false;
  S.sections.paths = false;
  function persist() {
    var s = {};                                   /* «Подсказки ДС» и «Пути» не запоминаем */
    if (S.sections) for (var k in S.sections) { if (k !== 'hints' && k !== 'paths') s[k] = S.sections[k]; }
    store('dsr', { v: DSR_VER, mv: MARKS_VER, sections: s, hidden: S.hidden, w: S.w, marks: S.marks === true });
  }

  /* ── Утилиты ───────────────────────────────────────────────────────────── */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function basename(p) { return String(p).split('/').pop().split('\\').pop(); }
  /* Заголовок шапки: из «КДС · Стоп-лист · v3» — последний пункт; если это версия — «Стоп-лист · v3» */
  function shortProject(v) {
    var s = String(v == null ? '' : v).trim();
    var parts = s.split('·').map(function (p) { return p.trim(); }).filter(Boolean);
    if (parts.length < 2) return s || String(v == null ? '' : v);
    var last = parts[parts.length - 1];
    if (/^(v\d+|версия)/i.test(last)) return parts.slice(-2).join(' · ');
    return last;
  }
  /* Задача Jira из реестра: строка-ключ или объект { ключ, название, url } */
  function taskInfo(reg) {
    var t = reg['задача'] || reg.task;
    if (!t) return null;
    if (typeof t === 'string') {
      var mk = t.match(/([A-Z][A-Z0-9]*-\d+)/);
      return mk ? { key: mk[1], title: '', url: 'https://jira.iiko.ru/browse/' + mk[1] } : null;
    }
    var key = t['ключ'] || t.key || '';
    var title = t['название'] || t.title || '';
    if (!key && !title) return null;
    return { key: String(key), title: String(title), url: t.url || (key ? 'https://jira.iiko.ru/browse/' + key : '') };
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function addParam(url, k, v) {
    var i = url.indexOf('#');
    var path = i === -1 ? url : url.slice(0, i);
    var hash = i === -1 ? '' : url.slice(i);
    if (new RegExp('[?&]' + k + '=').test(path)) return url;
    return path + (path.indexOf('?') === -1 ? '?' : '&') + k + '=' + v + hash;
  }
  function closePop(keep) {
    if (S.bubble && S.bubble !== keep) { S.bubble.remove(); S.bubble = null; }
  }

  /* ── Шаги ──────────────────────────────────────────────────────────────── */
  function currentStep(steps) {
    var base = basename(location.pathname), st = Q.state || '', i, f, fMatch;
    for (i = 0; i < steps.length; i++) {
      f = steps[i].file;
      fMatch = !f || basename(f) === base;
      if (fMatch && (steps[i].state || '') === st) return i;
    }
    for (i = 0; i < steps.length; i++) {
      f = steps[i].file;
      if (f && basename(f) === base) return i;
    }
    return -1;
  }
  function setState(id) {
    try {
      var url = new URL(location.href);
      url.searchParams.set('state', id);
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {}
    Q.state = String(id);                  /* стрелки и селект читают позицию из Q — держим актуальной */
    if (S.note) updateNote(currentStep((S.stepsEls && S.stepsEls.steps) || []));
    try { document.dispatchEvent(new CustomEvent('dsreview:state', { detail: { id: id } })); } catch (e2) {}
    if (typeof window.DSReviewState === 'function') { try { window.DSReviewState(id); } catch (e3) {} }
    applyScreenShell(id);   /* оболочка экрана: итоговый экран «Что сделано» и метки изменений */
  }
  function goStep(i) {
    var steps = S.stepsEls.steps, st = steps[i];
    if (!st) return;
    var same = !st.file || basename(st.file) === basename(location.pathname);
    if (same) {
      if (st.state) setState(st.state);
      setCurrent(i);
      return;
    }
    var url = st.file;
    if (st.state) url = addParam(url, 'state', st.state);
    if (S.w) url = addParam(url, 'w', S.w);
    location.href = url;
  }
  /* внешним модулям (комментарии в прототипе): перейти на экран прототипа через панель «Экраны»,
     чтобы счётчик и селект не расходились с содержимым; true — если экран найден в реестре */
  window.DSReview = {
    setState: function (id) {
      var steps = (S.stepsEls && S.stepsEls.steps) || [];
      var want = String(id == null ? '' : id);
      for (var i = 0; i < steps.length; i++) {
        if (steps[i].file && basename(steps[i].file) !== basename(location.pathname)) continue;
        if (String(steps[i].state || '') === want) { goStep(i); return true; }
      }
      setState(want);
      return false;
    },
    refreshMarks: function () { uxSchedule(); }
  };
  /* ── Селекты панели (ДС Select): шаги + размер ─────────────────────────── */
  function selObjs() { return [S.selEls, S.sizeSel].filter(Boolean); }
  function openSel(o, open) {
    if (!o) return;
    if (o === S.sizeSel) fitSizesField();   /* перед открытием ширину поля пересчитываем (к этому моменту замер точно корректен) */
    if (open) {
      selObjs().forEach(function (x) {                 /* открыт всегда один список */
        if (x !== o) { x.list.hidden = true; x.field.setAttribute('aria-expanded', 'false'); }
      });
    }
    o.list.hidden = !open;
    o.field.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function closeSels(keep) {
    selObjs().forEach(function (x) {
      if (x !== keep) { x.list.hidden = true; x.field.setAttribute('aria-expanded', 'false'); }
    });
  }
  /* «Размер»: ширина поля — по самому длинному значению (замер по живому полю; все подстановки —
     в одном кадре, до отрисовки); при смене значения форма не меняется */
  function fitSizesField() {
    if (!S.sizeSel || !S.sizeSel.values) return;
    var ft = S.sizeSel.fieldText, keep = ft.textContent, mx = 0;
    S.sizeSel.values.forEach(function (v) {
      ft.textContent = sizeLabel(v);
      mx = Math.max(mx, ft.getBoundingClientRect().width);
    });
    ft.textContent = keep;
    ft.style.minWidth = mx + 'px';
  }
  function markSel(o, idx) {
    if (!o) return;
    o.items.forEach(function (it, k) {
      var on = k === idx;
      it.classList.toggle('ds-select-item--selected', on);
      it.setAttribute('aria-selected', on ? 'true' : 'false');
      var chk = it.querySelector('.ds-select-item__element-right');
      if (chk) chk.style.visibility = on ? '' : 'hidden';
    });
  }
  /* Собрать селект ДС: поле + выпадающий список; cfg = {cls, aria, items:[{label,hint}], onPick(i)} */
  function mkSelect(cfg) {
    var sel = el('span', 'dsr-sel' + (cfg.cls ? ' ' + cfg.cls : ''));
    var field = el('div', 'ds-select-form ds-select-form--xs');
    field.setAttribute('role', 'button');
    field.setAttribute('tabindex', '0');
    field.setAttribute('aria-haspopup', 'listbox');
    field.setAttribute('aria-expanded', 'false');
    field.setAttribute('aria-label', cfg.aria || '');
    field.innerHTML = '<div class="ds-input ds-input--xs"><div class="ds-input__frame"><div class="ds-input__content">' +
      '<span class="ds-input__field"></span></div><span class="ds-input__icon">' +
      '<span class="material-icons" aria-hidden="true">arrow_drop_down</span></span></div></div>';
    var list = el('div', 'ds-select-container ds-select-container--container dsr-sel__list');
    list.setAttribute('role', 'listbox');
    list.hidden = true;
    var items = [];
    (cfg.items || []).forEach(function (it, i) {
      var node = el('div', 'ds-select-item ds-select-item--false');
      node.setAttribute('role', 'option');
      var cont = el('div', 'ds-select-item__content');
      cont.appendChild(el('span', 'ds-select-item__label', it.label));
      if (it.hint) cont.appendChild(el('span', 'ds-select-item__label-down', it.hint));
      node.appendChild(cont);
      var chk = el('span', 'ds-select-item__element-right');
      chk.appendChild(el('span', 'material-icons', 'check'));
      chk.style.visibility = 'hidden';   /* слот галочки зарезервирован у всех пунктов — колонка не скачет */
      node.appendChild(chk);
      node.addEventListener('click', function (e) { e.stopPropagation(); closeSels(); cfg.onPick(i); });
      items.push(node);
      list.appendChild(node);
    });
    if (cfg.note) list.appendChild(el('div', 'dsr-sel__note', cfg.note));   /* строка-подсказка под пунктами (не пункт выбора) */
    var o = { sel: sel, field: field, fieldText: field.querySelector('.ds-input__field'), list: list, items: items };
    field.addEventListener('click', function (e) { e.stopPropagation(); openSel(o, o.list.hidden); });
    field.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSel(o, o.list.hidden); }
    });
    sel.appendChild(field);
    sel.appendChild(list);
    return o;
  }
  function setCurrent(i) {
    var e = S.stepsEls, s = S.selEls;
    if (e) {
      e.prev.disabled = i <= 0;
      e.next.disabled = i < 0 || i >= e.steps.length - 1;
      if (S.countEl) {
        S.countEl.textContent = (i >= 0 ? i + 1 : '—') + '/' + e.steps.length;
        /* листать некуда (один экран) — и цифры в дизейбле, как стрелки */
        S.countEl.classList.toggle('dsr-count--disabled', e.prev.disabled && e.next.disabled);
      }
    }
    if (s && e) {
      var st = i >= 0 ? e.steps[i] : null;
      s.fieldText.textContent = st ? (st.title || ('Экран ' + (i + 1))) : '';
      markSel(s, i);
      closeSels();
    }
    if (S.note) updateNote(i);
  }

  /* ── Описание экрана — общая часть шапки ревью ───────────────────────────
     У шага реестра (window.dsLayouts.шаги) может быть note: {problem, solution}.
     Тогда после названия в шапке встаёт кнопка «Описание» с шевроном, а между шапкой и
     макетом — блок «Проблема / Решение» (по умолчанию свёрнут). Разметка и поведение
     одни для всех страниц: прототип только задаёт данные в реестре. */
  function noteDataFor(i) {
    var steps = (S.stepsEls && S.stepsEls.steps) || [];
    var st = i >= 0 ? steps[i] : null;
    return st && st.note && (st.note.problem || st.note.solution) ? st.note : null;
  }
  function syncNoteToggle() {
    var n = S.note;
    if (!n) return;
    if (n.el) n.el.hidden = n.collapsed || !n.data;
    n.btn.setAttribute('aria-expanded', n.collapsed ? 'false' : 'true');
    var label = n.collapsed ? 'Показать описание экрана' : 'Скрыть описание экрана';
    n.btn.title = label;
    n.btn.setAttribute('aria-label', label);
    var ic = n.btn.querySelector('.material-icons');
    if (ic) ic.textContent = n.collapsed ? 'keyboard_arrow_down' : 'keyboard_arrow_up';
  }
  function syncNoteWidth() {
    var n = S.note, panel = panelEl();
    if (!n || !n.el || !panel) return;
    var w = Math.round(panel.getBoundingClientRect().width);
    if (w > 0) n.el.style.width = w + 'px';
  }
  function buildNote(steps) {
    var has = (steps || []).some(function (st) { return st && st.note && (st.note.problem || st.note.solution); });
    if (!has || !S.bar || S.note) return;
    var btn = el('button', 'ds-btn ds-btn--xs ds-btn--neutral ds-btn--outlined dsr-note-toggle');
    btn.type = 'button';
    btn.id = 'dsrNoteToggle';
    btn.setAttribute('aria-controls', 'dsrNote');
    var icWrap = el('span', 'ds-btn__icon');
    var size = el('span', 'ds-icon-size ds-icon-size--4x');
    var ic = el('span', 'material-icons', 'keyboard_arrow_up');
    ic.setAttribute('aria-hidden', 'true');
    size.appendChild(ic);
    icWrap.appendChild(size);
    btn.appendChild(icWrap);
    btn.appendChild(el('span', 'ds-btn__label', 'Описание'));
    var note = el('section', 'dsr-note');
    note.id = 'dsrNote';
    note.setAttribute('aria-label', 'Проблема и решение');
    note.hidden = true;
    S.note = { btn: btn, el: note, collapsed: true, data: null };
    btn.addEventListener('click', function () { S.note.collapsed = !S.note.collapsed; syncNoteToggle(); });
    var title = S.bar.querySelector('.dsr-bar__title');
    if (title) S.bar.insertBefore(btn, title.nextSibling); else S.bar.insertBefore(btn, S.bar.firstChild);
    if (window.ResizeObserver) {
      var panel = panelEl();
      if (panel) { var ro = new ResizeObserver(function () { syncNoteWidth(); }); ro.observe(panel); }
    }
    syncNoteToggle();
  }
  function updateNote(i) {
    var n = S.note;
    if (!n) return;
    var data = noteDataFor(i);
    n.data = data;
    n.btn.hidden = !data;
    if (data) {
      if (!n.el) n.el = document.getElementById('dsrNote');
      var key = (n.el && n.el.getAttribute('data-note')) || '';
      var sig = JSON.stringify(data);
      if (!n.el || key !== sig) {
        if (!n.el) { n.el = el('section', 'dsr-note'); n.el.id = 'dsrNote'; n.el.setAttribute('aria-label', 'Проблема и решение'); }
        n.el.innerHTML = '';
        n.el.setAttribute('data-note', sig);
        var body = el('div', 'dsr-note__body');
        [
          { cls: 'problem', label: 'Проблема', text: data.problem || '' },
          { cls: 'solution', label: 'Решение', text: data.solution || '' }
        ].forEach(function (r) {
          if (!r.text) return;
          var row = el('div', 'dsr-note__row');
          var txt = el('p', 'dsr-note__text ds-text-body-s-14-normal-regular');
          txt.appendChild(el('span', 'dsr-note__label dsr-note__label--' + r.cls + ' ds-text-body-s-14-normal-medium', r.label));
          txt.appendChild(document.createTextNode(r.text));
          row.appendChild(txt);
          body.appendChild(row);
        });
        n.el.appendChild(body);
      }
      /* блок — между шапкой и макетом: перед подложкой Chrome, если она есть и видна, иначе перед кадром */
      var panel = panelEl();
      if (panel && panel.parentNode) {
        var anchor = panel, prev = panel.previousElementSibling;
        if (prev && prev.classList && prev.classList.contains('dsr-chrome') && !prev.hidden) anchor = prev;
        if (anchor.previousElementSibling !== n.el) panel.parentNode.insertBefore(n.el, anchor);
        syncNoteWidth();
      }
    }
    syncNoteToggle();
  }

  /* ── Ширина кадра ──────────────────────────────────────────────────────── */
  /* Ширина с inline !important: в прототипах на окнах уже 1440 медиазапрос
     жёстко ставит кадру calc(100vw - 48px) !important — выбранный «Размер» должен его перебивать */
  function setWidthStyle(node, px, force) {
    if (!node) return;
    if (!px) { node.style.removeProperty('width'); return; }
    node.style.setProperty('width', px, force ? 'important' : '');
  }
  function syncUrlW(w) {
    if (Q.ui === '0') return;   /* чистая ссылка для юзера — адрес не меняем */
    try {
      var url = new URL(location.href);
      if (w) url.searchParams.set('w', w); else url.searchParams.delete('w');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {}
  }
  function applyW(w, save) {
    var panel = document.getElementById('panel') || document.querySelector('.panel');
    if (w === 'auto') w = null;
    if (w != null) w = String(w);
    if (isFullW(w)) w = FULL;
    S.w = w;
    if (save !== false) { persist(); lastStoredW = normW(S.w); }
    syncUrlW(S.w);
    if (panel) {
      /* косяк ДС: у .panel нет position — абсолютный рейл меню якорится к странице
         и «уезжает» от суженного кадра; обвязка ревью выравнивает якорь по кадру */
      if (getComputedStyle(panel).position === 'static') panel.style.position = 'relative';
      if (isFullW(w)) setWidthStyle(panel, fullWidth() + 'px', false);
      else if (w) setWidthStyle(panel, w + 'px', true);
      else setWidthStyle(panel, '', false);
      document.documentElement.classList.toggle('dsr-fixed-w', !!(w && !isFullW(w)));
      if (Q.ui === '0' && isFullW(w)) { panel.style.marginLeft = 'auto'; panel.style.marginRight = 'auto'; }
      applyFrame();                                   /* хром/статус-полосы + высота «экрана» */
      layoutPage();                                   /* отступы вокруг кадра + центрирование */
      syncNoteWidth();
    }
    if (S.sizeSel) {
      S.sizeSel.fieldText.textContent = S.w ? sizeLabel(S.w) : '—';
      markSel(S.sizeSel, S.sizeSel.values.indexOf(String(S.w || '')));
    }
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}   /* организмы пересчитывают ширину панели */
    requestAnimationFrame(placeRestore);                              /* кнопка возврата — к правому краю кадра */
  }
  /* «Размер» общий для всех открытых вкладок: выбор в одной вкладке применяется в остальных */
  function syncStoredW() {
    if (!S.adaptive) return;
    var sv = load('dsr', {}) || {};
    var w = sv.v === DSR_VER ? normW(sv.w) : null;
    if (w === lastStoredW) return;
    lastStoredW = w;
    if (!w || String(w) === String(S.w || '')) return;
    applyW(w, false);
  }
  window.addEventListener('storage', function (e) {
    if (!e || e.key == null || e.key === 'dsr') syncStoredW();
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) syncStoredW(); });
  window.addEventListener('focus', syncStoredW);
  window.addEventListener('pageshow', syncStoredW);

  /* ── Подсказки ДС ──────────────────────────────────────────────────────── */
  function layoutHints() {
    if (!S.layer || !S.hintsOn) return;
    S.badges.forEach(function (p) {
      var r = p.el.getBoundingClientRect();
      var off = (r.width === 0 && r.height === 0);     /* элемент скрыт — маркер тоже */
      p.badge.hidden = off;
      if (!off) {
        p.badge.style.left = Math.round(r.right - 10) + 'px';
        p.badge.style.top = Math.round(r.top - 10) + 'px';
      }
    });
  }
  function showBubble(h, badge) {
    closePop();
    var bub = el('div', 'dsr-bubble');
    bub.innerHTML = '<span class="ds-hint-container ds-hint-container--default">' +
                      '<span class="ds-hint-content ds-hint-content--single-content">' +
                        '<span class="ds-hint-content__label"></span>' +
                      '</span>' +
                    '</span>';
    bub.querySelector('.ds-hint-content__label').textContent = (h.num != null ? '№' + h.num + '. ' : '') + h.text;
    document.body.appendChild(bub);
    var r = badge.getBoundingClientRect();
    var br = bub.getBoundingClientRect();
    var left = Math.max(8, Math.min(r.left, window.innerWidth - br.width - 8));
    var top = r.bottom + 8;
    if (top + br.height > window.innerHeight - 8) top = Math.max(8, r.top - br.height - 8);
    bub.style.left = Math.round(left) + 'px';
    bub.style.top = Math.round(top) + 'px';
    S.bubble = bub;
  }
  function setHints(on) {
    if (!S.hintsEls) return;
    S.hintsOn = on;
    if (S.hintsEls.btn) {
      S.hintsEls.btn.classList.toggle('is-on', on);
      S.hintsEls.btn.classList.toggle('ds-btn--accent', on);
      S.hintsEls.btn.classList.toggle('ds-btn--neutral', !on);
    }
    document.body.classList.toggle('dsr-hints-on', on);
    if (on) {
      if (!S.layer) {
        S.layer = el('div', 'dsr-layer');
        document.body.appendChild(S.layer);
        S.badges = [];
        S.hintsEls.hints.forEach(function (h) {
          var target = null;
          try { target = document.querySelector(h.target); } catch (e) {}
          if (!target) return;
          target.classList.add('dsr-target');
          var badge = el('button', 'dsr-badge', String(h.num != null ? h.num : '!'));
          badge.type = 'button';
          badge.title = 'Подсказка ДС';
          badge.addEventListener('click', function (e) { e.stopPropagation(); showBubble(h, badge); });
          S.layer.appendChild(badge);
          S.badges.push({ el: target, badge: badge });
        });
        var raf = null;
        var relayout = function () {
          if (raf) return;
          raf = requestAnimationFrame(function () { raf = null; layoutHints(); });
        };
        window.addEventListener('scroll', relayout, true);
        window.addEventListener('resize', relayout);
      }
      if (S.badges) S.badges.forEach(function (p) { p.el.classList.add('dsr-target'); });
      layoutHints();
    } else {
      closePop();
      if (S.layer) S.layer.hidden = true;
      if (S.badges) S.badges.forEach(function (p) { p.badge.hidden = true; p.el.classList.remove('dsr-target'); });
    }
    if (on && S.layer) { S.layer.hidden = false; layoutHints(); }
  }

  /* ── Скрытие панели ────────────────────────────────────────────────────── */
  function setHidden(v, save) {
    S.hidden = v;
    if (save) persist();
    if (S.bar) S.bar.hidden = v;
    /* кнопку возврата не показываем в юзерской ссылке (?ui=0) */
    if (S.restore) S.restore.hidden = !(v && Q.ui !== '0');
    if (v) { closeMoreMenu(); closePop(); closeSels(); placeRestore(); }
  }
  /* Возврат приклеен к правому краю кадра (у .panel нет position — якорь считаем сами) */
  function panelEl() { return document.getElementById('panel') || document.querySelector('.panel'); }
  /* Раскладка страницы: отступы вокруг кадра ± центрирование по горизонтали */
  function layoutPage() {
    if (Q.ui === '0') return;                       /* чистая юзерская ссылка — страницу не трогаем */
    var panel = panelEl();
    if (!panel) return;
    var w = panel.getBoundingClientRect().width;
    var g = 24;                                     /* боковые отступы кадра */
    var gt = 16;                                    /* от плашки бара до экрана — 16 (с подложкой и без) */
    var gc = 16;                                    /* с хромом — тот же зазор 16 */
    var vw = document.documentElement.clientWidth;
    panel.style.marginTop = chromeOn() ? '0px' : gt + 'px';
    panel.style.marginBottom = (S.navEl && !S.navEl.hidden) ? '0px' : g + 'px';
    if (chromeOn()) {                               /* хром и навбар ходят с кадром */
      S.chromeEl.style.marginTop = gc + 'px';
      S.chromeEl.style.marginBottom = '0px';
      S.chromeEl.style.marginLeft = panel.style.marginLeft;
      S.chromeEl.style.marginRight = panel.style.marginRight;
    }
    if (S.navEl && !S.navEl.hidden) {
      S.navEl.style.marginTop = '0px';
      S.navEl.style.marginBottom = g + 'px';
      S.navEl.style.marginLeft = panel.style.marginLeft;
      S.navEl.style.marginRight = panel.style.marginRight;
    }
    if (isFullW()) {                                /* Full: во всю ширину окна (макс 1920) — по центру */
      panel.style.marginLeft = 'auto';
      panel.style.marginRight = 'auto';
    } else if (w + g * 2 <= vw) {                   /* кадр влезает в окно — по центру */
      panel.style.marginLeft = 'auto';
      panel.style.marginRight = 'auto';
    } else {                                        /* кадр шире окна — отступ слева, справа прокрутка */
      panel.style.marginLeft = g + 'px';
      panel.style.marginRight = g + 'px';
    }
    if (isFullW()) {                                /* Full: высота — остаток окна до нижнего поля 24 */
      var top = panel.getBoundingClientRect().top;
      panel.style.height = Math.max(320, Math.round(window.innerHeight - top - g)) + 'px';
      panel.style.overflow = 'auto';
    }
  }
  function placeRestore() {
    if (!S.restore || S.restore.hidden) return;
    var panel = panelEl();
    if (!panel) return;
    var r = panel.getBoundingClientRect();
    var x = r.right + 8;                                      /* жёлоб справа от кадра */
    if (x + 44 > window.innerWidth - 4) x = window.innerWidth - 44;  /* жёлоба нет — к правому краю окна */
    var y = 8;                                                /* у самого верха — на месте скрытой шапки */
    S.restore.style.left = Math.round(x + window.scrollX) + 'px';
    S.restore.style.top = Math.round(y + window.scrollY) + 'px';
  }

  /* ── Подложка Chrome — точно по макету «Гайды»:
     1440×900 — десктопный хром 86 (вкладки 43 + тулбар 43);
     телефон 375×812 и планшет — мобильный набор: статусбар 44 + мобильный хром 66 + навбар 20 ── */
  var CHROME_H = 86;
  var STATUS_H = 44, MBAR_H = 66, NAV_H = 20;
  function isMobileW(w) { return w === '375' || w === '1024'; }
  function chromeHFor(w) { return isMobileW(w) ? (STATUS_H + MBAR_H) : CHROME_H; }
  function navHFor(w) { return isMobileW(w) ? NAV_H : 0; }
  function chromeOn() { return !!(S.chromeEl && S.sections.chrome !== false && !window.DSR_NO_CHROME); }
  function buildChrome() {
    /* иконки «хрома» — из библиотеки ДС: icons/<раздел>/<имя>.svg */
    var A_PATH = {
      account_circle: 'icons/people/account_circle.svg',
      add: 'icons/general/add.svg',
      arrow_back: 'icons/arrows/arrow_back.svg',
      arrow_forward: 'icons/arrows/arrow_forward.svg',
      battery_full: 'icons/device/battery_full.svg',
      close: 'icons/general/close.svg',
      extension: 'icons/device/extension.svg',
      home: 'icons/places-things/home.svg',
      keyboard_arrow_down: 'icons/arrows/keyboard_arrow_down.svg',
      lock: 'icons/general/lock.svg',
      logo_iiko: 'icons/logo/logo_iiko.svg',
      more_vert: 'icons/general/more_vert.svg',
      refresh: 'icons/arrows/refresh.svg',
      signal_cellular_alt: 'icons/device/signal_cellular_alt.svg',
      star: 'icons/general/star.svg',
      wifi: 'icons/device/wifi.svg'
    };
    var A = function (n) { return BASE + (A_PATH[n] || ('dsr-assets/' + n.replace(/_/g, '-') + '.svg')); };
    var ch = el('div', 'dsr-chrome');
    ch.innerHTML =
      '<div class="dsr-chrome__desktop">' +
        '<div class="dsr-chrome__top">' +
          '<div class="dsr-chrome__tabs">' +
            '<div class="dsr-chrome__bookend"><span class="dsr-chrome__roundbtn"><img src="' + A('keyboard_arrow_down') + '" alt=""></span></div>' +
            '<div class="dsr-chrome__tab"><img class="dsr-chrome__favicon" src="' + A('logo_iiko') + '" alt="">' +
              '<span class="dsr-chrome__tabname">iiko</span><img class="dsr-chrome__tabclose" src="' + A('close') + '" alt=""></div>' +
            '<div class="dsr-chrome__newtab"><img src="' + A('add') + '" alt=""></div>' +
          '</div>' +
          '<div class="dsr-chrome__win">' +
            '<span class="dsr-chrome__winbtn"><i class="dsr-chrome__min"></i></span>' +
            '<span class="dsr-chrome__winbtn"><i class="dsr-chrome__max"></i></span>' +
            '<span class="dsr-chrome__winbtn dsr-chrome__winbtn--close"><img src="' + A('close') + '" alt=""></span>' +
          '</div>' +
        '</div>' +
        '<div class="dsr-chrome__bar">' +
          '<span class="dsr-chrome__nav"><img src="' + A('arrow_back') + '" alt=""><img src="' + A('arrow_forward') + '" alt=""><img src="' + A('refresh') + '" alt=""></span>' +
          '<span class="dsr-chrome__url"><img class="dsr-chrome__lock" src="' + A('lock') + '" alt="">' +
            '<span class="dsr-chrome__urltext">iiko</span><img class="dsr-chrome__star" src="' + A('star') + '" alt=""></span>' +
          '<span class="dsr-chrome__right"><img src="' + A('extension') + '" alt=""><span class="dsr-chrome__div"></span>' +
            '<img src="' + A('account_circle') + '" alt=""><img src="' + A('more_vert') + '" alt=""></span>' +
        '</div>' +
      '</div>' +
      '<div class="dsr-chrome__mobile">' +
        '<div class="dsr-status"><span class="dsr-status__time">8:00</span>' +
          '<span class="dsr-status__stats"><img src="' + A('signal_cellular_alt') + '" alt="">' +
          '<img src="' + A('wifi') + '" alt=""><img src="' + A('battery_full') + '" alt=""></span></div>' +
        '<div class="dsr-mbar">' +
          '<img class="dsr-mbar__home" src="' + A('home') + '" alt="">' +
          '<span class="dsr-mbar__url"><img class="dsr-mbar__lock" src="' + A('lock') + '" alt=""><span class="dsr-mbar__text">iiko</span></span>' +
          '<span class="dsr-mbar__tabs">1</span>' +
          '<img class="dsr-mbar__more" src="' + A('more_vert') + '" alt="">' +
        '</div>' +
      '</div>';
    return ch;
  }
  /* Размеры «экрана»: подложка по пресету, приложению — остаток высоты */
  function applyFrame() {
    var panel = panelEl();
    if (!panel) return;
    var full = isFullW();
    var w = S.w && !full ? String(S.w) : '';
    var ph = (w && S.presetH) ? S.presetH[w] : null;
    var on = chromeOn();
    var wpx = full ? fullWidth() + 'px' : (w ? w + 'px' : '');
    var fixed = !!(w && !full);
    if (S.chromeEl) {
      S.chromeEl.hidden = !on;
      S.chromeEl.dataset.w = full ? FULL : w;
      setWidthStyle(S.chromeEl, wpx, fixed);
    }
    if (S.navEl) {
      S.navEl.hidden = !(on && navHFor(w) > 0);
      S.navEl.dataset.w = full ? FULL : w;
      setWidthStyle(S.navEl, wpx, fixed);
    }
    if (ph) {
      panel.style.height = (ph - (on ? chromeHFor(w) : 0) - (on ? navHFor(w) : 0)) + 'px';
      panel.style.overflow = 'auto';
    } else if (full) {
      panel.style.overflow = 'auto';               /* высоту «под окно» ставит layoutPage */
    } else {
      panel.style.height = ''; panel.style.overflow = '';
    }
  }

  /* ── Отрисовка ─────────────────────────────────────────────────────────── */
  function build() {
    var reg = S.registry || {};
    var steps = reg['шаги'] || reg.steps || [];
    var hints = reg['подсказки'] || reg.hints || [];
    var paths = reg['пути'] || reg.paths || [];
    var adaptive = reg['адаптив'] === true || reg.adaptive === true;
    /* Фиксированный экран (адаптив выключен, например КДС) — подложка браузера и её переключатель не нужны */
    S.adaptive = adaptive;

    var bar = el('div', 'dsr-bar');
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Панель ревью');
    S.bar = bar;
    document.body.classList.toggle('dsr-marks-off', !S.marks);
    /* Страница-канва: фон под кадром (в чистой юзерской ссылке ?ui=0 не ставим) */
    if (Q.ui !== '0') document.body.classList.add('dsr-page');

    /* Заголовок — последний пункт «проекта» (напр. «Документы») + ссылка на задачу Jira, если она
       задана в реестре (блок «задача»); название экрана не дублируем — оно в селекте.
       Может быть длинным — режем многоточием, полный текст в подсказке */
    var rawTitle = reg['проект'] || reg.project;
    var projectTitle = rawTitle ? shortProject(rawTitle) : document.title;
    var task = taskInfo(reg);
    var titleEl = el('span', 'dsr-bar__title');
    titleEl.appendChild(el('span', 'dsr-bar__title-proj', projectTitle));
    if (task) {
      titleEl.appendChild(el('span', 'dsr-bar__title-sep', ' · '));
      var taskText = task.title || task.key;
      var taskTitle = (task.key ? task.key + ' · ' : '') + taskText + (task.url ? ' — открыть в Jira' : '');
      if (task.url) {
        var taskA = document.createElement('a');
        taskA.className = 'dsr-bar__task';
        taskA.href = task.url;
        taskA.target = '_blank';
        taskA.rel = 'noopener';
        taskA.textContent = taskText;
        taskA.title = taskTitle;
        titleEl.appendChild(taskA);
      } else {
        var taskEl = el('span', 'dsr-bar__task', taskText);
        taskEl.title = taskTitle;
        titleEl.appendChild(taskEl);
      }
    }
    var fullTitle = projectTitle + (task ? ' · ' + (task.title || task.key) : '');
    titleEl.title = fullTitle;
    if (S.sections.title === false) titleEl.hidden = true;   /* «Название» — выключается в ⚙ */
    S.titleEl = titleEl;
    bar.appendChild(titleEl);

    /* Экраны — селект ДС (название текущего экрана + список), стрелки листают; показывается
       сразу, даже если экран один (тогда стрелки неактивны, а в списке — подсказка про следующий) */
    var cur = currentStep(steps);
    if (steps.length >= 1) {
      bar.appendChild(el('span', 'dsr-grow'));
      /* блок «Экраны» — дивами, отступы явные: [лейбл] →8→ [группа: ‹ →4→ 1/3 →4→ ›] →8→ [селект] */
      var sec = el('div', 'dsr-sec');
      sec.appendChild(el('span', 'dsr-lbl', 'Экраны:'));
      var stepsNav = el('div', 'dsr-steps');           /* группа «шагов»: стрелки, счётчик, форм-селект — внутри 4 */
      var countEl = el('span', 'dsr-count');           /* счётчик «1/3» — между стрелками */
      countEl.setAttribute('aria-label', 'Счётчик экранов');
      var prev = el('button', 'ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text');
      prev.type = 'button'; prev.title = 'Предыдущий экран (←)'; prev.setAttribute('aria-label', 'Предыдущий экран');
      prev.innerHTML = '<span class="ds-btn-icon__icon"><span class="material-icons" aria-hidden="true">keyboard_arrow_left</span></span>';
      var next = el('button', 'ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text');
      next.type = 'button'; next.title = 'Следующий экран (→)'; next.setAttribute('aria-label', 'Следующий экран');
      next.innerHTML = '<span class="ds-btn-icon__icon"><span class="material-icons" aria-hidden="true">keyboard_arrow_right</span></span>';
      prev.addEventListener('click', function () { var i = currentStep(steps); if (i > 0) goStep(i - 1); });
      next.addEventListener('click', function () { var i = currentStep(steps); if (i >= 0 && i < steps.length - 1) goStep(i + 1); });
      stepsNav.appendChild(prev);
      stepsNav.appendChild(countEl);
      stepsNav.appendChild(next);
      sec.appendChild(stepsNav);
      S.countEl = countEl;
      var stepsSel = mkSelect({
        cls: 'dsr-sel--steps',
        aria: 'Экраны прототипа',
        items: steps.map(function (st, i) { return { label: st.title || ('Экран ' + (i + 1)), hint: st.hint || '' }; }),
        onPick: function (i) { goStep(i); },
        /* один экран: в списке второй строкой — подсказка, как добавить следующий */
        note: steps.length < 2 ? 'Добавьте следующий экран — он появится здесь' : ''
      });
      sec.appendChild(stepsSel.sel);   /* селект — сестрица группы: от › до него 8 (gap секции) */
      S.selEls = stepsSel;
      bar.appendChild(sec);
      S.stepsEls = { steps: steps, prev: prev, next: next };
      if (S.sections.steps === false) sec.hidden = true;
      S.secSteps = sec;
      setCurrent(cur);
    }

    if (steps.length < 1) bar.appendChild(el('span', 'dsr-grow'));   /* без «Экранов» правый блок уводим вправо */

    /* Размер (только если у макета есть адаптив): селект ДС — Full (до 1920), затем 1440/1024/375 — по убыванию */
    if (adaptive) {
      var presets = (reg['размеры'] || [FULL, '1440', '1024', '375']).map(String);
      if (presets.indexOf(FULL) === -1) presets.unshift(FULL);   /* Full есть всегда */
      S.presetH = { '1440': 900, '1024': 768, '375': 812 };   /* экраны: ширина × высота — как настоящие; Full — по окну, макс 1920 */
      if (!S.w || presets.indexOf(String(S.w)) === -1) S.w = presets.indexOf(FULL) !== -1 ? FULL : presets[0];   /* по умолчанию — Full */
      var sec2 = el('span', 'dsr-sec dsr-more-size');
      sec2.appendChild(el('span', 'dsr-lbl', 'Размер:'));
      var sizeSel = mkSelect({
        cls: 'dsr-sel--sizes',
        aria: 'Ширина кадра',
        items: presets.map(function (p) {
          return isFullW(p) ? { label: 'Full', hint: 'во всю ширину, до 1920 px' } : { label: p };
        }),
        onPick: function (i) { applyW(presets[i]); }
      });
      sizeSel.values = presets;
      sec2.appendChild(sizeSel.sel);
      /* «Размер» живёт в меню «⋮» (см. moreMenu ниже), а не отдельным селектом в шапке */
      S.sizeSel = sizeSel;
      S.secSizes = sec2;
      /* «Размер» в меню «⋮» показывается всегда: старый тугл «Размеры» из настроек его больше не прячет */
    }

    /* Подсказки ДС — внутреннее; по умолчанию выключено (кнопка — компонент ДС) */
    if (hints.length) {
      var hb = el('button', 'ds-btn ds-btn--s ds-btn--neutral ds-btn--outlined dsr-hints-btn', 'Подсказки ДС · ' + hints.length);
      hb.type = 'button';
      hb.title = 'Номерные маркеры пробелов ДС (в модели и журнале); по умолчанию выключено';
      hb.addEventListener('click', function () { setHints(!S.hintsOn); });
      bar.appendChild(hb);
      S.hintsEls = { btn: hb, hints: hints };
      S.secHints = hb;
      if (S.sections.hints !== true) hb.hidden = true;   /* по умолчанию кнопка подсказок скрыта (включается в ⚙) */
    }

    /* Пути — ссылки на описание/блоки макета (кнопка ДС) */
    if (paths.length) {
      var sec3 = el('span', 'dsr-sec');
      paths.forEach(function (p) {
        var a = el('a', 'ds-btn ds-btn--s ds-btn--neutral ds-btn--outlined', p.label || 'Схемы');   /* вид — как у «Подсказок ДС» */
        if (p.url) { a.href = p.url; a.target = '_blank'; a.rel = 'noopener'; }
        else { a.setAttribute('aria-disabled', 'true'); a.title = 'Страница в разработке'; }   /* «Схемы» — пока никуда не ведёт */
        sec3.appendChild(a);
      });
      bar.appendChild(sec3);
      S.secPaths = sec3;
      if (S.sections.paths !== true) sec3.hidden = true;   /* «Пути» — по умолчанию скрыты (включаются в ⚙) */
    }

    /* в шапке — иконки «Комментарии» (кнопку добавляет comments.js в слот .dsr-bar-comments) и «Что изменилось» */
    var barIcons = el('span', 'ds-btn-icon-group dsr-bar-icons');
    barIcons.appendChild(el('span', 'dsr-bar-comments'));
    var marksBtn = el('button', 'ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text dsr-marks-btn');
    marksBtn.type = 'button';
    marksBtn.title = 'Что изменилось';
    marksBtn.setAttribute('aria-label', 'Что изменилось');
    marksBtn.innerHTML = '<span class="ds-btn-icon__icon"><span class="material-icons" aria-hidden="true">edit</span></span>' +
      '<span class="ds-badge ds-badge--point ds-badge--accent dsr-marks-btn__dot" aria-hidden="true" hidden></span>';
    marksBtn.addEventListener('click', toggleMarks);
    barIcons.appendChild(marksBtn);
    bar.appendChild(barIcons);
    S.marksBtn = marksBtn;

    /* «⋮» сразу открывает панель настроек: туглы секций, «Скрыть панель» и «Размер» */
    var moreBtn = el('button', 'ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text dsr-more-btn');
    moreBtn.type = 'button';
    moreBtn.title = 'Настройки панели';
    moreBtn.setAttribute('aria-label', 'Настройки панели');
    moreBtn.setAttribute('aria-haspopup', 'dialog');
    moreBtn.setAttribute('aria-expanded', 'false');
    moreBtn.innerHTML = '<span class="ds-btn-icon__icon"><span class="material-icons" aria-hidden="true">more_vert</span></span>';
    moreBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleMoreMenu(); });
    bar.appendChild(moreBtn);
    S.moreBtn = moreBtn;

    var moreMenu = el('div', 'dsr-more-menu ds-menu-container');
    moreMenu.setAttribute('role', 'dialog');
    moreMenu.setAttribute('aria-label', 'Настройки панели');
    moreMenu.hidden = true;

    function moreItem(act, icon, label) {
      var b = el('button', 'dsr-more-item');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.setAttribute('data-dsr-act', act);
      b.innerHTML = '<span class="material-icons" aria-hidden="true">' + icon + '</span>' +
        '<span class="dsr-more-item__label">' + label + '</span>';
      return b;
    }

    var trow = el('div', 'ds-menu-container__title');
    trow.appendChild(el('span', 'ds-text-body-s-14-normal-medium', 'Настройки панели'));
    moreMenu.appendChild(trow);
    var avail = [];
    if (S.titleEl) avail.push(['title', 'Название']);
    if (S.secSteps) avail.push(['steps', 'Экраны']);
    if (S.hintsEls) avail.push(['hints', 'Подсказки ДС']);
    if (S.secPaths) avail.push(['paths', 'Схемы']);
    if (S.adaptive) avail.push(['chrome', 'Подложка Chrome']);   /* S.chromeEl создаётся ниже — проверяем по адаптиву */
    avail.forEach(function (kv) {
      var row = el('div', 'dsr-pop__row');
      var lbl = el('label', 'ds-slide-toggle');
      var srow = el('span', 'ds-slide-toggle__row');
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.className = 'ds-slide-toggle__input';
      input.checked = (kv[0] === 'hints' || kv[0] === 'paths')
        ? S.sections[kv[0]] === true
        : S.sections[kv[0]] !== false;
      srow.appendChild(input);
      srow.appendChild(el('span', 'ds-slide-toggle__track'));
      srow.appendChild(el('span', 'ds-slide-toggle__title', kv[1]));
      lbl.appendChild(srow);
      row.appendChild(lbl);
      input.addEventListener('change', function () {
        S.sections[kv[0]] = input.checked;
        persist();
        applySectionVisibility();
      });
      moreMenu.appendChild(row);
    });
    moreMenu.appendChild(el('div', 'dsr-pop__note',
      'Настройки хранятся в браузере. «Скрыть панель» — ниже; вернуть — кнопка у правого края кадра. ' +
      '?ui=0 — чистая ссылка без панели (для юзера).'));
    moreMenu.appendChild(el('div', 'dsr-more-sep'));
    var miHide = moreItem('hide', 'visibility_off', 'Скрыть панель');
    miHide.addEventListener('click', function () { closeMoreMenu(); setHidden(true, true); });
    moreMenu.appendChild(miHide);

    function paintMarksBtn() {
      if (!S.marksBtn) return;
      var on = S.marks === true;
      S.marksBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var dot = S.marksBtn.querySelector('.dsr-marks-btn__dot');
      if (dot) dot.hidden = !on;   /* точка на иконке — метки изменений сейчас показаны */
    }
    function toggleMarks() {
      S.marks = !S.marks;
      paintMarksBtn();
      document.body.classList.toggle('dsr-marks-off', !S.marks);
      persist();
      try { document.dispatchEvent(new CustomEvent('dsreview:marks', { detail: { on: S.marks } })); } catch (e) {}
    }
    paintMarksBtn();
    if (S.secSizes) moreMenu.appendChild(S.secSizes);

    moreMenu.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.dsr-more-item')) closeMoreMenu();
    });
    document.body.appendChild(moreMenu);
    S.moreMenu = moreMenu;

    document.body.insertBefore(bar, document.body.firstChild);

    function refit() {
      fitSizesField();
      if (isFullW() && S.chromeEl && panelEl()) layoutPage();   /* бар мог перенестись — высота Full под окно */
    }
    refit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
    /* финальные пересчёты после полной загрузки: css применён, раскладка бара устоялась
       (ранние замеры могут пройти до применения стилей или в момент переноса бара) */
    function lateFit() { requestAnimationFrame(function () { requestAnimationFrame(refit); }); }
    if (document.readyState === 'complete') lateFit();
    else window.addEventListener('load', lateFit);

    /* Кнопка возврата (когда панель скрыта; в ?ui=0 не показывается):
       встаёт у самого верха на месте скрытой шапки — позицию считает placeRestore */
    S.restore = el('button', 'dsr-restore');
    S.restore.type = 'button';
    S.restore.title = 'Показать панель ревью';
    S.restore.setAttribute('aria-label', 'Показать панель ревью');
    S.restore.innerHTML = '<span class="material-icons" aria-hidden="true">settings</span>';
    S.restore.addEventListener('click', function () { setHidden(false, true); });
    S.restore.hidden = true;
    document.body.appendChild(S.restore);
    window.addEventListener('resize', function () {
      if (isFullW()) {
        var fp = panelEl(), fw = fullWidth() + 'px';
        setWidthStyle(fp, fw, false);
        setWidthStyle(S.chromeEl, fw, false);
        setWidthStyle(S.navEl, fw, false);
      }
      layoutPage();
      syncNoteWidth();
      placeRestore();
      placeMoreMenu();
    });

    /* Подложка Chrome: окно браузера вокруг «экрана» + статус-полосы адаптивов */
    S.chromeEl = buildChrome();
    if (!adaptive) S.chromeEl.hidden = true;   /* фиксированный экран — без подложки Chrome */
    S.navEl = el('div', 'dsr-nav');
    S.navEl.innerHTML = '<span class="dsr-nav__home"></span>';
    var pnl = panelEl();
    if (pnl && pnl.parentNode) {
      pnl.parentNode.insertBefore(S.chromeEl, pnl);
      pnl.parentNode.insertBefore(S.navEl, pnl.nextSibling);   /* null → в конец */
    }

    /* Стартовые состояния */
    buildNote(steps);
    updateNote(cur);
    if (adaptive && S.w) applyW(S.w, false);
    else layoutPage();
    if (S.hintsEls && S.hintsOn) setHints(true);
    setHidden(S.hidden, false);
    initScreenShell(steps, cur);
  }

  /* ── Настройки (⚙): какие секции показывать — меню ДС + туглы ДС ────────── */
  function applySectionVisibility() {
    if (S.titleEl) S.titleEl.hidden = S.sections.title === false;
    if (S.secSteps) S.secSteps.hidden = S.sections.steps === false;
    if (S.secHints) S.secHints.hidden = S.sections.hints !== true;   /* подсказки — по умолчанию скрыты */
    if (S.secPaths) S.secPaths.hidden = S.sections.paths !== true;   /* «Пути» — по умолчанию скрыты */
    applyFrame();                                   /* подложка: высота «экрана» зависит от неё */
    layoutPage();
  }
  function placeMoreMenu() {
    if (!S.moreMenu || !S.moreBtn || S.moreMenu.hidden) return;
    var r = S.moreBtn.getBoundingClientRect();
    var w = S.moreMenu.offsetWidth, h = S.moreMenu.offsetHeight;
    var left = Math.max(8, Math.min(Math.round(r.right - w), window.innerWidth - w - 8));
    var top = Math.round(r.bottom + 4);
    if (top + h > window.innerHeight - 8) top = Math.max(8, Math.round(r.top - h - 4));
    S.moreMenu.style.left = left + 'px';
    S.moreMenu.style.top = top + 'px';
  }
  function closeMoreMenu() {
    if (S.moreMenu) S.moreMenu.hidden = true;
    if (S.moreBtn) S.moreBtn.setAttribute('aria-expanded', 'false');
  }
  function toggleMoreMenu() {
    if (!S.moreMenu || !S.moreBtn) return;
    if (!S.moreMenu.hidden) { closeMoreMenu(); return; }
    closePop();
    closeSels();
    S.moreMenu.hidden = false;
    S.moreBtn.setAttribute('aria-expanded', 'true');
    fitSizesField();
    placeMoreMenu();
  }
  /* ── Общие обработчики ─────────────────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    if (S.moreMenu && !S.moreMenu.hidden && !(e.target.closest && (e.target.closest('.dsr-more-btn') || e.target.closest('.dsr-more-menu')))) closeMoreMenu();
    if (S.bubble && !S.bubble.contains(e.target) && !e.target.closest('.dsr-badge')) { S.bubble.remove(); S.bubble = null; }
    if (!e.target.closest('.dsr-sel')) closeSels();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMoreMenu(); closePop(); closeSels(); return; }
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (S.hidden || !S.stepsEls || S.sections.steps === false) return;
    var i = currentStep(S.stepsEls.steps), ni = e.key === 'ArrowLeft' ? i - 1 : i + 1;
    if (i >= 0 && ni >= 0 && ni < S.stepsEls.steps.length) { e.preventDefault(); goStep(ni); }
  });

  /* ── Оболочка экранов: метки изменений, попап «Проблема / Решение», итоговый экран ──
     Данные — layouts.js: у шага markers: [[селектор, запасной…], …] (1–2 метки) и note: { problem, solution };
     итоговый шаг помечен summary: true — экран «Что сделано» собирается из note всех шагов (если в HTML
     страницы уже есть свой #protoSummary, он используется как есть). */
  var UX = { badges: [], step: null, pop: null, summaryOn: false, wrap: null, raf: 0, mo: null };

  function uxStepFor(id) {
    var steps = (S.stepsEls && S.stepsEls.steps) || (S.registry && (S.registry['шаги'] || S.registry.steps)) || [];
    var base = basename(location.pathname);
    for (var i = 0; i < steps.length; i++) {
      if (steps[i].file && basename(steps[i].file) !== base) continue;
      if (String(steps[i].state || '') === String(id == null ? '' : id)) return steps[i];
    }
    return null;
  }
  function uxCurStep() {
    var steps = (S.stepsEls && S.stepsEls.steps) || [];
    var i = currentStep(steps);
    return i >= 0 ? steps[i] : null;
  }
  function uxVisible(el) {
    if (!el || el.hidden) return false;
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    var cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0';
  }
  function uxTarget(sels) {
    for (var i = 0; i < sels.length; i++) {
      var list;
      try { list = document.querySelectorAll(sels[i]); } catch (e) { list = []; }
      for (var j = 0; j < list.length; j++) if (uxVisible(list[j])) return list[j];
    }
    return null;
  }
  function uxEnsurePop() {
    var pop = document.getElementById('uxPop');
    if (pop) { UX.pop = pop; return pop; }
    pop = el('div', 'mp-ux-pop ds-card ds-card--shadow');
    pop.id = 'uxPop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Проблема и решение');
    pop.hidden = true;
    pop.innerHTML =
      '<div class="ds-card__header"><div class="ds-card__title" id="uxPopTitle"></div></div>' +
      '<div class="ds-card__content">' +
        '<div class="mp-ux-pop__sec"><div class="ds-text-body-s-14-normal-medium mp-ux-pop__lab mp-ux-pop__lab--problem">Проблема</div>' +
        '<ul class="mp-ux-pop__list ds-text-body-s-14-normal-regular" id="uxPopProblem"></ul></div>' +
        '<div class="mp-ux-pop__sec"><div class="ds-text-body-s-14-normal-medium mp-ux-pop__lab mp-ux-pop__lab--solution">Решение</div>' +
        '<ul class="mp-ux-pop__list ds-text-body-s-14-normal-regular" id="uxPopSolution"></ul></div>' +
      '</div>';
    document.body.appendChild(pop);
    UX.pop = pop;
    return pop;
  }
  /* текст описания → пункты списка: конец предложения или «;» + пробел; первая буква — заглавная */
  function uxNoteItems(v) {
    if (Array.isArray(v)) v = v.join('; ');
    var s = String(v == null ? '' : v).trim();
    if (!s) return [];
    return s.replace(/([.;])\s+/g, '$1\u0000').split('\u0000').map(function (x) {
      x = x.trim();
      return x ? x.charAt(0).toUpperCase() + x.slice(1) : '';
    }).filter(Boolean);
  }
  function uxFillList(id, items) {
    var ul = document.getElementById(id);
    if (!ul) return;
    ul.innerHTML = '';
    items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
  }
  function uxClosePop() {
    var pop = UX.pop || document.getElementById('uxPop');
    if (pop) pop.hidden = true;
    UX.badges.forEach(function (b) { b.btn.classList.remove('is-open'); b.btn.setAttribute('aria-expanded', 'false'); });
  }
  function uxPlacePop(btn) {
    var pop = UX.pop || document.getElementById('uxPop');
    if (!pop || pop.hidden) return;
    var br = btn.getBoundingClientRect();
    var w = pop.offsetWidth, h = pop.offsetHeight;
    var left = Math.max(12, Math.min(br.right - 24, window.innerWidth - w - 12));
    var top = br.bottom + 8;
    if (top + h > window.innerHeight - 12) top = Math.max(12, br.top - h - 8);
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
  }
  function uxOpenPop(entry) {
    var pop = UX.pop || uxEnsurePop();
    var step = UX.step;
    /* у метки свой текст (markers: [{ sel, note }]) — про своё место; иначе берётся note экрана */
    var note = (entry && entry.note) || (step && step.note ? step.note : null);
    if (!pop || !note) return;
    var title = document.getElementById('uxPopTitle');
    if (title) title.textContent = (entry && entry.title) || (step && step.title ? step.title : '').replace(/^\d+\.\s*/, '');
    uxFillList('uxPopProblem', uxNoteItems(note.problem));
    uxFillList('uxPopSolution', uxNoteItems(note.solution));
    pop.hidden = false;
    UX.badges.forEach(function (b) {
      var on = b === entry;
      b.btn.classList.toggle('is-open', on);
      b.btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    uxPlacePop(entry.btn);
  }
  function uxLayout() {
    UX.badges.forEach(function (entry) {
      var t = uxTarget(entry.sels);
      if (!t) { entry.btn.hidden = true; return; }
      var r = t.getBoundingClientRect();
      var left = Math.min(window.innerWidth - 40, Math.max(8, Math.round(r.right - 14)));
      var top = Math.round(r.top - 26);
      if (top < 8) top = Math.max(8, Math.round(r.bottom - 18));
      entry.btn.hidden = false;
      entry.btn.style.left = left + 'px';
      entry.btn.style.top = Math.min(window.innerHeight - 40, top) + 'px';
    });
    var pop = UX.pop || document.getElementById('uxPop');
    if (pop && !pop.hidden) {
      var open = UX.badges.filter(function (b) { return b.btn.classList.contains('is-open'); })[0];
      if (open) uxPlacePop(open.btn); else uxClosePop();
    }
  }
  function uxSchedule() {
    if (UX.raf) return;
    UX.raf = requestAnimationFrame(function () { UX.raf = 0; uxLayout(); });
  }
  function uxRefresh(step) {
    UX.step = step || null;
    uxClosePop();
    UX.badges.forEach(function (b) { if (b.btn.parentNode) b.btn.parentNode.removeChild(b.btn); });
    UX.badges = [];
    var groups = step && step.markers;
    if (Q.ui === '0' || !groups || !groups.length || step.summary) return;
    uxEnsurePop();
    groups.forEach(function (g) {
      /* группа — массив селекторов (текст из note экрана) или объект { sel: [...], note: {problem, solution}, title } —
         у каждой метки свой текст про своё место, одинаковых текстов у меток одного экрана быть не должно */
      var sels = g, own = null, ownTitle = '';
      if (g && typeof g === 'object' && !Array.isArray(g)) {
        sels = g.sel || g.sels || [];
        own = g.note || null;
        ownTitle = g.title || '';
      }
      if (typeof sels === 'string') sels = [sels];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mp-ux-badge';
      btn.setAttribute('aria-label', 'Что изменилось');
      btn.setAttribute('aria-controls', 'uxPop');
      btn.setAttribute('aria-expanded', 'false');
      btn.title = 'Что изменилось';
      btn.hidden = true;
      btn.innerHTML = '<span class="material-icons" aria-hidden="true">edit</span>';
      var entry = { sels: sels, btn: btn, note: own, title: ownTitle };
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (btn.classList.contains('is-open')) { uxClosePop(); return; }
        uxClosePop();
        uxOpenPop(entry);
      });
      document.body.appendChild(btn);
      UX.badges.push(entry);
    });
    uxLayout();
    [60, 250, 700].forEach(function (t) { setTimeout(uxLayout, t); });
  }

  /* «Роли и сценарии» на итоговом экране: один сценарий — один блок (роль, название, что происходит,
     ограничения, ссылка на экран сценария), чтобы роль, сценарий и текст не сливались в один абзац */
  function summaryScenario(it) {
    var box = el('div', 'mp-scen');
    var head = el('div', 'mp-scen__head');
    if (it.role) head.appendChild(el('span', 'ds-text-body-s-14-caps-medium mp-scen__role', it.role));
    if (it.title) head.appendChild(el('h3', 'ds-text-body-m-16-normal-medium mp-scen__title', it.title));
    box.appendChild(head);
    if (it.text) box.appendChild(el('p', 'ds-text-body-s-14-normal-regular mp-scen__text', it.text));
    if (it.path && it.path.length) {
      box.appendChild(el('p', 'ds-text-body-s-14-normal-regular mp-scen__text', it.path.join(' → ')));
    }
    if (it.links) box.appendChild(el('p', 'ds-text-body-s-14-normal-regular mp-scen__text', it.links));
    if (it.limits) {
      var lim = el('p', 'ds-text-body-s-14-normal-regular mp-scen__limits');
      lim.appendChild(el('span', 'mp-scen__limits-label', 'Ограничения: '));
      lim.appendChild(document.createTextNode(it.limits));
      box.appendChild(lim);
    }
    if (it.story) {
      var foot = el('p', 'ds-text-body-s-14-normal-regular mp-scen__foot');
      var a = el('a', 'mp-summary__link', it.storyLabel || 'Открыть сценарий целиком');
      a.href = '?state=' + encodeURIComponent(it.story);
      a.setAttribute('data-go-state', it.story);
      foot.appendChild(a);
      box.appendChild(foot);
    }
    return box;
  }

  /* итоговый экран «Что сделано»: собирается из note всех шагов реестра */
  function buildSummaryEl(reg, steps) {
    var sec = el('section', '');
    sec.id = 'protoSummary';
    var t = reg['проект'] || reg.project || '';
    var task = taskInfo(reg);
    var sub = [t, task && (task.title || task.key)].filter(Boolean).join(' — ');
    var extra = reg['итог'] || reg.summary || {};
    var c1 = el('section', 'ds-card ds-card--outlined');
    var h1 = el('div', 'ds-card__header');
    var tt = el('h1', 'ds-card__title', 'Что сделано в прототипе');
    tt.id = 'protoSummaryTitle';
    h1.appendChild(tt);
    if (sub) h1.appendChild(el('div', 'ds-card__label-down', sub));
    c1.appendChild(h1);
    var b1 = el('div', 'ds-card__content');
    b1.appendChild(el('p', 'ds-text-body-m-16-normal-regular mp-summary__lead',
      extra.lead || 'Ниже — что было и что сделано по каждому экрану прототипа: проблема и решение, собранные вместе.'));
    c1.appendChild(b1);
    sec.appendChild(c1);

    var c2 = el('section', 'ds-card ds-card--outlined');
    var h2 = el('div', 'ds-card__header');
    h2.appendChild(el('h2', 'ds-card__title', 'Что было и что сделано'));
    c2.appendChild(h2);
    var b2 = el('div', 'ds-card__content');
    steps.forEach(function (st) {
      if (!st || st.summary || !st.note || (!st.note.problem && !st.note.solution)) return;
      var block = el('div', 'mp-summary__block');
      var h3 = el('h3', 'ds-text-body-m-16-normal-medium mp-summary__h');
      var ico = el('span', 'material-icons mp-summary__h-ico', 'check');
      ico.setAttribute('aria-hidden', 'true');
      h3.appendChild(ico);
      h3.appendChild(document.createTextNode(st.note.problem || ''));
      block.appendChild(h3);
      if (st.note.solution) block.appendChild(el('p', 'ds-text-body-s-14-normal-regular mp-summary__p', st.note.solution));
      if (st.state) {
        var p = el('p', 'ds-text-body-s-14-normal-regular mp-summary__p');
        var a = el('a', 'mp-summary__link', st.title || st.state);
        a.href = '?state=' + encodeURIComponent(st.state);
        a.setAttribute('data-go-state', st.state);
        p.appendChild(a);
        block.appendChild(p);
      }
      b2.appendChild(block);
    });
    c2.appendChild(b2);
    sec.appendChild(c2);

    (extra.cards || []).forEach(function (card) {
      var c = el('section', 'ds-card ds-card--outlined');
      var hh = el('div', 'ds-card__header');
      hh.appendChild(el('h2', 'ds-card__title', card.title || ''));
      if (card.labelDown) hh.appendChild(el('div', 'ds-card__label-down', card.labelDown));
      c.appendChild(hh);
      var bb = el('div', 'ds-card__content');
      var cardList = card.bullets || card.title === 'Что работает';
      var ul = null;
      (card.items || []).forEach(function (line) {
        if (typeof line === 'string') {
          if (cardList) {
            if (!ul) { ul = el('ul', 'mp-summary__list mp-summary__list--bullets ds-text-body-s-14-normal-regular'); bb.appendChild(ul); }
            ul.appendChild(el('li', '', line));
          } else {
            bb.appendChild(el('p', 'ds-text-body-s-14-normal-regular mp-summary__p', line));
          }
        } else if (line && typeof line === 'object') bb.appendChild(summaryScenario(line));
      });
      c.appendChild(bb);
      sec.appendChild(c);
    });
    return sec;
  }
  function ensureSummaryWrap() {
    var wrap = document.querySelector('.dsr-summary-page');
    if (!wrap) { wrap = el('div', 'dsr-summary-page'); wrap.hidden = true; document.body.appendChild(wrap); }
    var s = document.getElementById('protoSummary');
    if (!s) {
      var reg = S.registry || {};
      var steps = (S.stepsEls && S.stepsEls.steps) || (reg['шаги'] || reg.steps) || [];
      s = buildSummaryEl(reg, steps);
      wrap.appendChild(s);
    } else if (s.parentNode !== wrap) {
      wrap.appendChild(s);   /* свой #protoSummary страницы переносим в общую обёртку */
    }
    UX.wrap = wrap;
    return wrap;
  }
  function applyStepShell(step) {
    var was = UX.summaryOn;
    var sum = !!(step && step.summary);
    UX.summaryOn = sum;
    document.body.classList.toggle('dsr-summary-on', sum);
    if (sum) {
      var wrap = ensureSummaryWrap();
      if (wrap) {
        wrap.hidden = false;
        var s = wrap.querySelector('#protoSummary');
        if (s) s.hidden = false;
      }
      try { window.scrollTo(0, 0); } catch (e) {}
      uxClosePop();
    } else {
      if (UX.wrap) {
        UX.wrap.hidden = true;
        var s2 = UX.wrap.querySelector('#protoSummary');
        if (s2) s2.hidden = true;
      }
      if (was) { try { window.dispatchEvent(new Event('resize')); } catch (e2) {} }
    }
    uxRefresh(step);
  }
  function applyScreenShell(id) {
    applyStepShell(uxStepFor(id) || uxCurStep());
  }
  function initScreenShell(steps, cur) {
    uxEnsurePop();
    var panel = panelEl(), frame = document.getElementById('frame');
    if (panel && window.ResizeObserver) {
      try { new ResizeObserver(function () { uxSchedule(); }).observe(panel); } catch (e) {}
    }
    if (frame && window.MutationObserver) {
      try {
        UX.mo = new MutationObserver(function () { uxSchedule(); });
        UX.mo.observe(frame, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
      } catch (e2) {}
    }
    window.addEventListener('resize', function () {
      uxSchedule();
      [40, 120, 250, 500, 900].forEach(function (t) { setTimeout(uxSchedule, t); });
    });
    document.addEventListener('scroll', uxSchedule, true);
    document.addEventListener('click', function (e) {
      var pop = UX.pop || document.getElementById('uxPop');
      if (pop && !pop.hidden) {
        var t = e.target;
        if (!(t && t.closest && (t.closest('.mp-ux-badge') || t.closest('#uxPop')))) uxClosePop();
      }
      var a = e.target && e.target.closest ? e.target.closest('#protoSummary [data-go-state]') : null;
      if (a && window.DSReview && window.DSReview.setState) {
        e.preventDefault();
        window.DSReview.setState(a.getAttribute('data-go-state'));
      }
    }, true);
    window.addEventListener('keydown', function (e) {
      var pop = UX.pop || document.getElementById('uxPop');
      if (e.key === 'Escape' && pop && !pop.hidden) { e.preventDefault(); e.stopPropagation(); uxClosePop(); }
    }, true);
    document.addEventListener('dsreview:marks', function (e) {
      if (!e || !e.detail || e.detail.on === false) uxClosePop();
    });
    applyStepShell(steps && cur >= 0 ? steps[cur] : null);
  }

  /* ── Запуск ────────────────────────────────────────────────────────────── */
  function addCss() {
    if (document.querySelector('link[href*="ds-review.css"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = BASE + 'ds-review.css?v=15';   /* ?v= — сброс кэша у старых прототипов */
    (document.head || document.documentElement).appendChild(l);
  }
  function loadRegistry(cb) {
    if (S.registry) { cb(); return; }
    var s = document.createElement('script');
    s.src = (cs && cs.getAttribute('data-registry')) || 'layouts.js';   /* рядом со страницей */
    s.onload = function () { S.registry = window.dsLayouts || null; cb(); };
    s.onerror = function () { S.registry = null; cb(); };                /* нет реестра — работаем без него */
    document.head.appendChild(s);
  }
  /* ── Режим «только подсказки» (data-hints-only) — для демо-стендов компонентов ──
     Панель ревью и серая подложка не создаются; кнопка «Подсказки ДС · N» встаёт
     в [data-hints-host] (иначе — в body), метки/всплывашки — те же, что в панели
     (номер метки — пункт журнала DS/fixes.md). Маркеры скрытых мест прячутся сами. */
  function buildHintsOnly() {
    var hints = (S.registry && (S.registry['подсказки'] || S.registry.hints)) || [];
    if (!hints.length) return;
    var host = document.querySelector('[data-hints-host]') || document.body;
    var hb = el('button', 'ds-btn ds-btn--s ds-btn--neutral ds-btn--outlined dsr-hints-btn', 'Подсказки ДС · ' + hints.length);
    hb.type = 'button';
    hb.title = 'Номерные метки находок (номер — пункт журнала DS/fixes.md) — показать/скрыть';
    hb.addEventListener('click', function () { setHints(!S.hintsOn); });
    host.appendChild(hb);
    S.hintsEls = { btn: hb, hints: hints };
    /* после кликов (в т.ч. переключения вкладок) метки пересчитываются — синхронно,
       без requestAnimationFrame: в фоновой вкладке raf не срабатывает.
       Слушатель — в фазе всплытия: обработчик вкладки уже переключил панели. */
    document.addEventListener('click', function () {
      if (!S.hintsOn || !S.layer) return;
      layoutHints();
    });
    if (S.hintsOn) setHints(true);
  }
  function init() {
    if (!document.body) { document.addEventListener('DOMContentLoaded', init); return; }
    addCss();
    var hintsOnly = !!(cs && cs.hasAttribute('data-hints-only'));
    loadRegistry(function () { if (hintsOnly) buildHintsOnly(); else build(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
