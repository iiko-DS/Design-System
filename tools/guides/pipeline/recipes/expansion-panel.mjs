// Рецепт Expansion panel: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-expansion-*),
// плюс живое раскрытие тапом по шапке и режим аккордеона там, где паттерн об этом.
import { labDemo, labHead, ibase, thumbOf } from './_lab.mjs';

const HINT_TOGGLE = '<p class="pg-pat__hint">Живой пример: тап по шапке раскрывает и сворачивает панель.</p>';
const HINT_ACCORDION = '<p class="pg-pat__hint">Живой пример: открытие второй панели закрывает первую.</p>';

/* Аккордеон — поведение самого паттерна (pat-4 и pat-15), а не свойство компонента,
   поэтому включается только на этих карточках. */
const ACCORDION = ['pat-expansion-panel-4', 'pat-expansion-panel-15'];

export default {
  slug: 'expansion-panel',
  name: 'Expansion panel',
  folder: 'Expansion-Panel_DS',

  lead: 'Панель раскрытия на телефоне: шапка 48 px в свёрнутой панели и 64 px в раскрытой, вся шапка — одна цель нажатия, содержимое скрыто, пока панель закрыта. Ниже — паттерны поведения из лаборатории рекомендаций, примеры живые: тап по шапке переключает состояние.',

  headExtra: labHead,

  css: '',

  demo(p) {
    let h = labDemo(p);
    // Стрелку поворачивает сам компонент (.ds-expansion--open .ds-expansion__arrow
    // { transform: rotate(180deg) }), поэтому в разметке у неё одно положение «вниз» —
    // как на стенде (ключ keyboard_arrow_down). Иконок expand_more/expand_less в
    // библиотеке иконок ДС нет: без этой замены icons.js их прячет.
    h = h.replace(/>expand_(?:more|less)</g, '>keyboard_arrow_down<');
    if (ACCORDION.indexOf(p.id) !== -1) {
      h = h.replace('class="pat__panel"', 'class="pat__panel" data-accordion');
      return h + HINT_TOGGLE + HINT_ACCORDION;
    }
    return h + HINT_TOGGLE;
  },

  script: ibase + `
(function () {
  var D = window.__demo;
  D.on(document, '.pat__panel .ds-expansion__header', 'click', function (el) {
    var box = el.closest('.ds-expansion');
    if (!box || box.classList.contains('ds-expansion--disabled')) return;
    var open = box.classList.toggle('ds-expansion--open');
    if (el.hasAttribute('aria-expanded')) el.setAttribute('aria-expanded', open ? 'true' : 'false');
    var panel = box.closest('.pat__panel');
    if (open && panel && panel.hasAttribute('data-accordion')) {
      [].forEach.call(panel.querySelectorAll('.ds-expansion--open'), function (x) {
        if (x === box) return;
        x.classList.remove('ds-expansion--open');
        var h = x.querySelector('.ds-expansion__header');
        if (h && h.hasAttribute('aria-expanded')) h.setAttribute('aria-expanded', 'false');
      });
    }
  });
})();
`,

  checks: [
    { name: 'pat-0: шапка 48 в свёрнутой панели и 64 в раскрытой', js: `(function(){var r=document.querySelector('#pat-expansion-panel-0');var c=r.querySelector('.ds-expansion:not(.ds-expansion--open) .ds-expansion__header');var o=r.querySelector('.ds-expansion--open .ds-expansion__header');return Math.round(c.getBoundingClientRect().height)===48&&Math.round(o.getBoundingClientRect().height)===64;})()` },
    { name: 'pat-0: радиус 12 и рамка 1 px inset-тенью (fixes.css, п.49)', js: `(function(){var p=document.querySelector('#pat-expansion-panel-0 .ds-expansion');var cs=getComputedStyle(p);return cs.borderTopLeftRadius==='12px'&&cs.boxShadow.indexOf('inset')!==-1&&cs.boxShadow.indexOf('1px')!==-1&&cs.boxShadow.indexOf('rgb(224, 224, 224)')!==-1;})()` },
    { name: 'pat-1: шапка 48 во всю ширину тела экрана', js: `(function(){var r=document.querySelector('#pat-expansion-panel-1');var ph=r.querySelector('.pat__phone').getBoundingClientRect();var hd=r.querySelector('.ds-expansion__header').getBoundingClientRect();return Math.round(hd.height)===48&&Math.abs(ph.width-hd.width)<=2;})()` },
    { name: 'pat-2: раскрытая панель показывает содержимое без своей прокрутки', js: `(function(){var c=document.querySelector('#pat-expansion-panel-2 .ds-expansion--open .ds-expansion__content');return getComputedStyle(c).display!=='none'&&c.clientHeight>60&&c.scrollHeight<=c.clientHeight+1;})()` },
    { name: 'pat-5: шапка — кнопка с aria-expanded и aria-controls', js: `(function(){var r=document.querySelector('#pat-expansion-panel-5');var hd=r.querySelector('.ds-expansion__header');var ar=r.querySelector('.ds-expansion__arrow');return hd.getAttribute('role')==='button'&&hd.getAttribute('aria-expanded')==='true'&&!!hd.getAttribute('aria-controls')&&ar.getAttribute('aria-hidden')==='true';})()` },
    { name: 'pat-8: в содержимом нет вложенной панели', js: `(function(){var c=document.querySelector('#pat-expansion-panel-8 .ds-expansion__content');return !!c&&!c.querySelector('.ds-expansion')&&c.querySelectorAll('.ds-expansion__header').length===0;})()` },
    { name: 'pat-14: тап по шапке сворачивает и снова раскрывает панель', js: `(function(){var r=document.querySelector('#pat-expansion-panel-14');var box=r.querySelector('.ds-expansion');var hd=box.querySelector('.ds-expansion__header');var c=box.querySelector('.ds-expansion__content');var wasOpen=box.classList.contains('ds-expansion--open');hd.click();var closed=!box.classList.contains('ds-expansion--open')&&getComputedStyle(c).display==='none';hd.click();var opened=box.classList.contains('ds-expansion--open')&&getComputedStyle(c).display!=='none';return wasOpen&&closed&&opened;})()` },
    { name: 'pat-18: сводка введённого — в заголовке свёрнутой панели', js: `(function(){var r=document.querySelector('#pat-expansion-panel-18');var t=r.querySelector('.ds-expansion__title').textContent;return (t.split('·').length-1)===2&&!!r.querySelector('.ds-expansion__icon')&&!r.classList.contains('ds-expansion--open');})()` }
  ],

  leadCatalog: 'Панель раскрытия на мобиле: шапка 48/64 px, шеврон-состояние, одна открытая панель, без вложенности.',
  required: ['ds-expansion__header', 'ds-expansion__arrow', 'ds-expansion__content'],
  thumb: thumbOf('Expansion-Panel_DS')
};
