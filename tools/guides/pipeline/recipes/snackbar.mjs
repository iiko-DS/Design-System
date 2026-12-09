// Снекбар: одно короткое сообщение внизу, одно действие, уходит сам или по действию.
import { makeRecipe } from './_lab.mjs';

export default makeRecipe({
  slug: 'snackbar',
  name: 'Snackbar',
  folder: 'Snackbar_DS',
  lead: 'Снекбар — одна строка о выполненной операции внизу экрана: одно действие, не перекрывает кнопки и не заменяет постоянные сообщения об ошибке. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и живые.',
  leadCatalog: 'Снекбар на телефоне: одно короткое сообщение внизу, одно действие, не перекрывает кнопки.',
  hint: (i, p) => (/ds-snackbar__button/.test(p.body || '') ? 'Живой пример: действие на плашке закрывает её.' : ''),
  // В ДС у complex-dark жёсткая ширина 232, а содержимое (иконка + текст + кнопка) — 344:
  // текст не переносится (white-space: nowrap) и выпихивает «Повторить» за край плашки.
  css: `
  .pat__panel .ds-snackbar--complex .ds-snackbar__label { white-space: normal; overflow-wrap: anywhere; min-width: 0; }
  .pat__panel .ds-snackbar--complex .ds-snackbar__button { flex: 0 0 auto; white-space: nowrap; }
  `,
  script: `
(function () {
  window.__demo.on(document, '.pat__panel .ds-snackbar__button', 'click', function (el) {
    var s = el.closest('.ds-snackbar');
    if (s) s.style.display = 'none';
  });
})();
`,
  checks: [
    { name: 'pat-1: сложный снекбар — иконка и действие', js: `(function(){var r=document.querySelector('#pat-snackbar-1 .pat__panel');var s=r.querySelector('.ds-snackbar');return !!s&&s.classList.contains('ds-snackbar--complex')&&!!r.querySelector('.ds-snackbar__icon')&&!!r.querySelector('.ds-snackbar__button');})()` },
    { name: 'pat-0: простая плашка — без действия', js: `(function(){var r=document.querySelector('#pat-snackbar-0 .pat__panel');var s=r.querySelector('.ds-snackbar');return !!s&&s.classList.contains('ds-snackbar--single')&&!r.querySelector('.ds-snackbar__button');})()` },
    { name: 'pat-4: у «Отменить» есть текст действия', js: `(function(){var r=document.querySelector('#pat-snackbar-4 .pat__panel');var b=r.querySelector('.ds-snackbar__button');return !!b&&b.textContent.trim().length>1;})()` },
    { name: 'паттерн 4: кнопка закрывает плашку', js: `(function(){var r=document.querySelector('#pat-snackbar-4 .pat__panel');var s=r.querySelector('.ds-snackbar');var b=r.querySelector('.ds-snackbar__button');if(!b)return false;b.click();var ok=getComputedStyle(s).display==='none';s.style.display='';return ok;})()` }
  ],
  required: ['ds-snackbar']
});
