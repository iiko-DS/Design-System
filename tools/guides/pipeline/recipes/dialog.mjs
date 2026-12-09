// Диалог на телефоне: карточка по центру, максимум два действия, явное закрытие.
import { makeRecipe } from './_lab.mjs';

export default makeRecipe({
  slug: 'dialog',
  name: 'Dialog',
  folder: 'Dialog_DS',
  lead: 'Диалог на телефоне — карточка по ширине экрана: заголовок, короткий текст и не больше двух действий, разрушительное — отдельным красным вариантом. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и живые.',
  leadCatalog: 'Диалог на телефоне: карточка, короткий текст, максимум два действия; разрушительное — отдельным вариантом.',
  hint: (i, p) => (/ds-dialog-(view__action|footer__button)/.test(p.body || '')
    ? 'Живой пример: кнопка закрывает диалог — так он и уходит с экрана.'
    : ''),
  script: `
(function () {
  var D = window.__demo;
  D.on(document, '.pat__panel .ds-dialog-footer__button, .pat__panel .ds-dialog-view__action .ds-btn', 'click', function (el) {
    var box = el.closest('.pat__panel');
    var v = box.querySelector('.ds-dialog-view');
    if (v) v.style.display = 'none';
  });
  D.on(document, '.pat__panel .ds-control-panel__button-icon', 'click', function (el) {
    var box = el.closest('.pat__panel');
    var v = box.querySelector('.ds-dialog-view');
    if (v) v.style.display = 'none';
  });
})();
`,
  checks: [
    { name: 'pat-0: карточка диалога занимает ширину колонки', js: `(function(){var r=document.querySelector('#pat-dialog-0 .pat__panel');var v=r.querySelector('.ds-dialog-view');return Math.abs(v.getBoundingClientRect().width-r.getBoundingClientRect().width)<=1;})()` },
    { name: 'pat-1: в каждом диалоге не больше двух действий', js: `(function(){var r=document.querySelector('#pat-dialog-1 .pat__panel');var views=[].slice.call(r.querySelectorAll('.ds-dialog-view'));return views.length>0&&views.every(function(v){var n=v.querySelectorAll('.ds-dialog-view__action .ds-btn').length;return n>0&&n<=2;});})()` },
    { name: 'pat-0: заголовок, описание и текст на месте', js: `(function(){var r=document.querySelector('#pat-dialog-0 .pat__panel');return !!r.querySelector('.ds-dialog-header__label')&&!!r.querySelector('.ds-dialog-header__description')&&!!r.querySelector('.ds-dialog-content__label');})()` },
    { name: 'pat-12: крестик закрывает диалог', js: `(function(){var r=document.querySelector('#pat-dialog-12 .pat__panel');var v=r.querySelector('.ds-dialog-view');var x=r.querySelector('.ds-control-panel__button-icon');if(!x)return false;x.click();var ok=getComputedStyle(v).display==='none';v.style.display='';return ok;})()` }
  ],
  required: ['ds-dialog-view']
});
