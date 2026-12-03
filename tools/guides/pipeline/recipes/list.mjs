// Рецепт List: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-list-*),
// плюс живой выбор строки, снятие снекбара «Отменить» и чекбокс отдельной строки.
import { labDemo, labHead, ibase, thumbOf } from './_lab.mjs';

const HINT_ROW = '<p class="pg-pat__hint">Живой пример: тап по строке выделяет её — одна активная строка в списке.</p>';
const HINT_UNDO = '<p class="pg-pat__hint">Живой пример: «Отменить» убирает снекбар.</p>';
const HINT_CHECK = '<p class="pg-pat__hint">Живой пример: чекбокс выбирает только эту строку, категория остаётся без выбора.</p>';

// В лабе M-кнопки местами без размера: на мобиле работает только ds-btn--m.
function mobileButtons(h) {
  return h.replace(/class="([^"]+)"/g, (m, cls) => {
    const t = cls.split(/\s+/);
    if (t.includes('ds-btn') && !t.some((x) => /^ds-btn--(m|s|xs)$/.test(x))) t.push('ds-btn--m');
    return 'class="' + t.join(' ') + '"';
  });
}

export default {
  slug: 'list',
  name: 'List',
  folder: 'List_DS',

  lead: 'Строка списка на телефоне: 72 px по MD3 two-line, подпись 12/16 и название 14/20, кликабельна вся строка, а не иконка. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и живые — тап выделяет строку, «Отменить» убирает снекбар.',

  headExtra: labHead,

  css: `
  /* Строка и контейнер в выгрузке фиксированной ширины 258: на телефоне тянем по колонке. */
  .pg-pat__phone .ds-list-item,
  .pg-pat__phone .ds-list-container { width: 100%; }
  /* Активное состояние строки контейнера — вне палитры компонента, фон из токена нейтрали. */
  .pat__panel .ds-list-container__item.is-active { background: var(--ds-color-brand-neutral-100, #f0f0f0); }
  /* В ДС у ds-list-item__text display:flex, из-за чего text-overflow:ellipsis из лабы не работает
     и текст обрывается без многоточия. Для однострочного варианта — блочный текст. */
  .pat__panel .ds-list-item__text { display: block; min-width: 0; }
  `,

  demo(p) {
    const body = p.body || '';
    let h = labDemo(p);
    // Иконок chevron_right/swipe_left/swipe_right в библиотеке ДС нет —
    // заменяем на существующие keyboard_arrow_* (иначе icons.js их прячет).
    h = h.replace(/>chevron_right</g, '>keyboard_arrow_right<')
      .replace(/>swipe_left</g, '>keyboard_arrow_left<')
      .replace(/>swipe_right</g, '>keyboard_arrow_right<');
    h = mobileButtons(h);
    let hint = '';
    if (/ds-list-container__item/.test(body)) hint += HINT_ROW;
    if (/ds-snackbar__button/.test(body)) hint += HINT_UNDO;
    if (/ds-checkbox/.test(body)) hint += HINT_CHECK;
    return h + hint;
  },

  script: ibase + `
(function () {
  var D = window.__demo;
  /* Тап по строке — активная одна в своём контейнере. */
  D.on(document, '.pat__panel .ds-list-container__item', 'click', function (el, e) {
    if (e.target.closest('.ds-checkbox, .ds-btn, .ds-btn-icon, .ds-snackbar, input, button')) return;
    var box = el.closest('.ds-list-container');
    if (box) [].forEach.call(box.querySelectorAll('.ds-list-container__item'), function (x) { x.classList.remove('is-active'); });
    el.classList.add('is-active');
  });
  /* «Отменить» в снекбаре убирает снекбар. */
  D.on(document, '.pat__panel .ds-snackbar__button', 'click', function (el) {
    var sb = el.closest('.ds-snackbar');
    if (sb) sb.hidden = true;
  });
})();
`,

  checks: [
    { name: 'pat-0: строка 72 px, паддинги 8 сверху/снизу и 16 по бокам', js: `(function(){var r=document.querySelector('#pat-list-0 .ds-list-item');var cs=getComputedStyle(r);return Math.round(r.getBoundingClientRect().height)===72&&cs.paddingTop==='8px'&&cs.paddingBottom==='8px'&&cs.paddingLeft==='16px'&&cs.paddingRight==='16px';})()` },
    { name: 'pat-0: подпись 12/16, название 14/20', js: `(function(){var r=document.querySelector('#pat-list-0');var up=getComputedStyle(r.querySelector('.ds-list-item__label-up'));var tx=getComputedStyle(r.querySelector('.ds-list-item__text'));return up.fontSize==='12px'&&up.lineHeight==='16px'&&tx.fontSize==='14px'&&tx.lineHeight==='20px';})()` },
    { name: 'pat-1: строка тянется по контейнеру и остаётся 72 px', js: `(function(){var r=document.querySelector('#pat-list-1');var c=r.querySelector('.ds-list-container');var it=r.querySelector('.ds-list-container__item');return Math.abs(it.getBoundingClientRect().width-c.getBoundingClientRect().width)<=1&&Math.round(it.getBoundingClientRect().height)===72;})()` },
    { name: 'pat-4: один trailing-элемент — шеврон keyboard_arrow_right', js: `(function(){var r=document.querySelector('#pat-list-4 .ds-list-container__element-right');var ic=r.querySelectorAll('.material-icons');return ic.length===1&&ic[0].classList.contains('i-keyboard_arrow_right');})()` },
    { name: 'pat-13: компактный режим — шапка 32, строка 48', js: `(function(){var r=document.querySelector('#pat-list-13');var h=r.querySelector('.ds-list-container__label');var it=r.querySelector('.ds-list-container__item');return Math.round(h.getBoundingClientRect().height)===32&&Math.round(it.getBoundingClientRect().height)===48;})()` },
    { name: 'pat-17: чекбокс есть только у строки, категория без выбора', js: `(function(){var r=document.querySelector('#pat-list-17');var items=r.querySelectorAll('.ds-list-container__item');var cb=items[1].querySelector('.ds-checkbox__input');cb.click();var ok=items[0].querySelectorAll('.ds-checkbox__input').length===0&&items[1].querySelectorAll('.ds-checkbox__input:checked').length===1;cb.checked=false;return ok;})()` },
    { name: 'pat-3: тап по строке выделяет ровно одну', js: `(function(){var r=document.querySelector('#pat-list-3');var its=r.querySelectorAll('.ds-list-container__item');its[1].click();var ok=its[1].classList.contains('is-active')&&!its[0].classList.contains('is-active');[].forEach.call(its,function(x){x.classList.remove('is-active');});return ok;})()` },
    { name: 'pat-10: «Отменить» убирает снекбар', js: `(function(){var r=document.querySelector('#pat-list-10');var sb=r.querySelector('.ds-snackbar');r.querySelector('.ds-snackbar__button').click();var ok=getComputedStyle(sb).display==='none'||sb.hidden;sb.hidden=false;return ok;})()` }
  ],

  leadCatalog: 'Строка списка на мобиле: 72 px, подпись 12/16 и название 14/20, тап по всей строке, снекбар с отменой.',
  required: ['ds-list-container__item', 'ds-list-item__label-up', 'ds-list-item__text'],
  thumb: thumbOf('List_DS')
};
