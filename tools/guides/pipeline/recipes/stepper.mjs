// Рецепт Stepper: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-stepper / ds-step),
// плюс живой выбор шага и счётчик «N из M» в Stepper button.
import { labDemo, labHead, ibase, thumbOf } from './_lab.mjs';

const HINT_STEP = '<p class="pg-pat__hint">Живой пример: тап по строке шага делает его текущим.</p>';
const HINT_BTN = '<p class="pg-pat__hint">Живой пример: «Назад» и «Далее» двигают счётчик шагов.</p>';

export default {
  slug: 'stepper',
  name: 'Stepper',
  folder: 'Stepper_DS',

  lead: 'Шаги мастера на телефоне идут вертикально: маркер и подпись, нажимается вся строка шага. Ниже — паттерны поведения из лаборатории рекомендаций: примеры живые, тап по шагу делает его текущим, «Назад» и «Далее» двигают счётчик.',

  headExtra: labHead,

  css: `
  /* Две кнопки-ссылки в вертикальном баннере — в одну строку не влезают
     (button-mobile.css: у M подпись 14/20 и паддинги 12/16), строка переносится. */
  #pat-stepper-20 .ds-banner__buttons { flex-wrap: wrap; }
  `,

  demo(p) {
    let h = labDemo(p);
    // ДС: на мобиле размер действия — M (Button_DS/button-mobile.css: S/XS остаются
    // десктопными 28/24). В сводке ошибок лабы кнопки были S — на телефоне это не тач-цель.
    h = h.replace(/ds-btn--s(?![a-z])/g, 'ds-btn--m');
    let hint = '';
    if (/class="ds-step[\s"]/.test(p.body || '')) hint += HINT_STEP;
    if (/ds-stepper-button__group/.test(p.body || '')) hint += HINT_BTN;
    return h + hint;
  },

  script: ibase + `
(function () {
  var D = window.__demo;
  /* Шаг — строка мастера: активным может быть только один в своём степпере. */
  D.on(document, '.pat__panel .ds-step', 'click', function (el) {
    if (el.classList.contains('ds-step--disabled')) return;
    var box = el.closest('.ds-stepper');
    var list = box ? box.querySelectorAll('.ds-step') : [el];
    [].forEach.call(list, function (x) { x.classList.remove('ds-step--selected'); });
    el.classList.add('ds-step--selected');
  });
  /* Stepper button: акцентная кнопка — «Далее», вторичная — «Назад». */
  D.on(document, '.pat__panel .ds-stepper-button__group .ds-btn', 'click', function (el) {
    var box = el.closest('.ds-stepper-button');
    var c = box && box.querySelector('.ds-stepper-button__counter');
    if (!c) return;
    var m = c.textContent.match(/([0-9]+)\\s+из\\s+([0-9]+)/);
    if (!m) return;
    var n = Number(m[1]) + (/ds-btn--accent/.test(el.className) ? 1 : -1);
    n = Math.min(Number(m[2]), Math.max(1, n));
    c.textContent = c.textContent.replace(m[0], String(n) + ' из ' + m[2]);
  });
})();
`,

  checks: [
    { name: 'pat-0: вертикальный степпер — колонка, шаг во всю строку 24 px (тач 44)', js: `(function(){var r=document.querySelector('#pat-stepper-0 .ds-stepper');var st=r.querySelector('.ds-step');var sb=st.getBoundingClientRect();var rb=r.getBoundingClientRect();var ta=getComputedStyle(st,'::after');return getComputedStyle(r).flexDirection==='column'&&Math.round(sb.height)===24&&Math.abs(sb.width-rb.width)<=1&&parseFloat(ta.minHeight)>=44;})()` },
    { name: 'pat-0: маркер шага 24 x 24 и разделитель 1 x 8', js: `(function(){var r=document.querySelector('#pat-stepper-0 .ds-stepper');var n=r.querySelector('.ds-step__num').getBoundingClientRect();var d=r.querySelector('.ds-stepper__divider').getBoundingClientRect();return Math.round(n.width)===24&&Math.round(n.height)===24&&Math.round(d.width)===1&&Math.round(d.height)===8;})()` },
    { name: 'pat-3: четыре состояния — пройден иконкой, активен, ошибка цветом', js: `(function(){var r=document.querySelector('#pat-stepper-3 .ds-stepper');var steps=r.querySelectorAll('.ds-step');var err=r.querySelector('.ds-step--error');return steps.length===3&&r.querySelectorAll('.ds-step--selected').length===1&&r.querySelectorAll('.ds-step__icon').length===1&&getComputedStyle(err).color!==getComputedStyle(steps[0]).color;})()` },
    { name: 'pat-3: ошибка шага подписана текстом, а не только цветом', js: `(function(){var e=document.querySelector('#pat-stepper-3 .ds-step--error');return !!e&&/ошибка/i.test(e.textContent)&&/Оплата/.test(e.textContent);})()` },
    { name: 'pat-4: «Далее» двигает счётчик «N из M»', js: `(function(){var r=document.querySelector('#pat-stepper-4 .ds-stepper-button');var c=r.querySelector('.ds-stepper-button__counter');var before=c.textContent;r.querySelector('.ds-btn--accent').click();var ok=before==='1 из 6'&&c.textContent==='2 из 6';c.textContent=before;return ok;})()` },
    { name: 'pat-14: выбранный шаг один, маршрут из трёх шагов виден', js: `(function(){var r=document.querySelector('#pat-stepper-14 .ds-stepper');var sel=r.querySelectorAll('.ds-step--selected');return r.querySelectorAll('.ds-step').length===3&&sel.length===1&&/Гости/.test(sel[0].textContent);})()` },
    { name: 'pat-17: пройденный шаг с галочкой, тап переключает выбор', js: `(function(){var r=document.querySelector('#pat-stepper-17 .ds-stepper');var st=r.querySelectorAll('.ds-step');var icon=!!st[0].querySelector('.ds-step__icon');st[0].click();var ok=st[0].classList.contains('ds-step--selected')&&!st[1].classList.contains('ds-step--selected');st[1].click();return icon&&ok&&st[1].classList.contains('ds-step--selected');})()` },
    { name: 'pat-19: «Шаг 2 из 5» словом, недоступный шаг не нажимается', js: `(function(){var r=document.querySelector('#pat-stepper-19');var dis=r.querySelector('.ds-step--disabled');return /Шаг 2 из 5/.test(r.textContent)&&r.querySelectorAll('.ds-step').length===3&&getComputedStyle(dis).pointerEvents==='none';})()` }
  ],

  leadCatalog: 'Шаги мастера на мобиле: вертикальный степпер, строка шага 44 px, счётчик и пара «Назад / Далее».',
  required: ['ds-stepper ds-stepper--vertical', 'ds-step__num', 'ds-stepper-button__counter'],
  thumb: thumbOf('Stepper_DS')
};
