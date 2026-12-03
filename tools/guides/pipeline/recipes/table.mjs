// Рецепт Table: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-table-*),
// плюс живая порция «Показать ещё 20» в паттерне пагинации.
import { labDemo, labHead, thumbOf } from './_lab.mjs';

const HINT_FOOT = '<p class="pg-pat__hint">Живой пример: пустое состояние объясняется текстом в футере таблицы.</p>';
const HINT_MORE = '<p class="pg-pat__hint">Живой пример: «Показать ещё 20» увеличивает счётчик показанных записей.</p>';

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

  lead: 'Таблица на телефоне: шапка 56 px и строка данных 52 px по MD3, ячейки с паддингами 16 px, не больше двух-трёх колонок. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и один из них живой — «Показать ещё 20» увеличивает счётчик.',

  headExtra: labHead,

  css: `
  /* Компонентный футер в выгрузке шириной 980: на телефоне тянется по таблице. */
  .pg-pat__phone .ds-table-footer { width: 100%; }
  `,

  demo(p) {
    const body = p.body || '';
    let h = footerContent(labDemo(p));
    let hint = '';
    if (/ds-table-footer/.test(body)) hint += HINT_FOOT;
    if (/Показать ещё 20/.test(body)) hint += HINT_MORE;
    return h + hint;
  },

  script: `
(function () {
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
    { name: 'pat-0: шапка 56 px, строка данных 52 px', js: `(function(){var r=document.querySelector('#pat-table-0');var h=r.querySelector('.ds-table-header-cell').getBoundingClientRect().height;var c=r.querySelector('.ds-table-content-cell').getBoundingClientRect().height;return Math.round(h)===56&&Math.round(c)===52;})()` },
    { name: 'pat-0: паддинг ячейки 16 px по бокам', js: `(function(){var r=document.querySelector('#pat-table-0');var h=r.querySelector('.ds-table-header-cell');var c=r.querySelector('.ds-table-content-cell');return getComputedStyle(h).paddingLeft==='16px'&&getComputedStyle(h).paddingRight==='16px'&&getComputedStyle(c).paddingLeft==='16px'&&getComputedStyle(c).paddingRight==='16px';})()` },
    { name: 'pat-0: две колонки и две строки данных', js: `(function(){var r=document.querySelector('#pat-table-0');return r.querySelectorAll('.ds-table-header-cell').length===2&&r.querySelectorAll('.ds-table-content-cell').length===4;})()` },
    { name: 'pat-2: длинное значение переносится внутри ячейки', js: `(function(){var r=document.querySelector('#pat-table-2');var lbl=r.querySelector('.ds-table-content-cell__label');var cell=lbl.closest('.ds-table-content-cell');return getComputedStyle(lbl).whiteSpace==='normal'&&Math.round(cell.getBoundingClientRect().height)>52;})()` },
    { name: 'pat-4: пустое состояние — текстом в футере с паддингом контейнера', js: `(function(){var r=document.querySelector('#pat-table-4');var f=r.querySelector('.ds-table-footer');var c=f.querySelector('.ds-table-footer__content');var ph=r.querySelector('.pg-pat__phone')||r;return /Нет заказов за сегодня/.test(f.textContent)&&Math.round(f.getBoundingClientRect().width)<=Math.round(ph.getBoundingClientRect().width)+1&&getComputedStyle(c).paddingLeft==='32px';})()` },
    { name: 'pat-5: числа выровнены вправо, колонок три', js: `(function(){var r=document.querySelector('#pat-table-5');var right=[].filter.call(r.querySelectorAll('.ds-table-content-cell__label'),function(x){return getComputedStyle(x).textAlign==='right';});return r.querySelectorAll('.ds-table-header-cell').length===3&&right.length===2;})()` },
    { name: 'pat-21: «Показать ещё 20» двигает счётчик', js: `(function(){var r=document.querySelector('#pat-table-21');var label=r.querySelector('.ds-table-footer__label');var before=label.textContent;r.querySelector('.ds-btn').click();var ok=before==='Показано 40 из 333'&&label.textContent==='Показано 60 из 333';label.textContent=before;return ok;})()` },
    { name: 'pat-23: в строке одно действие текстом и «⋯», а не четыре иконки', js: `(function(){var r=document.querySelector('#pat-table-23');var cell=r.querySelectorAll('.ds-table-content-cell')[1];return cell.querySelectorAll('.ds-btn').length===1&&cell.querySelectorAll('.ds-btn-icon').length===1&&/Открыть/.test(cell.textContent);})()` }
  ],

  leadCatalog: 'Таблица на мобиле: шапка 56, строка 52, ячейки 16, две-три колонки и футер с пустым состоянием.',
  required: ['ds-table-header-cell', 'ds-table-content-cell', 'ds-table-footer'],
  thumb: thumbOf('Table_DS')
};
