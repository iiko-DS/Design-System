// Затемнение под модальным слоем: отдельный слой, перехватывает нажатия, тап — отмена.
import { makeRecipe } from './_lab.mjs';

export default makeRecipe({
  slug: 'backdrop',
  name: 'Backdrop',
  folder: 'Backdrop_DS',
  lead: 'Затемнение — отдельный слой под модальным контентом: на 32–40 % гасит экран, перехватывает нажатия, а тап по нему работает как отмена. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и живые.',
  leadCatalog: 'Затемнение под модальным слоем: отдельный слой, 32–40 %, перехватывает нажатия, тап — отмена.',
  hint: (i, p) => (/ds-backdrop/.test(p.body || '') ? 'Живой пример: тап по затемнению снимает слой.' : ''),
  script: `
(function () {
  window.__demo.on(document, '.pat__panel .ds-backdrop', 'click', function (el) {
    el.style.display = 'none';
  });
})();
`,
  checks: [
    { name: 'pat-0: затемнение — отдельный слой на 32 %', js: `(function(){var b=document.querySelector('#pat-backdrop-0 .ds-backdrop');if(!b)return false;var s=getComputedStyle(b);return s.position==='absolute'&&Math.abs(parseFloat(s.opacity)-0.32)<0.02;})()` },
    { name: 'pat-7: затемнение накрывает весь контейнер', js: `(function(){var r=document.querySelector('#pat-backdrop-7 .pat__panel');var b=r.querySelector('.ds-backdrop');var box=b.parentElement.getBoundingClientRect();var bb=b.getBoundingClientRect();return Math.abs(bb.width-box.width)<=3&&Math.abs(bb.height-box.height)<=3;})()` },
    { name: 'pat-1: под затемнением есть шторка с действиями', js: `(function(){var r=document.querySelector('#pat-backdrop-1 .pat__panel');return !!r.querySelector('.ds-backdrop')&&r.querySelectorAll('.ds-btn').length>=2;})()` },
    { name: 'тап по затемнению снимает слой', js: `(function(){var r=document.querySelector('#pat-backdrop-0 .pat__panel');var b=r.querySelector('.ds-backdrop');b.click();var ok=getComputedStyle(b).display==='none';b.style.display='';return ok;})()` }
  ],
  required: ['ds-backdrop']
});
