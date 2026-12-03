// Рецепт Card view: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-card-*),
// плюс живой тап по карточке — вся её площадь работает одной зоной нажатия (pat-card-6).
import { labDemo, labHead, ibase, thumbOf } from './_lab.mjs';

const HINT_TAP = '<p class="pg-pat__hint">Живой пример: тап по карточке выделяет её — в списке активна одна карточка.</p>';

export default {
  slug: 'card',
  name: 'Card view',
  folder: 'Card_DS',

  lead: 'Карточка на телефоне тянется по колонке тела экрана (343 px при 375), радиус 8, шапка с паддингами 16/16/8 и зазором 8, контент 12/16, действия — в подвале под линией. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и один из них живой — тап по карточке выделяет её.',

  headExtra: labHead,

  css: `
  /* Активное состояние карточки (тап по всей площади) — рамка акцента из токена. */
  .pat__panel .ds-card.is-active { border-color: var(--ds-color-accent-500, #448aff); }
  `,

  demo(p) {
    let h = labDemo(p);
    let hint = '';
    if (p.id === 'pat-card-6') hint += HINT_TAP;
    return h + hint;
  },

  script: ibase + `
(function () {
  var D = window.__demo;
  /* Карточка целиком — одна зона нажатия: тап выделяет её, кнопки внутри не перехватываются. */
  D.on(document, '.pat__panel .ds-card', 'click', function (el, e) {
    if (e.target.closest('.ds-btn, .ds-btn-icon, a, button, input')) return;
    var box = el.closest('.pat__phone') || el.closest('.pat__panel');
    [].forEach.call(box.querySelectorAll('.ds-card'), function (x) { x.classList.remove('is-active'); });
    el.classList.add('is-active');
  });
})();
`,

  checks: [
    { name: 'pat-0: радиус 8 и рамка 1 px #E0E0E0', js: `(function(){var c=document.querySelector('#pat-card-0 .ds-card');var cs=getComputedStyle(c);return cs.borderRadius==='8px'&&cs.borderTopWidth==='1px'&&cs.borderTopStyle==='solid'&&cs.borderTopColor==='rgb(224, 224, 224)';})()` },
    { name: 'pat-0: шапка — паддинги 16/16/8 и зазор 8', js: `(function(){var h=document.querySelector('#pat-card-0 .ds-card__header');var cs=getComputedStyle(h);return cs.paddingTop==='16px'&&cs.paddingRight==='16px'&&cs.paddingBottom==='8px'&&cs.paddingLeft==='16px'&&cs.gap==='8px';})()` },
    { name: 'pat-0: заголовок 20/28 Medium, подпись 16/24 #616161', js: `(function(){var r=document.querySelector('#pat-card-0');var t=getComputedStyle(r.querySelector('.ds-card__title'));var u=getComputedStyle(r.querySelector('.ds-card__label-up'));return t.fontSize==='20px'&&t.lineHeight==='28px'&&t.fontWeight==='500'&&u.fontSize==='16px'&&u.lineHeight==='24px'&&u.fontWeight==='400'&&u.color==='rgb(97, 97, 97)';})()` },
    { name: 'pat-0: контент — паддинги 12/16 и зазор 8', js: `(function(){var c=getComputedStyle(document.querySelector('#pat-card-0 .ds-card__content'));return c.paddingTop==='12px'&&c.paddingRight==='16px'&&c.paddingBottom==='12px'&&c.paddingLeft==='16px'&&c.gap==='8px';})()` },
    { name: 'pat-1: подвал — линия 1 px, действие 8/16/16, одна кнопка и «⋯»', js: `(function(){var f=document.querySelector('#pat-card-1 .ds-card__footer');var d=f.querySelector('.ds-card__divider');var a=getComputedStyle(f.querySelector('.ds-card__footer__action'));var b=f.querySelector('.ds-btn');return Math.round(d.getBoundingClientRect().height)===1&&a.paddingTop==='8px'&&a.paddingLeft==='16px'&&a.paddingBottom==='16px'&&a.gap==='8px'&&f.querySelectorAll('.ds-btn').length===1&&f.querySelectorAll('.ds-btn-icon').length===1&&b.classList.contains('ds-btn--m');})()` },
    { name: 'pat-2: заголовок обрезан двумя строками, блок 56 px', js: `(function(){var t=document.querySelector('#pat-card-2 .ds-card__title');var cs=getComputedStyle(t);return cs.webkitLineClamp==='2'&&Math.round(t.getBoundingClientRect().height)===56&&!!t.getAttribute('title');})()` },
    { name: 'pat-9: зазор между карточками 8 px', js: `(function(){var r=document.querySelector('#pat-card-9 .pat__phone');var c=r.querySelectorAll('.ds-card');var a=c[0].getBoundingClientRect();var b=c[1].getBoundingClientRect();return c.length===2&&Math.round(b.top-a.bottom)===8;})()` },
    { name: 'pat-6: тап по карточке делает её активной', js: `(function(){var c=document.querySelector('#pat-card-6 .ds-card');var before=getComputedStyle(c).borderTopColor;c.click();var on=getComputedStyle(c).borderTopColor;c.classList.remove('is-active');return before==='rgb(224, 224, 224)'&&on==='rgb(68, 138, 255)';})()` }
  ],

  leadCatalog: 'Карточка на мобиле: тянется по колонке, радиус 8, шапка 16/16/8, контент 12/16, действия в подвале под линией.',
  required: ['ds-card ds-card--outlined', 'ds-card__header', 'ds-card__title'],
  thumb: thumbOf('Card_DS')
};
