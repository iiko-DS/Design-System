// Рецепт Tree: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-tree-item),
// плюс живой выбор узла и раскрытие ветки тапом по шеврону.
import { labDemo, labHead, ibase, thumbOf } from './_lab.mjs';

const HINT_SELECT = '<p class="pg-pat__hint">Живой пример: тап по узлу выбирает его.</p>';
const HINT_CARET = '<p class="pg-pat__hint">Живой пример: тап по шеврону сворачивает и раскрывает ветку.</p>';

export default {
  slug: 'tree',
  name: 'Tree',
  folder: 'Tree_DS',

  lead: 'Дерево на телефоне: ветки раскрываются на месте, выбранный узел подсвечен постоянно. Ниже — паттерны поведения из лаборатории рекомендаций: примеры живые, тап по узлу выбирает его, тап по шеврону сворачивает ветку.',

  headExtra: labHead,

  css: `
  /* Свёрнутые ветки: атрибут hidden должен побеждать display:flex узла. */
  .pat__panel .ds-tree-item[hidden] { display: none; }
  /* Выбранный узел — акцентная подложка и белый текст (те же токены, что в примере лабы). */
  .pat__panel .ds-tree-item.is-selected { background: var(--ds-color-accent-500, #448aff); color: var(--ds-color-text-inversive, #fff); }
  `,

  demo(p) {
    const body = p.body || '';
    /* R96: в примере должно быть видно то, о чём заголовок и «Что делать нам». */
    const trow = (label, pad, icon, extra) => `<div class="ds-tree-item ds-tree-item--middle" role="treeitem" style="padding-left:${pad}px"${extra || ''}>` +
      `<span class="ds-tree__icon"><span class="material-icons" style="font-size:24px">${icon}</span></span><span>${label}</span></div>`;
    if (p.id === 'pat-tree-4') {
      // «Палец и тач-зона узла»: вся строка — цель, шеврон — своя зона 44.
      return `<div class="pg-pat__phone"><div class="pat__panel"><div style="display:flex;flex-direction:column">` +
        trow('Меню', 11, 'keyboard_arrow_down', ' aria-level="1" aria-expanded="true"') +
        `<span class="tap-zone" style="--tap: 44px;display:block">` + trow('Пицца', 51, 'keyboard_arrow_down', ' aria-level="2" aria-expanded="true"') + `</span>` +
        trow('Маргарита', 91, 'subdirectory_arrow_right', ' aria-level="3"') +
        `</div></div></div>` +
        `<p class="pg-pat__hint">Пунктиром — зона нажатия 44 px: строка узла целиком, а не только текст.</p>`;
    }
    if (p.id === 'pat-tree-5') {
      // «Состояние раскрытия и доступность»: у узлов есть уровень и признак раскрываемости.
      return `<div class="pg-pat__phone"><div class="pat__panel"><div style="display:flex;flex-direction:column" role="tree" aria-label="Меню">` +
        trow('Меню', 11, 'keyboard_arrow_down', ' aria-level="1" aria-expanded="true"') +
        trow('Пицца', 51, 'keyboard_arrow_down', ' aria-level="2" aria-expanded="true"') +
        trow('Маргарита', 91, 'subdirectory_arrow_right', ' aria-level="3"') +
        `</div></div></div>` +
        `<p class="pg-pat__hint">Живой пример: тап по узлу выбирает его; в разметке у каждого узла есть aria-level и aria-expanded.</p>`;
    }
    if (p.id === 'pat-tree-7') {
      // «Раскрытие: тап по всей каре»: у родителя есть скрытые дети — кара их раскрывает.
      return `<div class="pg-pat__phone"><div class="pat__panel"><div style="display:flex;flex-direction:column">` +
        trow('Меню', 11, 'keyboard_arrow_down', ' aria-level="1" aria-expanded="true"') +
        trow('Пицца', 51, 'keyboard_arrow_down', ' aria-level="2" aria-expanded="true"') +
        trow('Маргарита', 91, 'subdirectory_arrow_right', ' aria-level="3" hidden') +
        trow('Карбонара', 91, 'subdirectory_arrow_right', ' aria-level="3" hidden') +
        `</div></div></div>` +
        `<p class="pg-pat__hint">Живой пример: тап по каре «Пицца» раскрывает и сворачивает её позиции, тап по остальной строке — только выбирает узел.</p>`;
    }
    if (p.id === 'pat-tree-2') {
      // «Длинные названия и горизонтальная прокрутка»: длинное название переносится в двух строках.
      return `<div class="pg-pat__phone"><div class="pat__panel"><div style="display:flex;flex-direction:column" role="tree">` +
        trow('Меню', 11, 'keyboard_arrow_down', ' aria-level="1" aria-expanded="true"') +
        trow('Пицца «Маргарита» с томатами черри и моцареллой, 32 см', 51, 'subdirectory_arrow_right', ' aria-level="2"') +
        `</div></div></div>` +
        `<p class="pg-pat__hint">Длинное название переносится внутри узла на две строки — горизонтальной прокрутки нет.</p>`;
    }
    let h = labDemo(p);
    // Иконки expand_more в библиотеке ДС нет (шеврон вниз — keyboard_arrow_down, как на
    // стенде): без замены icons.js прячет иконку и проверка спрайтов падает.
    h = h.replace(/>expand_more</g, '>keyboard_arrow_down<');
    let hint = '';
    if (/ds-tree-item/.test(body)) hint += HINT_SELECT;
    if (/expand_more/.test(body)) hint += HINT_CARET;
    return h + hint;
  },

  script: ibase + `
(function () {
  var D = window.__demo;
  /* Шеврон — раскрытие ветки на месте: сворачиваем/раскрываем строки глубже текущей.
     Выбор узла при этом не срабатывает (тап по шеврону — только раскрытие). */
  D.on(document, '.pat__panel .ds-tree-item .ds-tree__icon', 'click', function (icon, e) {
    e.stopPropagation();
    var item = icon.closest('.ds-tree-item');
    var pad = parseInt(getComputedStyle(item).paddingLeft, 10) || 0;
    var kids = [];
    var sib = item.nextElementSibling;
    while (sib && sib.classList && sib.classList.contains('ds-tree-item')) {
      var sp = parseInt(getComputedStyle(sib).paddingLeft, 10) || 0;
      if (sp <= pad) break;
      kids.push(sib);
      sib = sib.nextElementSibling;
    }
    if (!kids.length) return;
    var show = !!kids[0].hidden;
    kids.forEach(function (k) { k.hidden = !show; });
    var mi = icon.querySelector('.material-icons');
    if (mi && mi.getAttribute('data-ds-icon') === '1') {
      mi.classList.toggle('i-keyboard_arrow_down', show);
      mi.classList.toggle('i-subdirectory_arrow_right', !show);
    }
  });
  /* Выбранный узел в дереве один: подсветка переезжает на тапнутый. */
  D.on(document, '.pat__panel .ds-tree-item', 'click', function (el) {
    var panel = el.closest('.pat__panel');
    [].forEach.call(panel.querySelectorAll('.ds-tree-item'), function (x) {
      x.classList.remove('is-selected');
      if (x.style.background) { x.style.background = ''; x.style.color = ''; }
    });
    el.classList.add('is-selected');
  });
})();
`,

  checks: [
    { name: 'pat-0: узел 72 px, три уровня с отступом 40', js: `(function(){var r=document.querySelector('#pat-tree-0');var its=r.querySelectorAll('.ds-tree-item');var p=[].map.call(its,function(x){return parseInt(getComputedStyle(x).paddingLeft,10);});return its.length===3&&Math.round(its[0].getBoundingClientRect().height)===48&&p[0]===11&&p[1]===51&&p[2]===91;})()` },
    { name: 'pat-1: на мобиле шаг отступа 24 px вместо 40', js: `(function(){var its=document.querySelectorAll('#pat-tree-1 .ds-tree-item');var a=parseInt(getComputedStyle(its[0]).paddingLeft,10);var b=parseInt(getComputedStyle(its[1]).paddingLeft,10);return its.length===2&&b-a===24;})()` },
    { name: 'pat-4: маркер узла 24 px, строка 72 px', js: `(function(){var r=document.querySelector('#pat-tree-4');var it=r.querySelector('.ds-tree-item');var ic=r.querySelector('.ds-tree__icon').getBoundingClientRect();return Math.round(ic.width)===24&&Math.round(ic.height)===24&&Math.round(it.getBoundingClientRect().height)===48;})()` },
    { name: 'pat-10: шеврон сворачивает ветку и раскрывает её снова', js: `(function(){var r=document.querySelector('#pat-tree-10');var its=r.querySelectorAll('.ds-tree-item');var ic=its[0].querySelector('.ds-tree__icon');var mi=ic.querySelector('.material-icons');ic.click();var closed=its[1].hidden===true&&getComputedStyle(its[1]).display==='none'&&mi.classList.contains('i-subdirectory_arrow_right');ic.click();var open=its[1].hidden===false&&getComputedStyle(its[1]).display!=='none'&&mi.classList.contains('i-keyboard_arrow_down');return closed&&open;})()` },
    { name: 'pat-11: выбранный узел подсвечен акцентом и белым текстом', js: `(function(){var r=document.querySelector('#pat-tree-11');var sel=[].filter.call(r.querySelectorAll('.ds-tree-item'),function(x){return getComputedStyle(x).backgroundColor==='rgb(68, 138, 255)';});return sel.length===1&&/Маргарита/.test(sel[0].textContent)&&getComputedStyle(sel[0]).color==='rgb(255, 255, 255)';})()` },
    { name: 'pat-13: путь раскрыт от корня, соседняя ветка рядом', js: `(function(){var r=document.querySelector('#pat-tree-13');var its=r.querySelectorAll('.ds-tree-item');var sel=[].filter.call(its,function(x){return getComputedStyle(x).backgroundColor==='rgb(68, 138, 255)';});var last=its[its.length-1];return its.length===4&&sel.length===1&&/Маргарита/.test(sel[0].textContent)&&getComputedStyle(last).display!=='none'&&/Салаты/.test(last.textContent);})()` },
    { name: 'pat-3: один уровень — плоская строка, а не дерево', js: `(function(){var r=document.querySelector('#pat-tree-3');return !!r.querySelector('.ds-text-ui__label-up')&&!!r.querySelector('.ds-text-ui__list-item')&&!!r.querySelector('.ds-text-ui__label-down')&&r.querySelectorAll('.ds-tree-item').length===0;})()` },
    { name: 'pat-5: тап по узлу делает его выбранным', js: `(function(){var r=document.querySelector('#pat-tree-5');var its=r.querySelectorAll('.ds-tree-item');its[2].click();var ok=its[2].classList.contains('is-selected')&&getComputedStyle(its[2]).backgroundColor==='rgb(68, 138, 255)';its[2].classList.remove('is-selected');return ok;})()` },
    { name: 'pat-5: у узлов есть уровень и признак раскрываемости', js: `(function(){var its=document.querySelectorAll('#pat-tree-5 .ds-tree-item');return its.length===3&&its[0].getAttribute('aria-level')==='1'&&its[0].getAttribute('aria-expanded')==='true'&&its[2].getAttribute('aria-level')==='3';})()` },
    { name: 'pat-7: кара раскрывает скрытые позиции', js: `(function(){var r=document.querySelector('#pat-tree-7');var its=r.querySelectorAll('.ds-tree-item');var caret=its[1].querySelector('.ds-tree__icon');var closed=its[2].hidden===true;caret.click();var open=its[2].hidden===false&&getComputedStyle(its[2]).display!=='none';caret.click();return closed&&open&&its[2].hidden===true;})()` },
    { name: 'pat-4: строка узла — цель 44 px', js: `(function(){var r=document.querySelector('#pat-tree-4');var z=r.querySelector('.tap-zone');return !!z&&parseFloat(getComputedStyle(z).getPropertyValue('--tap'))===44&&z.querySelector('.ds-tree-item').getBoundingClientRect().height>=44;})()` }
  ],

  leadCatalog: 'Дерево на мобиле: строки 72 px, отступ уровня 24–40, раскрытие на месте, подсветка выбранного узла.',
  required: ['ds-tree-item ds-tree-item--middle', 'ds-tree__icon', 'ds-text-ui__list-item'],
  thumb: thumbOf('Tree_DS')
};
