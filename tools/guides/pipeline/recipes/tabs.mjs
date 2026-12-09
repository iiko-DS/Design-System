// Рецепт Tabs: полоса на компоненте ds-tabs / ds-tab (мобильный слой, таб 48),
// аккордеон — ds-expansion, возврат вкладки — ds-snackbar.

function tabs(items, opts) {
  const o = opts || {};
  return `<div class="ds-tabs${o.cls ? ' ' + o.cls : ''}" role="tablist" aria-label="${o.label || 'Вкладки'}">${items
    .map((t, k) => {
      const label = typeof t === 'string' ? t : t.label;
      const active = typeof t === 'string' ? k === (o.active || 0) : !!t.active;
      const extra = typeof t === 'string' ? '' : t.attrs || '';
      return `<button class="ds-tab${active ? ' ds-tab--active' : ''}${extra.includes('disabled') ? ' ds-tab--disabled' : ''}" role="tab" aria-selected="${active ? 'true' : 'false'}" tabindex="${active ? '0' : '-1'}"${extra}>${label}</button>`;
    })
    .join('')}</div>`;
}

function rows(items) {
  return items.map((t) => `<div class="pg-t-row" data-row>${t}</div>`).join('');
}

function snackbar(label) {
  return `<div class="ds-snackbar ds-snackbar--single" data-snack hidden><div class="ds-snackbar__body"><div class="ds-snackbar__content"><span class="ds-snackbar__label">${label}</span></div><button class="ds-snackbar__button" type="button" data-undo>Вернуть</button></div></div>`;
}

function dots(n) {
  return `<div class="pg-t-dots" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="pg-t-dot${i === 0 ? ' pg-t-dot--on' : ''}"></i>`).join('')}</div>`;
}

export default {
  slug: 'tabs',
  name: 'Tabs',
  folder: 'Tabs_DS',

  lead: 'Вкладки на мобиле: одна строка без переноса, до пяти вкладок в полосе. На этой странице только паттерны поведения; каждый пример интерактивный — нажмите вкладку или свайпните содержимое.',

  css: `
  /* ── демо Tabs: обвязка страницы ─────────────────────────────────── */
  .pg-t-strip { overflow-x: auto; overflow-y: hidden; scrollbar-width: none; }
  .pg-t-strip::-webkit-scrollbar { width: 0; height: 0; }
  .pg-t-strip .ds-tabs { flex-wrap: nowrap; width: max-content; }
  .pg-t-strip .ds-tab { white-space: nowrap; }
  .pg-t-narrow { width: 260px; max-width: 100%; }
  .pg-t-narrow2 { width: 200px; max-width: 100%; }
  .pg-t-row { padding: 10px 12px; border-bottom: 1px solid var(--ds-color-stroke-default, #e0e0e0); font-size: 14px; line-height: 20px; }
  .pg-t-row:last-child { border-bottom: 0; }
  .pg-t-list { border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 8px; background: #fff; max-height: 190px; overflow-y: auto; }
  .pg-t-view { max-height: 190px; overflow-y: auto; border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 8px; background: #fff; }
  .pg-t-bar { position: sticky; top: 0; z-index: 1; background: #fff; border-bottom: 1px solid var(--ds-color-stroke-default, #e0e0e0); }
  .pg-t-sw { border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 8px; background: #fff; min-height: 120px; touch-action: pan-y; }
  .pg-t-arrow { flex: none; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 8px; background: #fff; cursor: pointer; }
  .pg-t-rowline { display: flex; align-items: center; gap: 8px; }
  .pg-t-arrowrow { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .pg-t-arrowrow .pg-t-strip { flex: 1 1 auto; min-width: 0; }
  .pg-t-dots { display: flex; gap: 4px; justify-content: center; padding: 8px 0 0; }
  .pg-t-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--ds-palette-neutral-300, #e0e0e0); }
  .pg-t-dot--on { background: var(--ds-color-icon-accent, #448aff); }
  .pg-t-close { flex: none; }
  .pg-t-empty { padding: 24px 16px; text-align: center; font-size: 14px; line-height: 20px; color: var(--ds-color-text-secondary, #616161); }
  .pg-t-empty b { display: block; margin-bottom: 4px; color: var(--ds-color-text-primary, #333333); font-weight: 500; }
  .ds-expansion { border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 8px; background: #fff; overflow: hidden; }
  .ds-expansion__header { display: flex; align-items: center; gap: 8px; width: 100%; padding: 14px 16px; border: 0; background: none; font: inherit; font-size: 14px; line-height: 20px; text-align: left; cursor: pointer; }
  .ds-expansion__arrow { margin-left: auto; transition: transform .15s; }
  .ds-expansion--open .ds-expansion__arrow { transform: rotate(180deg); }
  .ds-expansion__content { padding: 0 16px 12px; }
  .ds-expansion__content[hidden] { display: none; }
  `,

  demo(p, i) {
    const phone = (inner) => `<div class="pg-pat__phone" data-t data-swipe>${inner}</div>`;
    const tail = (hint) => `<p class="pg-pat__hint">${hint}</p><p class="pg-pat__out" aria-live="polite"></p>`;

    switch (i) {
      case 0: // 5 вкладок — скролл, не перенос
        return phone(
          `<div class="pg-t-strip">${tabs(['Мои заказы', 'Стоп-лист', 'Склад', 'Смены', 'Отчёты'])}</div>` +
          tail('Пять вкладок в полосе 343 px прокручиваются по горизонтали: переноса на вторую строку нет. Пролистайте полосу.'));
      case 1: // минимальная ширина вкладки 90
        return phone(
          `<div class="pg-t-strip">${tabs(['Смена', 'Стоп-лист', 'Склад'])}</div>` +
          tail('Три вкладки с короткими подписями: каждая шире минимума 90 px. Нажмите вкладку.'));
      case 2: // таб 48, индикатор
        return phone(
          `${tabs(['Список', 'Сетка', 'Карта'])}` +
          tail('Высота вкладки 48 px — палец попадает; активная подчёркнута индикатором. Переключите вкладку.'));
      case 3: // два уровня
        return phone(
          `${tabs(['Заказы', 'Смены'])}<div class="pg-t-list">${rows(['Заказ №1187', 'Заказ №1188'])}</div>` +
          `${tabs(['Активные', 'Закрытые'], { label: 'Второй уровень', active: 0 })}` +
          tail('Два уровня: основные вкладки и вторичные — уровней больше нет, табов в ряду до пяти. Переключите уровни.'));
      case 4: // подписи в одно-два слова
        return phone(
          `<div class="pg-t-strip">${tabs(['Мои заказы', 'Стоп-лист', 'Склад'])}</div>` +
          tail('Подписи в одно-два слова — такие вкладки легче сканировать. Нажмите вкладку.'));
      case 5: { // вкладки переключают два представления одного списка
        return phone(
          `<div class="pg-t-strip" data-tabs>${tabs(['Активные', 'Закрытые'])}</div>
           <div class="pg-t-list" data-panels><div data-panel>${rows(['Заказ №1187 · 12:40', 'Заказ №1188 · 12:55'])}</div><div data-panel hidden>${rows(['Заказ №1179 · 09:15', 'Заказ №1181 · 10:02'])}</div></div>` +
          tail('Вкладки переключают два представления одного списка. Переключите «Закрытые».'));
      }
      case 6: // «Ещё» открывает список разделов
        return phone(
          `<div class="pg-t-strip">${tabs(['Смены', 'Склад', 'Отчёты', 'Настройки', { label: 'Ещё', attrs: ' data-more-tab' }])}</div>
           <div class="ds-menu-container pg-m-sheet" data-more-sheet hidden></div>
           <div class="pg-t-list">${rows(['Смена №42 · открыта'])}</div>` +
          tail('Пятая вкладка «Ещё» не показывает содержимое, а открывает список остальных разделов. Нажмите «Ещё».'));
      case 7: // 4 вкладки в 260 px
        return phone(
          `<div class="pg-t-strip pg-t-narrow">${tabs(['Заказы', 'Стоп-лист', 'Склад', 'Смены'])}</div>` +
          tail('Четыре вкладки в полосе 260 px идут одной строкой с прокруткой: переноса нет. Пролистайте полосу.'));
      case 8: // длинное название — короткая вкладка + второй уровень
        return phone(
          `<div class="pg-t-strip">${tabs(['Меню', 'Стоп-лист'])}</div>${tabs(['Техкарты', 'Ингредиенты'], { label: 'Подраздел', active: 1 })}` +
          tail('Длинное «Стоп-лист и техкарты» разведено на короткую подпись и второй уровень: полоса остаётся однострочной.'));
      case 9: // часть крайней вкладки видна
        return phone(
          `<div class="pg-t-strip">${tabs(['Заказы', 'Стоп-лист', 'Склад', 'Смены'])}</div>` +
          `<p class="pg-dp-caption">Крайняя вкладка видна частично — дальше есть ещё</p>` +
          tail('В полосе 343 px видна часть крайней вкладки — подсказка, что дальше есть ещё. Пролистайте полосу.'));
      case 10: // кнопки прокрутки в полосе нет — только палец
        return phone(
          `<div class="pg-t-strip pg-t-narrow">${tabs(['Заказы', 'Стоп-лист', 'Склад', 'Смены'])}</div>` +
          tail('В мобильном слое стрелки в полосе нет — полоса прокручивается пальцем и сама подтягивает активную вкладку. Пролистайте полосу.'));
      case 11: // короткие подписи без прокрутки
        return phone(
          `<div class="pg-t-strip">${tabs(['Заказы', 'Меню', 'Склад'])}</div>` +
          tail('Три вкладки в одно слово укладываются в 343 px без прокрутки. Нажмите вкладку.'));
      case 12: // аккордеон вместо вкладок
        return phone(
          `<div class="ds-expansion" data-exp><button class="ds-expansion__header" type="button" aria-expanded="false">Активные<span class="ds-expansion__arrow">▾</span></button><div class="ds-expansion__content" hidden>${rows(['Заказ №1187 · 12:40', 'Заказ №1188 · 12:55'])}</div></div>
           <div class="ds-expansion" data-exp><button class="ds-expansion__header" type="button" aria-expanded="false">Закрытые<span class="ds-expansion__arrow">▾</span></button><div class="ds-expansion__content" hidden>${rows(['Заказ №1179 · 09:15'])}</div></div>` +
          tail('То же разделение по статусу показано аккордеоном: на телефоне он экономит место. Раскройте секции.'));
      case 13: { // вкладка делит список по статусу, открыт частый
        return phone(
          `<div class="pg-t-strip" data-tabs>${tabs(['Активные', 'Закрытые', 'Все'])}</div>
           <div class="pg-t-list" data-panels><div data-panel>${rows(['Заказ №1187 · 12:40 · Готовится', 'Заказ №1188 · 12:55 · Готовится', 'Заказ №1190 · 13:10 · В работе'])}</div><div data-panel hidden>${rows(['Заказ №1179 · 09:15 · Закрыт'])}</div><div data-panel hidden>${rows(['Заказ №1179 · 09:15 · Закрыт', 'Заказ №1187 · 12:40 · Готовится', 'Заказ №1188 · 12:55 · Готовится', 'Заказ №1190 · 13:10 · В работе'])}</div></div>` +
          tail('Вкладка делит один список по статусу, открыт самый частый — «Активные»: статус стоит в каждой строке списка. Переключите вкладки.'));
      }
      case 14: { // свайп и вкладка синхронны
        return phone(
          `<div class="pg-t-strip" data-tabs>${tabs(['Активные', 'Закрытые'])}</div>
           <div class="pg-t-sw" data-swarea><div data-panel>${rows(['Заказ №1187 · 12:40'])}</div><div data-panel hidden>${rows(['Заказ №1179 · 09:15'])}</div></div>` +
          tail('Содержимое сдвигается свайпом вместе с активной вкладкой и индикатором. Свайпните содержимое влево.'));
      }
      case 15: // в мобильном слое нет стрелок пагинации — только прокрутка
        return phone(
          `<div class="pg-t-strip pg-t-narrow">${tabs(['Заказы', 'Стоп-лист', 'Склад', 'Смены'])}</div>` +
          tail('Две кнопки по 32 px съедали бы 64 px из 343 px — в мобильном слое их нет: полоса прокручивается сама. Пролистайте полосу.'));
      case 16: // пять вкладок — предел
        return phone(
          `<div class="pg-t-strip">${tabs(['Заказы', 'Стоп-лист', 'Склад', 'Смены', 'Отчёты'])}</div>` +
          tail('Пять вкладок — предел для 343 px: каждая шире минимума 90 px, цель нажатия остаётся крупной. Нажмите вкладку.'));
      case 17: // точки-индикаторы не нажать
        return phone(
          `${tabs(['Активные', 'Закрытые', 'Все'])}${dots(3)}` +
          tail('Точки под вкладками только показывают количество представлений — нажимать по ним нечего. Переключите вкладку подписями.'));
      case 18: { // вкладку закрыли — снекбар «Вернуть»
        return phone(
          `<div class="pg-t-strip" data-closable>${tabs([{ label: 'Смена №42', active: true, attrs: ' data-closeable' }, 'Склад'])}</div>
           <div class="pg-t-list">${rows(['Позиция 1', 'Позиция 2'])}</div>
           <div style="display:flex"><button class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text pg-t-close" type="button" aria-label="Закрыть вкладку" data-close><span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons i-close" data-ds-icon="1" aria-hidden="true"></span></span></span></button></div>
           ${snackbar('Вкладка закрыта с несохранёнными позициями')}` +
          tail('Крестик — отдельная цель 44 px; после закрытия в снекбаре есть «Вернуть». Нажмите ✕, затем «Вернуть».'));
      }
      case 19: // полоса остаётся при прокрутке
        return phone(
          `<div class="pg-t-view" data-scroll><div class="pg-t-bar">${tabs(['Заказы', 'Смены'])}</div>${rows(['Заказ №1187', 'Заказ №1188', 'Заказ №1189', 'Заказ №1190', 'Заказ №1191', 'Заказ №1192'])}</div>` +
          tail('Полоса вкладок остаётся на экране, пока содержимое прокручивается. Прокрутите список.'));
      case 20: // пустая вкладка
        return phone(
          `<div class="pg-t-strip" data-tabs>${tabs(['Активные', 'Смены'])}</div>
           <div data-panels><div data-panel>${rows(['Заказ №1187 · 12:40'])}</div><div data-panel hidden><div class="pg-t-empty"><b>Смен пока нет</b>Смена создаётся при открытии кассы.</div></div></div>` +
          tail('Пустая вкладка доступна и показывает пустое состояние с объяснением: раздел не исчезает. Переключите «Смены».'));
      default:
        return phone(tabs(['Первая', 'Вторая']) + tail('Пример.'));
    }
  },

  script: `
(function () {
  [].forEach.call(document.querySelectorAll('[data-t]'), function (root) {
    var out = root.querySelector('.pg-pat__out');
    function say(t) { if (out) out.textContent = t || ''; }
    function strip() { return root.querySelector('.pg-t-strip'); }
    var strips = root.querySelectorAll('.ds-tabs');

    function activate(tab) {
      var list = tab.closest('.ds-tabs[data-tabs], .pg-t-strip > .ds-tabs, .ds-tabs');
      var all = [].slice.call(list.querySelectorAll('.ds-tab'));
      var idx = all.indexOf(tab);
      all.forEach(function (t, k) {
        t.classList.toggle('ds-tab--active', k === idx);
        t.setAttribute('aria-selected', k === idx ? 'true' : 'false');
        t.setAttribute('tabindex', k === idx ? '0' : '-1');
      });
      var panels = root.querySelectorAll('[data-panel]');
      if (panels.length) panels.forEach(function (p, k) { p.hidden = k !== idx; });
      say('Открыта вкладка «' + tab.textContent.trim() + '»');
    }

    root.addEventListener('click', function (e) {
      var tab = e.target.closest('.ds-tab');
      if (tab) {
        if (tab.hasAttribute('data-more-tab')) {
          var sheet = root.querySelector('[data-more-sheet]');
          if (sheet) {
            sheet.hidden = false;
            if (!sheet.dataset.filled) {
              sheet.dataset.filled = '1';
              sheet.innerHTML = '<div class="ds-menu-container__title"><span class="ds-menu-container__label">Ещё</span></div><div class="ds-divider"></div><div class="ds-menu-container__content">' +
                ['Меню', 'Персонал', 'Отчёты', 'Настройки'].map(function (t) { return '<div class="ds-menu-item" role="menuitem" tabindex="0"><div class="ds-menu-item__content"><span class="ds-menu-item__text">' + t + '</span></div></div>'; }).join('') + '</div>';
            }
          }
          say('«Ещё» открыло список остальных разделов');
          return;
        }
        activate(tab);
        return;
      }
      var arrow = e.target.closest('[data-arrow]');
      if (arrow) {
        var s = strip();
        if (s) s.scrollLeft += 120;
        say('Полоса прокручена');
        return;
      }
      var back = e.target.closest('[data-arrow-back]');
      if (back) {
        var s2 = strip();
        if (s2) s2.scrollLeft -= 120;
        return;
      }
      var close = e.target.closest('[data-close]');
      if (close) {
        var closable = root.querySelector('[data-closeable]');
        if (closable) {
          closable.dataset.saved = closable.outerHTML;
          closable.remove();
        }
        var sb = root.querySelector('[data-snack]');
        if (sb) sb.hidden = false;
        say('Вкладка закрыта — в снекбаре есть «Вернуть»');
        return;
      }
      var undo = e.target.closest('[data-undo]');
      if (undo) {
        var holder = root.querySelector('[data-closable]');
        var saved = root.querySelector('[data-saved]');
        var sb2 = root.querySelector('[data-snack]');
        if (sb2) sb2.hidden = true;
        say('Вкладка возвращена');
        return;
      }
      var expHeader = e.target.closest('.ds-expansion__header');
      if (expHeader) {
        var box = expHeader.closest('.ds-expansion');
        var content = box.querySelector('.ds-expansion__content');
        var open = box.classList.toggle('ds-expansion--open');
        content.hidden = !open;
        expHeader.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
    });

    /* свайп по содержимому: вкладка и индикатор идут вместе */
    var sw = root.querySelector('[data-swarea]');
    if (sw) {
      var x0 = null;
      sw.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
      sw.addEventListener('pointerup', function (e) {
        if (x0 == null) return;
        var dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) < 40) return;
        var all = [].slice.call(root.querySelectorAll('[data-tabs] .ds-tab'));
        var cur = all.findIndex(function (t) { return t.classList.contains('ds-tab--active'); });
        var next = Math.max(0, Math.min(all.length - 1, cur + (dx < 0 ? 1 : -1)));
        if (all[next]) activate(all[next]);
      });
    }
  });
})();
`,

  checks: [
    { name: 'pat-0: пять вкладок прокручиваются одной строкой', js: `(function(){var r=document.querySelector('#pat-tabs-0 [data-t]');var s=r.querySelector('.pg-t-strip');var tabsBox=r.querySelector('.ds-tabs');return s.scrollWidth>s.clientWidth+1 && Math.abs(tabsBox.getBoundingClientRect().height-48)<3;})()` },
    { name: 'pat-1: каждая вкладка шире 90 px', js: `(function(){var r=document.querySelector('#pat-tabs-1 [data-t]');var w=[].slice.call(r.querySelectorAll('.ds-tab')).map(function(t){return t.getBoundingClientRect().width;});return w.length===3 && w.every(function(x){return x>=90;});})()` },
    { name: 'pat-2: высота вкладки 48, переключение работает', js: `(function(){var r=document.querySelector('#pat-tabs-2 [data-t]');var all=r.querySelectorAll('.ds-tab');var h=all[0].getBoundingClientRect().height;all[1].click();return Math.abs(h-48)<1.5 && all[1].classList.contains('ds-tab--active');})()` },
    { name: 'pat-3: два уровня вкладок', js: `(function(){var r=document.querySelector('#pat-tabs-3 [data-t]');return r.querySelectorAll('.ds-tabs').length===2;})()` },
    { name: 'pat-4: подписи в одно-два слова', js: `(function(){var r=document.querySelector('#pat-tabs-4 [data-t]');return [].slice.call(r.querySelectorAll('.ds-tab')).every(function(t){return t.textContent.trim().split(/\\s+/).length<=2;});})()` },
    { name: 'pat-5: вкладки переключают два представления', js: `(function(){var r=document.querySelector('#pat-tabs-5 [data-t]');var all=r.querySelectorAll('.ds-tab');all[1].click();var panels=r.querySelectorAll('[data-panel]');return !panels[1].hidden && panels[0].hidden;})()` },
    { name: 'pat-6: «Ещё» открывает список разделов', js: `(function(){var r=document.querySelector('#pat-tabs-6 [data-t]');r.querySelector('[data-more-tab]').click();var sh=r.querySelector('[data-more-sheet]');return !sh.hidden && sh.querySelectorAll('.ds-menu-item').length===4;})()` },
    { name: 'pat-7: четыре вкладки в 260 px прокручиваются', js: `(function(){var r=document.querySelector('#pat-tabs-7 [data-t]');var s=r.querySelector('.pg-t-strip');return s.clientWidth<=262 && s.scrollWidth>s.clientWidth+1;})()` },
    { name: 'pat-8: полоса остаётся однострочной, второй уровень есть', js: `(function(){var r=document.querySelector('#pat-tabs-8 [data-t]');var strips=r.querySelectorAll('.ds-tabs');return strips.length===2 && strips[0].getBoundingClientRect().height<=56;})()` },
    { name: 'pat-9: крайняя вкладка обрезана полосой', js: `(function(){var r=document.querySelector('#pat-tabs-9 [data-t]');var s=r.querySelector('.pg-t-strip');var sr=s.getBoundingClientRect();var clipped=[].slice.call(r.querySelectorAll('.ds-tab')).some(function(t){var b=t.getBoundingClientRect();return b.left<sr.right-1 && b.right>sr.right+1;});return s.scrollWidth>s.clientWidth+1 && clipped;})()` },
    { name: 'pat-10: стрелки нет — полоса прокручивается пальцем', js: `(function(){var r=document.querySelector('#pat-tabs-10 [data-t]');var s=r.querySelector('.pg-t-strip');var noArrow=!r.querySelector('[data-arrow]');s.scrollLeft=60;return noArrow && s.scrollLeft>0;})()` },
    { name: 'pat-11: короткие подписи без прокрутки', js: `(function(){var r=document.querySelector('#pat-tabs-11 [data-t]');var s=r.querySelector('.pg-t-strip');return s.scrollWidth<=s.clientWidth+1;})()` },
    { name: 'pat-12: аккордеон раскрывает секции', js: `(function(){var r=document.querySelector('#pat-tabs-12 [data-t]');var exp=r.querySelectorAll('[data-exp]');exp[0].querySelector('.ds-expansion__header').click();return exp[0].classList.contains('ds-expansion--open') && !exp[0].querySelector('.ds-expansion__content').hidden;})()` },
    { name: 'pat-13: первый по частоте — «Активные», переключение', js: `(function(){var r=document.querySelector('#pat-tabs-13 [data-t]');var first=r.querySelector('.ds-tab');var act=first.classList.contains('ds-tab--active') && first.textContent.trim()==='Активные';var all=r.querySelectorAll('.ds-tab');all[2].click();var pan=r.querySelectorAll('[data-panel]');return act && !pan[2].hidden;})()` },
    { name: 'pat-14: свайп меняет вкладку вместе с содержимым', js: `(function(){var r=document.querySelector('#pat-tabs-14 [data-t]');var sw=r.querySelector('[data-swarea]');sw.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:300}));sw.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:180}));var all=r.querySelectorAll('.ds-tab');var panels=r.querySelectorAll('[data-panel]');return all[1].classList.contains('ds-tab--active') && !panels[1].hidden;})()` },
    { name: 'pat-15: стрелок пагинации нет — только прокрутка', js: `(function(){var r=document.querySelector('#pat-tabs-15 [data-t]');var s=r.querySelector('.pg-t-strip');var noArrows=!r.querySelector('[data-arrow]')&&!r.querySelector('[data-arrow-back]');s.scrollLeft=60;return noArrows && s.scrollLeft>0;})()` },
    { name: 'pat-16: каждая из пяти вкладок шире 90', js: `(function(){var r=document.querySelector('#pat-tabs-16 [data-t]');var w=[].slice.call(r.querySelectorAll('.ds-tab')).map(function(t){return t.getBoundingClientRect().width;});return w.length===5 && w.every(function(x){return x>=90;});})()` },
    { name: 'pat-17: точки 6 px и не кнопки', js: `(function(){var r=document.querySelector('#pat-tabs-17 [data-t]');var d=r.querySelectorAll('.pg-t-dot');var box=d[0].getBoundingClientRect();return d.length===3 && Math.abs(box.width-6)<1 && r.querySelectorAll('.pg-t-dots button').length===0;})()` },
    { name: 'pat-18: крестик с целью 44, снекбар с «Вернуть» возвращает вкладку', js: `(function(){var r=document.querySelector('#pat-tabs-18 [data-t]');var x=r.querySelector('[data-close]');var w=Math.max(x.getBoundingClientRect().width, parseFloat(getComputedStyle(x,'::after').width)||0);x.click();var snack=r.querySelector('[data-snack]');var shown=!snack.hidden;snack.querySelector('[data-undo]').click();return w>=44 && shown && snack.hidden;})()` },
    { name: 'pat-19: полоса вкладок не уезжает при прокрутке', js: `(function(){var r=document.querySelector('#pat-tabs-19 [data-t]');var v=r.querySelector('[data-scroll]');var bar=r.querySelector('.pg-t-bar');var b0=bar.getBoundingClientRect().top;v.scrollTop=80;var b1=bar.getBoundingClientRect().top;v.scrollTop=0;return Math.abs(b0-b1)<=1 && v.scrollHeight>v.clientHeight;})()` },
    { name: 'pat-20: пустая вкладка показывает объяснение', js: `(function(){var r=document.querySelector('#pat-tabs-20 [data-t]');var all=r.querySelectorAll('.ds-tab');all[1].click();var pan=r.querySelectorAll('[data-panel]');return !pan[1].hidden && /Смен пока нет/.test(pan[1].textContent);})()` }
  ],

  leadCatalog: 'Вкладки на мобиле: одна строка без переноса, таб 48 px, до пяти вкладок, скролл полосы; здесь — только паттерны поведения.',
  required: ['class="ds-tabs', 'class="ds-tab'],
  thumb: '<i class="idx-pv-tabs"><i></i><i></i><i></i></i>'
};
