// Рецепт Badge: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-badge-*),
// плюс живой тап по иконке-кнопке: просмотр сбрасывает счётчик, бейджа не остаётся.
import { labDemo, labHead, ibase, thumbOf } from './_lab.mjs';

const HINT_ZERO = '<p class="pg-pat__hint">Живой пример: тап по иконке обнуляет счётчик — бейджа на ней не остаётся.</p>';

export default {
  slug: 'badge',
  name: 'Badge',
  folder: 'Badge_DS',

  lead: 'Бейдж на телефоне неинтерактивен: счётчик 19×18 (текст 12/16 Medium, паддинг 1/6), точка 8×8, а нажатие висит на родительской иконке с зоной 44–48 px. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и один из них живой — тап по иконке обнуляет счётчик.',

  headExtra: labHead,

  demo(p) {
    let h = labDemo(p);
    /* Иконки chat_bubble_outline в библиотеке ДС нет — заменяем на существующую chat_bubble. */
    h = h.replace(/>chat_bubble_outline</g, '>chat_bubble<');
    let hint = '';
    if (p.id === 'pat-badge-15') hint += HINT_ZERO;
    return h + hint;
  },

  script: ibase + `
(function () {
  var D = window.__demo;
  /* Счётчик — производное от непрочитанных: просмотр обнуляет его, при нуле бейджа нет. */
  D.on(document, '.pat__panel .pat__hit', 'click', function (hit) {
    var b = hit.querySelector('.ds-badge');
    if (!b) return;
    b.hidden = true;
    var btn = hit.querySelector('.ds-btn-icon');
    if (btn) btn.setAttribute('aria-label', 'Непрочитанных нет');
  });
})();
`,

  checks: [
    { name: 'pat-0: счётчик 18 px, минимум 19, паддинг 1/6, скругление circular', js: `(function(){var b=document.querySelector('#pat-badge-0 .ds-badge--counter');var cs=getComputedStyle(b);var r=b.getBoundingClientRect();return Math.round(r.height)===18&&r.width>=18.5&&cs.minWidth==='19px'&&cs.paddingTop==='1px'&&cs.paddingLeft==='6px'&&parseFloat(cs.borderRadius)>=999;})()` },
    { name: 'pat-0: текст счётчика 12/16 Medium, белый на #FF5252', js: `(function(){var b=document.querySelector('#pat-badge-0 .ds-badge--counter');var cs=getComputedStyle(b);return cs.fontSize==='12px'&&cs.lineHeight==='16px'&&cs.fontWeight==='500'&&cs.color==='rgb(255, 255, 255)'&&cs.backgroundColor==='rgb(255, 82, 82)';})()` },
    { name: 'pat-0: точка 8 x 8 круглой формы', js: `(function(){var b=document.querySelector('#pat-badge-0 .ds-badge--point');var r=b.getBoundingClientRect();var cs=getComputedStyle(b);return Math.round(r.width)===8&&Math.round(r.height)===8&&parseFloat(cs.borderRadius)>=999;})()` },
    { name: 'pat-0: бейдж не кнопка — span без роли и табуляции, нажатие на иконке', js: `(function(){var b=document.querySelector('#pat-badge-0 .ds-badge');return b.tagName==='SPAN'&&!b.hasAttribute('tabindex')&&!b.hasAttribute('role')&&!!b.closest('.pat__hit').querySelector('.ds-btn-icon');})()` },
    { name: 'pat-1: «99+» не растягивает шапку, при нуле бейджа нет', js: `(function(){var r=document.querySelector('#pat-badge-1');var hits=r.querySelectorAll('.pat__hit');var big=hits[0].querySelector('.ds-badge');var zero=hits[1].querySelector('.ds-badge');return hits.length===2&&/99\\+/.test(big.textContent)&&Math.round(big.getBoundingClientRect().height)===18&&big.getBoundingClientRect().width<44&&!zero;})()` },
    { name: 'pat-6: счётчик ноль — бейджа на иконке нет', js: `(function(){var r=document.querySelector('#pat-badge-6');return r.querySelectorAll('.ds-badge').length===0&&!!r.querySelector('.ds-btn-icon');})()` },
    { name: 'pat-15: тап по иконке со счётчиком убирает бейдж', js: `(function(){var r=document.querySelector('#pat-badge-15');var hit=r.querySelector('.pat__hit');var b=hit.querySelector('.ds-badge');hit.click();var gone=!!b&&(b.hidden||getComputedStyle(b).display==='none');b.hidden=false;hit.querySelector('.ds-btn-icon').setAttribute('aria-label','Уведомления: 3 непрочитанных');return gone;})()` }
  ],

  leadCatalog: 'Бейдж на мобиле: счётчик 19×18 и точка 8×8, сам неинтерактивен, нажатие на иконке 44–48, ноль — бейджа нет.',
  required: ['ds-badge ds-badge--counter', 'ds-badge--point'],
  thumb: thumbOf('Badge_DS')
};
