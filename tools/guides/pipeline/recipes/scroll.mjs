// Рецепт Scroll: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-scroll / ds-list-container),
// плюс живая прокрутка списков внутри корпуса и порция «Показать ещё».
import { labDemo, labHead, ibase, thumbOf } from './_lab.mjs';

const HINT_LIST = '<p class="pg-pat__hint">Живой пример: список прокручивается внутри корпуса — у края видна обрезка.</p>';
const HINT_MORE = '<p class="pg-pat__hint">Живой пример: «Показать ещё» добавляет порцию в 20 позиций.</p>';
const HINT_ROW = '<p class="pg-pat__hint">Живой пример: лента карточек прокручивается вбок.</p>';

export default {
  slug: 'scroll',
  name: 'Scroll',
  folder: 'Scroll_DS',

  lead: 'Прокрутка на телефоне — поведение, а не компонент: системная полоса скрыта, продолжение списка видно по обрезке у края корпуса, а длинные ленты отдаются порциями. Ниже — паттерны поведения из лаборатории рекомендаций, примеры живые: списки прокручиваются внутри корпуса, «Показать ещё» добавляет позиции.',

  headExtra: labHead,

  css: `
  /* Пример «контент за краем»: корпус фиксированной высоты, список прокручивается внутри. */
  .pg-s-scroll .phone__body { min-height: 0; overflow-y: auto; }
  /* Пример «лента шире экрана»: ряд карточек прокручивается вбок, а не вылезает за страницу. */
  #pat-scroll-18 .pat__phone > div { overflow-x: auto; }
  `,

  demo(p) {
    const body = p.body || '';
    let h = labDemo(p);
    // Иконок chevron_left/right в библиотеке ДС нет (есть keyboard_arrow_left/right):
    // без замены icons.js их прячет и проверка спрайтов падает.
    h = h.replace(/>chevron_left</g, '>keyboard_arrow_left<').replace(/>chevron_right</g, '>keyboard_arrow_right<');
    const scrolling = /height:168px;overflow:hidden/.test(body) && !/phone__scrim/.test(body);
    if (scrolling) h = h.replace('class="pat__phone"', 'class="pat__phone pg-s-scroll"');
    let hint = '';
    if (scrolling) hint += HINT_LIST;
    if (/Показать ещё/.test(body)) hint += HINT_MORE;
    if (p.id === 'pat-scroll-18') hint += HINT_ROW;
    return h + hint;
  },

  script: ibase + `
(function () {
  var D = window.__demo;
  /* «Показать ещё 20»: счётчик «Показано N из M» растёт порцией по 20. */
  D.on(document, '.pat__panel .ds-btn', 'click', function (el) {
    var panel = el.closest('.pat__panel');
    var row = panel && panel.querySelector('.phone__row');
    if (!row) return;
    var m = row.textContent.match(/Показано ([0-9]+) из ([0-9]+)/);
    if (!m) return;
    var n = Math.min(Number(m[2]), Number(m[1]) + 20);
    row.textContent = 'Показано ' + n + ' из ' + m[2];
  });
})();
`,

  checks: [
    { name: 'pat-0: полоса 184 px, паддинги 2, ползунок 8 px (fixes.css, п.19)', js: `(function(){var r=document.querySelector('#pat-scroll-0 .ds-scroll');var cs=getComputedStyle(r);var k=r.querySelector('.ds-scroll__knob');return Math.round(r.getBoundingClientRect().width)===184&&cs.paddingTop==='2px'&&cs.paddingLeft==='2px'&&Math.round(k.getBoundingClientRect().height)===8&&getComputedStyle(k).borderTopLeftRadius==='8px';})()` },
    { name: 'pat-1: корпус 168 px, список длиннее и обрезан у края', js: `(function(){var r=document.querySelector('#pat-scroll-1');var ph=r.querySelector('.pat__phone');var b=r.querySelector('.phone__body');return Math.round(ph.getBoundingClientRect().height)===168&&getComputedStyle(ph).overflow==='hidden'&&b.scrollHeight>b.clientHeight+1;})()` },
    { name: 'pat-1: список реально прокручивается внутри корпуса', js: `(function(){var b=document.querySelector('#pat-scroll-1 .phone__body');var y=b.scrollTop;b.scrollTop=80;var ok=b.scrollTop>0;b.scrollTop=y;return ok;})()` },
    { name: 'pat-2: затемнение поверх, тело под шторкой не прокручивается', js: `(function(){var r=document.querySelector('#pat-scroll-2');var sc=r.querySelector('.phone__scrim');var b=r.querySelector('.phone__body');return !!sc&&getComputedStyle(sc).position==='absolute'&&b.scrollHeight<=b.clientHeight+1&&!!r.querySelector('.phone__sheet .ds-list-container');})()` },
    { name: 'pat-3: строки списка одной высоты — прокрутка не прыгает', js: `(function(){var r=document.querySelector('#pat-scroll-3');var its=r.querySelectorAll('.ds-list-container__item');var hs=[].map.call(its,function(x){return Math.round(x.getBoundingClientRect().height);});return its.length===2&&hs[0]===hs[1]&&hs[0]>=48;})()` },
    { name: 'pat-4: «Показать ещё» добавляет 20 позиций', js: `(function(){var r=document.querySelector('#pat-scroll-4');var row=r.querySelector('.phone__row');var before=row.textContent;r.querySelector('.ds-btn').click();var ok=row.textContent==='Показано 40 из 240';row.textContent=before;return ok;})()` },
    { name: 'pat-9: липкая шапка непрозрачна, список прокручивается под ней', js: `(function(){var r=document.querySelector('#pat-scroll-9');var h=r.querySelector('.phone__head');var b=r.querySelector('.phone__body');return getComputedStyle(h).backgroundColor==='rgb(255, 255, 255)'&&getComputedStyle(b).overflowY==='auto'&&b.scrollHeight>b.clientHeight+1;})()` },
    { name: 'pat-18: лента карточек 200 и 112 px прокручивается вбок', js: `(function(){var r=document.querySelector('#pat-scroll-18');var c=r.querySelectorAll('.ds-card');var row=r.querySelector('.pat__phone > div');return c.length===2&&Math.round(c[0].getBoundingClientRect().width)===200&&Math.round(c[1].getBoundingClientRect().width)===112&&getComputedStyle(row).overflowX==='auto';})()` }
  ],

  leadCatalog: 'Прокрутка на мобиле: скрытая полоса, обрезка у края, порции по 20 позиций, липкие шапки.',
  required: ['ds-scroll__background', 'ds-scroll__knob', 'ds-list-container__item'],
  thumb: thumbOf('Scroll_DS')
};
