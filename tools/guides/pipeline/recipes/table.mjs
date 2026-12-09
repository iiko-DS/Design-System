// Рецепт Table: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-table-*),
// плюс живая порция «Показать ещё 20» в паттерне пагинации.
import { labDemo, labHead, thumbOf } from './_lab.mjs';

const HINT_FOOT = '<p class="pg-pat__hint">Живой пример: пустое состояние объясняется текстом в футере таблицы.</p>';
const HINT_MORE = '<p class="pg-pat__hint">Живой пример: «Показать ещё» увеличивает счётчик показанных записей.</p>';

// В лабе подпись футера лежит прямо в .ds-table-footer, без контейнера
// .ds-table-footer__content (его паддинги 12/32 и есть обвязка футера в ДС).
// Возвращаем контейнер компонента (R88: правда у ДС).
function footerContent(h) {
  return h.replace(
    /<div class="ds-table-footer"><span class="ds-table-footer__label">([\s\S]*?)<\/span><\/div>/g,
    '<div class="ds-table-footer"><div class="ds-table-footer__content"><span class="ds-table-footer__label">$1</span></div></div>'
  );
}

export default {
  slug: 'table',
  name: 'Table',
  folder: 'Table_DS',

  lead: 'Таблица на телефоне повторяет десктопную: строки и ячейки не увеличиваются, колонок не больше двух-трёх. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и один из них живой — «Показать ещё» увеличивает счётчик.',

  headExtra: labHead,

  css: `
  /* Компонентный футер в выгрузке шириной 980: на телефоне тянется по таблице. */
  .pg-pat__phone .ds-table-footer { width: 100%; }
  `,

  demo(p) {
    const body = p.body || '';
    /* R96: в примере должно быть то, о чём говорит заголовок и «Что делать нам». */
    if (p.id === 'pat-table-3' || p.id === 'pat-table-10') {
      // «Карточки и раскрытие вместо таблицы»: карточка с главным значением справа,
      // детали — в раскрытии строки (то же и для «Поворот телефона — крайняя мера»).
      const card = (t, sum, details) => `<div class="ds-card ds-card--outlined">` +
        `<div class="ds-card__header"><div class="ds-card__title">${t}</div><div class="ds-card__label-down">${sum}</div></div>` +
        `<details><summary class="ds-card__footer__action">Состав и модификаторы</summary>` +
        `<div class="ds-card__content"><span class="ds-card__label-up">${details}</span></div></details>` +
        `</div>`;
      return `<div class="pg-pat__phone"><div class="pat__panel" style="display:flex;flex-direction:column;gap:8px">` +
        card('Пицца «Маргарита»', '1 180 ₽', '2 шт · сыр, пепперони, томаты') +
        card('Паста «Карбонара»', '740 ₽', '1 шт · без лука') +
        `</div></div>`;
    }
    if (p.id === 'pat-table-5') {
      // «Доступность таблицы на телефоне»: caption, scope у заголовков и чекбокс строки.
      return `<div class="pg-pat__phone"><div class="pat__panel"><table class="ds-table" style="width:100%">` +
        `<caption class="ds-table-footer__label" style="text-align:left;padding:4px 8px">Заказы за смену</caption>` +
        `<thead><tr>` +
        `<th class="ds-table-header-cell" scope="col"><span class="ds-table-header-cell__label">Выбор</span></th>` +
        `<th class="ds-table-header-cell" scope="col"><span class="ds-table-header-cell__label">Блюдо</span></th>` +
        `<th class="ds-table-header-cell" scope="col"><span class="ds-table-header-cell__label">Сумма</span></th>` +
        `</tr></thead><tbody>` +
        `<tr><td class="ds-table-content-cell"><label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox" checked><span class="ds-checkbox__box"></span></label></td>` +
        `<td class="ds-table-content-cell"><span class="ds-table-content-cell__label">Пицца «Маргарита»</span></td>` +
        `<td class="ds-table-content-cell"><span class="ds-table-content-cell__label" style="text-align:right">1 180 ₽</span></td></tr>` +
        `<tr><td class="ds-table-content-cell"><label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox"><span class="ds-checkbox__box"></span></label></td>` +
        `<td class="ds-table-content-cell"><span class="ds-table-content-cell__label">Паста «Карбонара»</span></td>` +
        `<td class="ds-table-content-cell"><span class="ds-table-content-cell__label" style="text-align:right">740 ₽</span></td></tr>` +
        `</tbody></table></div></div>`;
    }
    if (p.id === 'pat-table-23') {
      // «Действия в строке»: одно действие текстом + «⋯», действия — в шторке, удаление в конце.
      return `<div class="pg-pat__phone"><div class="pat__panel">` +
        `<div class="ds-table-content-row" style="display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--ds-color-stroke-default,#e0e0e0)">` +
        `<div class="ds-table-content-cell" style="flex:1"><span class="ds-table-content-cell__label">Пицца «Маргарита»</span></div>` +
        `<div class="ds-table-content-cell"><button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" type="button"><span class="ds-btn__label">Открыть</span></button></div>` +
        `<div class="ds-table-content-cell"><button class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text" type="button" data-row-more aria-label="Ещё действия"><span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons i-more_horiz" data-ds-icon="1" aria-hidden="true"></span></span></span></button></div>` +
        `</div>` +
        `<div class="ds-menu-container" data-row-sheet hidden><div class="ds-menu-container__content">` +
        `<div class="ds-menu-item"><span class="ds-menu-item__text">Открыть заказ</span></div>` +
        `<div class="ds-menu-item"><span class="ds-menu-item__text">Изменить состав</span></div>` +
        `<div class="ds-menu-item"><span class="ds-menu-item__text" style="color:var(--ds-color-text-negative,#FF5252)">Удалить заказ</span></div>` +
        `</div></div>` +
        `</div></div>`;
    }
    let h = footerContent(labDemo(p));
    let hint = '';
    if (/ds-table-footer/.test(body)) hint += HINT_FOOT;
    if (/Показать ещё 20/.test(body)) hint += HINT_MORE;
    return h + hint;
  },

  script: `
(function () {
  /* pat-23: «⋯» открывает шторку действий строки. */
  var more = document.querySelector('#pat-table-23 [data-row-more]');
  if (more) {
    var sheet = document.querySelector('#pat-table-23 [data-row-sheet]');
    more.addEventListener('click', function () { sheet.hidden = !sheet.hidden; });
  }
  var card = document.querySelector('#pat-table-21');
  if (!card) return;
  var btn = card.querySelector('.ds-btn');
  var label = card.querySelector('.ds-table-footer__label');
  if (!btn || !label) return;
  btn.addEventListener('click', function () {
    var m = label.textContent.match(/Показано ([0-9]+) из ([0-9]+)/);
    if (!m) return;
    var n = Math.min(Number(m[2]), Number(m[1]) + 20);
    label.textContent = 'Показано ' + n + ' из ' + m[2];
  });
})();
`,

  checks: [
    { name: 'pat-0: шапка 36 px, строка данных 36 px', js: `(function(){var r=document.querySelector('#pat-table-0');var h=r.querySelector('.ds-table-header-cell').getBoundingClientRect().height;var c=r.querySelector('.ds-table-content-cell').getBoundingClientRect().height;return Math.round(h)===36&&Math.round(c)===36;})()` },
    { name: 'pat-0: паддинг ячейки 8 px по бокам', js: `(function(){var r=document.querySelector('#pat-table-0');var h=r.querySelector('.ds-table-header-cell');var c=r.querySelector('.ds-table-content-cell');return getComputedStyle(h).paddingLeft==='8px'&&getComputedStyle(h).paddingRight==='8px'&&getComputedStyle(c).paddingLeft==='8px'&&getComputedStyle(c).paddingRight==='8px';})()` },
    { name: 'pat-0: две колонки и две строки данных', js: `(function(){var r=document.querySelector('#pat-table-0');return r.querySelectorAll('.ds-table-header-cell').length===2&&r.querySelectorAll('.ds-table-content-cell').length===4;})()` },
    { name: 'pat-2: длинное значение переносится внутри ячейки', js: `(function(){var r=document.querySelector('#pat-table-2');var lbl=r.querySelector('.ds-table-content-cell__label');var cell=lbl.closest('.ds-table-content-cell');return getComputedStyle(lbl).whiteSpace==='normal'&&Math.round(cell.getBoundingClientRect().height)>52;})()` },
    { name: 'pat-4: пустое состояние — текстом в футере с паддингом контейнера', js: `(function(){var r=document.querySelector('#pat-table-4');var f=r.querySelector('.ds-table-footer');var c=f.querySelector('.ds-table-footer__content');var ph=r.querySelector('.pg-pat__phone')||r;return /Нет заказов за сегодня/.test(f.textContent)&&Math.round(f.getBoundingClientRect().width)<=Math.round(ph.getBoundingClientRect().width)+1&&getComputedStyle(c).paddingLeft==='32px';})()` },
    { name: 'pat-5: числа выровнены вправо, колонок три', js: `(function(){var r=document.querySelector('#pat-table-5');var right=[].filter.call(r.querySelectorAll('.ds-table-content-cell__label'),function(x){return getComputedStyle(x).textAlign==='right';});return r.querySelectorAll('.ds-table-header-cell').length===3&&right.length===2;})()` },
    { name: 'pat-21: «Показать ещё 20» двигает счётчик', js: `(function(){var r=document.querySelector('#pat-table-21');var label=r.querySelector('.ds-table-footer__label');var before=label.textContent;r.querySelector('.ds-btn').click();var ok=before==='Показано 40 из 333'&&label.textContent==='Показано 60 из 333';label.textContent=before;return ok;})()` },
    { name: 'pat-23: действия строки — «Открыть» и «⋯», без четырёх иконок', js: `(function(){var r=document.querySelector('#pat-table-23');var btns=r.querySelectorAll('.ds-btn');var icons=r.querySelectorAll('.ds-btn-icon');return btns.length===1&&icons.length===1&&/Открыть/.test(btns[0].textContent)&&!!icons[0].querySelector('.i-more_horiz');})()` },
    { name: 'pat-23: «⋯» открывает шторку действий, удаление последним', js: `(function(){var r=document.querySelector('#pat-table-23');var b=r.querySelector('[data-row-more]');var s=r.querySelector('[data-row-sheet]');var before=s.hidden;b.click();var items=s.querySelectorAll('.ds-menu-item');var ok=before&&!s.hidden&&items.length===3&&/Удалить/.test(items[2].textContent);b.click();return ok;})()` },
    { name: 'pat-3: карточка с деталями в раскрытии', js: `(function(){var r=document.querySelector('#pat-table-3');var cards=r.querySelectorAll('.ds-card');var d=r.querySelector('details');return cards.length===2&&!!d&&/Состав/.test(d.textContent);})()` },
    { name: 'pat-5: caption, scope и чекбокс строки', js: `(function(){var r=document.querySelector('#pat-table-5');var cap=r.querySelector('caption');var ths=r.querySelectorAll('th[scope="col"]');return !!cap&&ths.length===3&&r.querySelectorAll('.ds-checkbox__input').length===2;})()` }
  ],

  leadCatalog: 'Таблица на мобиле: шапка 56, строка 52, ячейки 16, две-три колонки и футер с пустым состоянием.',
  required: ['ds-table-header-cell', 'ds-table-content-cell', 'ds-table-footer'],
  thumb: thumbOf('Table_DS')
};
