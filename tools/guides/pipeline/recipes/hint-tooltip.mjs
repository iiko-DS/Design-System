// Подсказка на тач-экране: тап по триггеру, одна за раз, без критичного внутри.
import { makeRecipe } from './_lab.mjs';

export default makeRecipe({
  slug: 'hint-tooltip',
  name: 'Hint',
  folder: 'Hint-Tooltip_DS',
  lead: 'Подсказка на тач-экране открывается тапом по триггеру и закрывается тапом мимо: одна за раз, тач-цель 44 px, критичное и предупреждения в подсказку не убираем. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и живые.',
  leadCatalog: 'Подсказка по тапу: одна за раз, цель 44 px, без критичного и предупреждений внутри.',
  // В спрайте ДС нет глифа help_outline — берём outlined-иконку help.
  fix: (h) => h.replace(/>help_outline</g, '>help<'),  hint: (i, p) => (/ds-hint-container/.test(p.body || '') && /ds-btn|pat__hit|ds-btn-icon/.test(p.body || '')
    ? 'Живой пример: тап по триггеру скрывает и снова показывает подсказку.'
    : ''),
  script: `
(function () {
  var D = window.__demo;
  D.on(document, '.pat__panel .ds-btn, .pat__panel .pat__hit, .pat__panel .ds-btn-icon', 'click', function (el) {
    var box = el.closest('.pat__panel');
    var hint = box.querySelector('.ds-hint-container');
    if (hint) hint.hidden = !hint.hidden;
  });
})();
`,
  checks: [
    { name: 'pat-0: подсказка с заголовком и содержимым', js: `(function(){var r=document.querySelector('#pat-hint-tooltip-0 .pat__panel');return !!r.querySelector('.ds-hint-container')&&!!r.querySelector('.ds-hint-header__title')&&!!r.querySelector('.ds-hint-content__label');})()` },
    { name: 'pat-5: тач-цель иконки-триггера не меньше 44', js: `(function(){var h=document.querySelector('#pat-hint-tooltip-5 .pat__hit');if(!h)return false;var before=getComputedStyle(h,'::before');var w=parseFloat(before.width)||0;var r=h.getBoundingClientRect();return Math.max(w,r.width,r.height)>=44;})()` },
    { name: 'pat-19: у подсказки есть явное закрытие', js: `(function(){var r=document.querySelector('#pat-hint-tooltip-19 .pat__panel');return !!r.querySelector('.ds-hint-header__close');})()` },
    { name: 'подсказка скрывается и показывается по тапу', js: `(function(){var r=document.querySelector('#pat-hint-tooltip-0 .pat__panel');var b=r.querySelector('.ds-btn');var h=r.querySelector('.ds-hint-container');if(!b||!h)return false;b.click();var off=h.hidden||getComputedStyle(h).display==='none';b.click();var on=!h.hidden&&getComputedStyle(h).display!=='none';return off&&on;})()` }
  ],
  required: ['ds-hint-container']
});
