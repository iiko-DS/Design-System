// Рецепт Chips: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-chips-*),
// плюс живой выбор чипа, снятие фильтра крестиком и «Сбросить» в шторке фильтров.
import { labDemo, labHead, ibase, thumbOf } from './_lab.mjs';

const HINT_CHIP = '<p class="pg-pat__hint">Живой пример: тап по чипу включает и выключает фильтр.</p>';
const HINT_CLOSE = '<p class="pg-pat__hint">Живой пример: крестик снимает фильтр.</p>';
const HINT_RESET = '<p class="pg-pat__hint">Живой пример: «Сбросить» снимает все выбранные фильтры.</p>';

// В лабе M-кнопки местами без размера: на мобиле работает только ds-btn--m.
function mobileButtons(h) {
  return h.replace(/class="([^"]+)"/g, (m, cls) => {
    const t = cls.split(/\s+/);
    if (t.includes('ds-btn') && !t.some((x) => /^ds-btn--(m|s|xs)$/.test(x))) t.push('ds-btn--m');
    return 'class="' + t.join(' ') + '"';
  });
}

// ── Шторка фильтров (R89: текст паттерна описывает шторку — значит она должна быть видна) ──
const FILTERS = ['Сыр', 'Соус', 'Приправа', 'Без лука', 'Острая нота', 'Гриль'];
const chip = (t, filled) => `<div class="ds-chips ${filled ? 'ds-chips--filled' : 'ds-chips--outlined'}">${filled ? '<span class="ds-chips__icon"><span class="material-icons i-check" data-ds-icon="1" aria-hidden="true"></span></span>' : ''}<span class="ds-chips__label">${t}</span></div>`;

// Строка фильтров: одна строка, прокручивается вбок («одной строкой с горизонтальной прокруткой»),
// «Ещё» последним чипом — виден частично, чтобы прокрутка читалась.
function chipsRow() {
  return `<div class="pat__panel"><div class="pat__phone pat__phone-row" style="min-height:48px;overflow-x:auto">` +
    `<div class="ds-chips-group" style="flex-wrap:nowrap;gap:8px">` +
    chip('Сыр', false) + chip('Соус', false) + chip('Приправа', false) + chip('Без лука', false) +
    chip('Острая нота', false) + chip('Гриль', false) +
    `<div class="ds-chips ds-chips--outlined" data-sheet-open role="button" tabindex="0" aria-haspopup="dialog">` +
    `<span class="ds-chips__icon"><span class="material-icons i-tune" data-ds-icon="1" aria-hidden="true"></span></span>` +
    `<span class="ds-chips__label">Ещё</span></div>` +
    `</div></div></div>`;
}

// Шторка: затемнение экрана сверху + панель снизу (скругление, грабер, заголовок «Фильтры»).
function sheetInner(active) {
  return `<div class="pg-sheet__scrim" aria-hidden="true"></div>` +
    `<div class="pg-sheet__panel">` +
    `<span class="pg-sheet__grab" aria-hidden="true"></span>` +
    `<p class="pg-sheet__title">Фильтры</p>` +
    `<div class="pg-sheet__active ds-chips-group" style="flex-wrap:wrap;gap:4px">${(active || []).map((t) => chip(t, true)).join('')}</div>` +
    `<div class="ds-chips-group" style="flex-wrap:wrap;gap:8px">${FILTERS.map((t) => chip(t, (active || []).indexOf(t) >= 0)).join('')}</div>` +
    `<div class="pg-sheet__actions">` +
    `<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" type="button" data-sheet-apply><span class="ds-btn__label">Найти</span></button>` +
    `<button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" type="button" data-sheet-reset><span class="ds-btn__label">Сбросить</span></button>` +
    `</div></div>`;
}
function sheet(active) {
  return `<div class="pg-sheet" role="dialog" aria-modal="true" aria-label="Фильтры">${sheetInner(active)}</div>`;
}

export default {
  slug: 'chips',
  name: 'Chips',
  folder: 'Chips_DS',

  lead: 'Чип на телефоне остаётся компактным, а цель нажатия вокруг него — не меньше тач-минимума; набор в одну строку прокручивается вбок. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и живые — тап выбирает чип, крестик снимает фильтр.',

  headExtra: labHead,

  css: `
  /* flex-item не сжимался ниже содержимого — телефон лабы выезжал за 343 px */
  .pg-pat__phone .pat__phone { min-width: 0; }
  /* R89: набор в одну строку реально прокручивается (группа по содержимому, а не по ширине родителя) */
  .pg-pat__phone .pat__phone-row { scrollbar-width: none; }
  .pg-pat__phone .pat__phone-row::-webkit-scrollbar { height: 0; }
  .pg-pat__phone .pat__phone-row .ds-chips-group { flex: 0 0 auto; min-width: max-content; }
  /* R89: шторка фильтров — тёмная подложка экрана, панель снизу со скруглением, грабером и заголовком */
  .pg-sheet { position: relative; display: flex; flex-direction: column; width: 100%; border-radius: 12px; overflow: hidden; }
  .pg-sheet[hidden] { display: none; }
  .pg-sheet__scrim { height: 40px; background: rgba(0, 0, 0, 0.32); }
  .pg-sheet__panel { display: flex; flex-direction: column; gap: 8px; margin-top: -12px; padding: 8px 12px 12px; border-radius: 16px 16px 0 0; background: #fff; box-shadow: 0 -1px 0 var(--ds-color-stroke-default, #e0e0e0); }
  .pg-sheet__grab { width: 32px; height: 4px; margin: 0 auto; border-radius: 999px; background: var(--ds-color-brand-neutral-light, #e0e0e0); }
  .pg-sheet__title { margin: 0; font-size: 16px; line-height: 24px; font-weight: 500; color: var(--ds-color-text-primary, #333333); }
  .pg-sheet__active { min-height: 0; }
  .pg-sheet__actions { display: flex; flex-direction: column; gap: 8px; }
  .pg-sheet__actions .ds-btn { width: 100%; }
  .ds-chips[role="button"] { cursor: pointer; }
  `,

  demo(p) {
    const body = p.body || '';
    // R89: две карточки про шторку — разметка с узнаваемой шторкой (текст паттерна дословный)
    if (p.id === 'pat-chips-1') {
      return `<div class="pg-pat__phone">${chipsRow()}<div class="pg-sheet" role="dialog" aria-modal="true" aria-label="Фильтры" data-sheet hidden>${sheetInner(['Сыр'])}</div></div>` +
        `<p class="pg-pat__hint">Живой пример: строка прокручивается вбок, «Ещё» открывает шторку со всеми фильтрами.</p>`;
    }
    if (p.id === 'pat-chips-2') {
      return `<div class="pg-pat__phone">${sheet(['Сыр', 'Приправа', 'Острая нота'])}</div>` +
        `<p class="pg-pat__hint">Живой пример: тап по чипу включает и выключает фильтр, «Сбросить» снимает все.</p>`;
    }
    /* R96: «Что делать нам» — фильтры собираются пакетно, список перестраивается кнопкой.
       Значит в примере должны быть и помеченные чипы, и кнопка «Показать N», и сам список. */
    if (p.id === 'pat-chips-15') {
      return `<div class="pg-pat__phone"><div class="pat__panel">` +
        `<div class="ds-chips-group" style="gap:8px;flex-wrap:wrap">` +
          `<div class="ds-chips ds-chips--filled" role="button" tabindex="0"><span class="ds-chips__icon"><span class="material-icons i-check" data-ds-icon="1" aria-hidden="true"></span></span><span class="ds-chips__label">Сыр</span></div>` +
          `<div class="ds-chips ds-chips--outlined" role="button" tabindex="0"><span class="ds-chips__label">Соус</span></div>` +
          `<div class="ds-chips ds-chips--outlined" role="button" tabindex="0"><span class="ds-chips__label">Острое</span></div>` +
        `</div>` +
        `<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" type="button" data-show><span class="ds-btn__label">Показать 12</span></button>` +
        `<div class="ds-list-container" data-result>` +
          `<div class="ds-list-item"><span class="ds-list-item__text">Пицца «Маргарита»</span></div>` +
          `<div class="ds-list-item"><span class="ds-list-item__text">Паста «Карбонара»</span></div>` +
        `</div>` +
      `</div></div>` +
      `<p class="pg-pat__hint">Живой пример: тапы по чипам только помечают фильтры — список ниже не перестраивается, пока не нажать «Показать N».</p>`;
    }
    let h = mobileButtons(labDemo(p));
    let hint = '';
    if (/ds-chips__close/.test(body)) hint += HINT_CLOSE;
    else if (/class="ds-chips /.test(body)) hint += HINT_CHIP;
    if (/Сбросить/.test(body)) hint += HINT_RESET;
    return h + hint;
  },

  script: ibase + `
(function () {
  var D = window.__demo;
  /* Чип-фильтр: тап включает/выключает выбранное состояние (filled + check из ДС). */
  D.on(document, '.pat__panel .ds-chips', 'click', function (el, e) {
    if (e.target.closest('.ds-chips__close')) return;
    if (el.classList.contains('ds-chips--disabled')) return;
    var on = el.classList.toggle('ds-chips--filled');
    var icon = el.querySelector('.ds-chips__icon');
    if (on && !icon) {
      var box = document.createElement('span');
      box.className = 'ds-chips__icon';
      var ic = document.createElement('span');
      ic.className = 'material-icons';
      ic.textContent = 'check';
      box.appendChild(ic);
      el.insertBefore(box, el.firstChild);
    } else if (!on && icon) {
      icon.remove();
    }
  });
  /* R96 / pat-chips-15: список перестраивается только кнопкой «Показать N», а не тапом по чипу. */
  D.on(document, '.pat__panel [data-show]', 'click', function (btn) {
    var panel = btn.closest('.pat__panel');
    var list = panel && panel.querySelector('[data-result]');
    if (!list) return;
    var on = panel.querySelectorAll('.ds-chips--filled').length;
    var items = ['Пицца «Маргарита»', 'Паста «Карбонара»', 'Салат «Цезарь»', 'Суп «Том Ям»'];
    list.innerHTML = items.slice(0, Math.max(1, Math.min(items.length, on + 1))).map(function (t) {
      return '<div class="ds-list-item"><span class="ds-list-item__text">' + t + '</span></div>';
    }).join('');
    btn.querySelector('.ds-btn__label').textContent = 'Показать ' + (on + 1) * 6;
  });
  /* Крестик: снимаем ровно этот чип, тап по телу чипа не удаляет. */
  D.on(document, '.pat__panel .ds-chips__close', 'click', function (el, e) {
    e.stopPropagation();
    var chip = el.closest('.ds-chips');
    if (chip) chip.remove();
  });
  /* «Сбросить» в шторке фильтров снимает все выбранные чипы. */
  var resetCard = document.querySelector('#pat-chips-16');
  if (resetCard) {
    var reset = [].filter.call(resetCard.querySelectorAll('.ds-btn'), function (b) {
      return /Сбросить/.test(b.textContent);
    })[0];
    if (reset) reset.addEventListener('click', function () {
      [].forEach.call(resetCard.querySelectorAll('.ds-chips'), function (c) {
        c.classList.remove('ds-chips--filled');
      });
    });
  }
  /* R89: строка активных фильтров над списком — дублирует выбранные чипы шторки. */
  function syncActive(chipEl) {
    var sheetEl = chipEl.closest('.pg-sheet');
    if (!sheetEl) return;
    var act = sheetEl.querySelector('.pg-sheet__active');
    if (!act) return;
    act.innerHTML = '';
    [].forEach.call(sheetEl.querySelectorAll('.ds-chips-group:not(.pg-sheet__active) .ds-chips'), function (c) {
      if (!c.classList.contains('ds-chips--filled')) return;
      act.appendChild(c.cloneNode(true));
    });
  }
  [].forEach.call(document.querySelectorAll('.pg-sheet'), function (sheetEl) {
    [].forEach.call(sheetEl.querySelectorAll('.ds-chips-group:not(.pg-sheet__active) .ds-chips'), function (c) {
      c.addEventListener('click', function () { syncActive(c); });
    });
  });
  /* R89: «Ещё» открывает шторку фильтров, «Найти» — закрывает, «Сбросить» — снимает все фильтры. */
  D.on(document, '[data-sheet-open]', 'click', function (el, e) {
    e.preventDefault();
    var a = el.closest('.pg-pat');
    var s = a && a.querySelector('[data-sheet]');
    if (s) s.hidden = false;
  });
  D.on(document, '[data-sheet-apply]', 'click', function (el) {
    var s = el.closest('[data-sheet]');
    if (s) s.hidden = true;
  });
  D.on(document, '[data-sheet-reset]', 'click', function (el) {
    var root = el.closest('.pg-sheet');
    if (!root) return;
    [].forEach.call(root.querySelectorAll('.ds-chips-group:not(.pg-sheet__active) .ds-chips'), function (c) {
      c.classList.remove('ds-chips--filled');
      var ic = c.querySelector('.ds-chips__icon');
      if (ic) ic.remove();
    });
    var act = root.querySelector('.pg-sheet__active');
    if (act) act.innerHTML = '';
  });
})();
`,

  checks: [
    { name: 'pat-15: список перестраивается по кнопке, а не по тапу', js: `(function(){var r=document.querySelector('#pat-chips-15');var list=r.querySelector('[data-result]');var hadFilled=r.querySelectorAll('.ds-chips--filled').length>0;var before=list.innerHTML;r.querySelector('.ds-chips').click();var afterTap=list.innerHTML;r.querySelector('[data-show]').click();var afterBtn=list.innerHTML;return !!list&&hadFilled&&before===afterTap&&afterBtn!==before;})()` },
    { name: 'pat-0: чип 32 px, подпись 14/20', js: `(function(){var r=document.querySelector('#pat-chips-0 .ds-chips');var lbl=getComputedStyle(r.querySelector('.ds-chips__label'));return Math.round(r.getBoundingClientRect().height)===32&&lbl.fontSize==='14px'&&lbl.lineHeight==='20px';})()` },
    { name: 'pat-0: цель нажатия вокруг чипа — слой 44 x 44', js: `(function(){var r=document.querySelector('#pat-chips-0 .ds-chips');var a=getComputedStyle(r,'::after');return a.minWidth==='44px'&&a.minHeight==='44px'&&a.position==='absolute';})()` },
    { name: 'pat-6: зазор между чипами 8 px', js: `(function(){var g=document.querySelector('#pat-chips-6 .ds-chips-group');return getComputedStyle(g).gap==='8px'&&g.querySelectorAll('.ds-chips').length===3;})()` },
    { name: 'pat-1: набор — одна строка с горизонтальной прокруткой', js: `(function(){var g=document.querySelector('#pat-chips-1 .ds-chips-group');var cs=getComputedStyle(g);return cs.flexWrap==='nowrap'&&cs.overflowX==='auto';})()` },
    { name: 'pat-1: строка реально прокручивается (scrollWidth > клиента)', js: `(function(){var row=document.querySelector('#pat-chips-1 .pat__phone-row');return row.scrollWidth > row.clientWidth + 1;})()` },
    { name: 'pat-1: «Ещё» открывает шторку фильтров', js: `(function(){var a=document.querySelector('#pat-chips-1');var open=a.querySelector('[data-sheet-open]');var s=a.querySelector('[data-sheet]');if(!open||!s)return false;var wasHidden=s.hidden;open.click();var shown=!s.hidden;s.hidden=true;return wasHidden&&shown;})()` },
    { name: 'pat-2: шторка видна как шторка — подложка, панель снизу, грабер, заголовок, активные фильтры', js: `(function(){var a=document.querySelector('#pat-chips-2');return !!a.querySelector('.pg-sheet__scrim')&&!!a.querySelector('.pg-sheet__panel')&&!!a.querySelector('.pg-sheet__grab')&&/Фильтры/.test(a.querySelector('.pg-sheet__title').textContent)&&a.querySelectorAll('.pg-sheet__active .ds-chips').length>0;})()` },
    { name: 'pat-2: «Сбросить» снимает выбранные фильтры', js: `(function(){var a=document.querySelector('#pat-chips-2');var before=a.querySelectorAll('.pg-sheet .ds-chips--filled').length;var btn=a.querySelector('[data-sheet-reset]');if(!btn)return false;btn.click();var after=a.querySelectorAll('.pg-sheet .ds-chips--filled').length;return before>0&&after===0;})()` },
    { name: 'pat-4: выбранный чип с галочкой, недоступный — 32 px и без нажатия', js: `(function(){var r=document.querySelector('#pat-chips-4');var filled=r.querySelector('.ds-chips--filled');var dis=r.querySelector('.ds-chips--disabled');return !!filled.querySelector('.i-check')&&Math.round(dis.getBoundingClientRect().height)===32&&getComputedStyle(dis).pointerEvents==='none';})()` },
    { name: 'pat-12: крестик только у выбранного чипа', js: `(function(){var r=document.querySelector('#pat-chips-12');var out=r.querySelector('.ds-chips--outlined');var fil=r.querySelector('.ds-chips--filled');return out.querySelectorAll('.ds-chips__close').length===0&&fil.querySelectorAll('.ds-chips__close').length===1;})()` },
    { name: 'pat-9: длинная подпись — одна строка с многоточием, чип 32 px', js: `(function(){var r=document.querySelector('#pat-chips-9 .ds-chips');var lbl=getComputedStyle(r.querySelector('.ds-chips__label'));return Math.round(r.getBoundingClientRect().height)===32&&lbl.whiteSpace==='nowrap'&&lbl.textOverflow==='ellipsis'&&lbl.overflow==='hidden';})()` },
    { name: 'pat-12: тап выбирает чип, крестик снимает фильтр', js: `(function(){var r=document.querySelector('#pat-chips-12');var g=r.querySelector('.ds-chips-group');var chips=g.querySelectorAll('.ds-chips');var a=chips[0],b=chips[1];a.click();var icon=a.querySelector('.ds-chips__icon');var sel=a.classList.contains('ds-chips--filled')&&!!icon&&/check/.test(icon.textContent);var before=g.querySelectorAll('.ds-chips').length;b.querySelector('.ds-chips__close').click();var removed=g.querySelectorAll('.ds-chips').length===before-1&&!b.isConnected;a.classList.remove('ds-chips--filled');if(icon)icon.remove();if(removed)g.appendChild(b);return sel&&removed;})()` }
  ],

  leadCatalog: 'Чип на мобиле: 32 px и цель 44 px, зазор 8, набор прокручивается вбок, выбор и снятие крестиком.',
  required: ['ds-chips ds-chips--outlined', 'ds-chips__label', 'ds-chips__close'],
  thumb: thumbOf('Chips_DS')
};
