/* ============================================================================
   iiko DS · Hint — подсказка у кнопок Button для прототипов «Документов» (23.12.2026)
   ----------------------------------------------------------------------------
   Разметка подсказки — компонент Hint из ДС (Hint container + Hint content):
   ширина по контенту, 250 px — верхняя граница, тело #424242, радиус 8, хвостик 8 × 4.
   Что делает:
     • подсказка ДС — только у кнопок Button Icon (.ds-btn-icon), у которых
       есть title="…": по наведению и фокусу показывается Hint, а нативный серый
       тултип браузера на время наведения снимается;
     • Button с текстом (.ds-btn) и все остальные элементы не трогаем — там своё
       поведение (нативный title, если он задан), своих подсказок не добавляем;
     • подсказка встаёт под кнопкой или над ней, если снизу места нет; у края
       окна не выходит за границу, хвостик сдвигается к центру кнопки;
     • прячется при уходе курсора, прокрутке, ресайзе и Esc;
     • работает и у недоступных кнопок (disabled): у них pointer-events: none,
       поэтому для них кнопка ищется по геометрии под курсором.
   Подключение — одной строкой до своего скрипта:
     <script src="../../../Design-System/components-web/components/Hint-Tooltip_DS/hint.js"></script>
   Не трогает .dsm-toggle (инспектор размеров), сам контейнер подсказки и
   .ds-checkbox--disabled — у недоступных чекбоксов подсказка прототипа (data-hint).
   ========================================================================== */
(function () {
  'use strict';
  if (window.DSHint) return;

  /* шапка экрана (панель ревью: стрелки шагов, комментарии, «Что изменилось», настройки,
     вкладка-хром) — без подсказок ДС; подсказки только у иконок-кнопок внутри экрана */
  var SKIP = '.dsm-toggle, .ds-hint-container, .ds-checkbox--disabled, .dsr-bar, .dsr-chrome, .dsr-nav';
  /* подсказка ДС — только у кнопок Button Icon; Button с текстом и остальное не трогаем */
  var BTN = '.ds-btn-icon';
  var el = null, arrow = null, textEl = null, cur = null, frame = 0;

  function ensure() {
    if (el && el.parentNode) return el;
    el = document.createElement('div');
    el.id = 'dsHint';
    el.className = 'ds-hint-container ds-hint-container--up';
    el.setAttribute('role', 'tooltip');
    el.style.position = 'fixed';
    el.style.zIndex = '1000';
    el.style.pointerEvents = 'none';
    el.style.display = 'none';
    arrow = document.createElement('span');
    arrow.className = 'ds-hint-container__arrow ds-hint-container__arrow--up';
    arrow.setAttribute('aria-hidden', 'true');
    var body = document.createElement('div');
    body.className = 'ds-hint-container__body';
    var content = document.createElement('div');
    content.className = 'ds-hint-content ds-hint-content--single';
    /* ширина — по контенту, 250 px — только верхняя граница (длинный текст переносится) */
    el.style.width = 'auto';
    el.style.maxWidth = '250px';
    content.style.width = 'auto';
    content.style.maxWidth = '250px';
    textEl = document.createElement('span');
    textEl.className = 'ds-hint-content__text';
    content.appendChild(textEl);
    body.appendChild(content);
    el.appendChild(arrow);
    el.appendChild(body);
    (document.body || document.documentElement).appendChild(el);
    return el;
  }

  function skipped(node) {
    return !!(node && node.closest && node.closest(SKIP));
  }

  /* текст подсказки кнопки: data-hint, иначе title (на время наведения он лежит в data-ds-title) */
  function hintText(node) {
    if (!node || !node.getAttribute) return '';
    var t = node.getAttribute('data-hint') || node.getAttribute('data-ds-title') || node.getAttribute('title') || '';
    return t.trim();
  }

  function hide() {
    if (el && el.style.display !== 'none') el.style.display = 'none';
    cur = null;
  }

  function show(node) {
    var t = hintText(node);
    if (!t) { hide(); return; }
    var h = ensure();
    textEl.textContent = t;
    h.style.display = 'flex';
    var r = node.getBoundingClientRect();
    var hr = h.getBoundingClientRect();
    var gap = 8;
    var cx = r.left + r.width / 2;
    var below = r.bottom + gap + hr.height <= window.innerHeight - 8 || r.top - gap - hr.height < 8;
    var top = below ? r.bottom + gap : r.top - gap - hr.height;
    var left = Math.max(8, Math.min(window.innerWidth - hr.width - 8, Math.round(cx - hr.width / 2)));
    /* подсказка под элементом — хвостик сверху (--up); над элементом — хвостик снизу (--down) */
    h.classList.toggle('ds-hint-container--up', below);
    h.classList.toggle('ds-hint-container--down', !below);
    arrow.classList.toggle('ds-hint-container__arrow--up', below);
    arrow.classList.toggle('ds-hint-container__arrow--down', !below);
    if (below) { if (h.firstChild !== arrow) h.insertBefore(arrow, h.firstChild); }
    else if (h.lastChild !== arrow) h.appendChild(arrow);
    h.style.left = Math.round(left) + 'px';
    h.style.top = Math.round(Math.max(8, top)) + 'px';
    var shift = Math.round(cx - (left + hr.width / 2));
    var maxShift = Math.max(0, Math.round(hr.width / 2 - 8));
    shift = Math.max(-maxShift, Math.min(maxShift, shift));
    arrow.style.transform = shift ? 'translateX(' + shift + 'px)' : '';
    cur = node;
  }

  function nodeAt(x, y) {
    var hit = document.elementFromPoint(x, y);
    var c = hit && hit.closest ? hit.closest(BTN) : null;
    if (c && !skipped(c)) return c;
    /* недоступные кнопки (disabled, pointer-events: none) элемент не ловят — ищем по рамке */
    var all = document.querySelectorAll(BTN);
    for (var i = all.length - 1; i >= 0; i--) {
      var e = all[i];
      if (skipped(e)) continue;
      var r = e.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return e;
    }
    return null;
  }

  document.addEventListener('mousemove', function (e) {
    var x = e.clientX, y = e.clientY;
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      var node = nodeAt(x, y);
      if (!node) { hide(); return; }
      if (node !== cur) show(node);
    });
  }, true);

  /* у кнопки Button на время наведения снимаем title — нативный серый тултип не показывается,
     при уходе возвращаем (текст подсказки в этот момент берётся из data-ds-title) */
  document.addEventListener('mouseover', function (e) {
    var b = e.target && e.target.closest ? e.target.closest(BTN) : null;
    if (b && !skipped(b) && b.hasAttribute('title')) {
      b.setAttribute('data-ds-title', b.getAttribute('title'));
      b.removeAttribute('title');
    }
  }, true);
  document.addEventListener('mouseout', function (e) {
    var b = e.target && e.target.closest ? e.target.closest(BTN) : null;
    if (!b || skipped(b) || !b.hasAttribute('data-ds-title')) return;
    if (e.relatedTarget && b.contains(e.relatedTarget)) return;
    b.setAttribute('title', b.getAttribute('data-ds-title'));
    b.removeAttribute('data-ds-title');
  }, true);

  document.documentElement.addEventListener('mouseleave', hide);

  document.addEventListener('focus', function (e) {
    var node = e.target && e.target.closest ? e.target.closest(BTN) : null;
    if (node && !skipped(node)) show(node);
  }, true);
  document.addEventListener('blur', hide, true);

  window.addEventListener('scroll', hide, true);
  window.addEventListener('resize', hide);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });

  /* подсказка тянется по контенту, 250 px — верхняя граница; то же у подсказки чекбокса .mp-check-hint */
  var style = document.createElement('style');
  style.id = 'dsHintStyle';
  style.textContent = '#dsHint, .mp-check-hint { width: auto; max-width: 250px; }' +
    '#dsHint .ds-hint-content, .mp-check-hint .ds-hint-content { width: auto; max-width: 250px; }';
  (document.head || document.documentElement).appendChild(style);

  window.DSHint = { show: show, hide: hide };
})();
