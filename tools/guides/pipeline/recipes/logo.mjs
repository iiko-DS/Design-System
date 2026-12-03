// Рецепт Logo: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-logo-*).
// Паттерны знака не про действие: знак — брендовый ассет, а не кнопка.
import { labDemo, labHead, thumbOf } from './_lab.mjs';

export default {
  slug: 'logo',
  name: 'Logo',
  folder: 'Logo_DS',

  lead: 'Знак в мобильном слое — брендовый ассет с собственной спецификацией: высота 72 px у корня и вектора (syrve — 70,9), плоский, без своих скруглений и теней. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций.',

  headExtra: labHead,

  css: '',

  demo(p) {
    return labDemo(p);
  },

  script: '',

  checks: [
    { name: 'pat-0: высота знака iiko 72, вектора syrve — 70,9', js: `(function(){var r=document.querySelector('#pat-logo-0');var iiko=r.querySelector('.ds-logo-iiko');var si=r.querySelector('.ds-logo-iiko__vector');var sv=r.querySelector('.ds-logo-syrve__vector');return Math.round(iiko.getBoundingClientRect().height)===72&&Math.round(si.getBoundingClientRect().height)===72&&Math.abs(sv.getBoundingClientRect().height-70.9)<0.5;})()` },
    { name: 'pat-0: ширина знаков — 72 и 70,9 px', js: `(function(){var r=document.querySelector('#pat-logo-0');var si=r.querySelector('.ds-logo-iiko__vector').getBoundingClientRect().width;var sv=r.querySelector('.ds-logo-syrve__vector').getBoundingClientRect().width;return Math.abs(si-72)<0.5&&Math.abs(sv-70.9)<0.5;})()` },
    { name: 'pat-0: векторы знаков плоские — без рамки и скруглений', js: `(function(){var r=document.querySelector('#pat-logo-0');return [].slice.call(r.querySelectorAll('.ds-logo-iiko__vector, .ds-logo-syrve__vector')).every(function(v){var s=getComputedStyle(v);return s.borderTopLeftRadius==='0px'&&s.borderTopWidth==='0px'&&s.backgroundImage==='none';});})()` },
    { name: 'pat-2: знак плоский — без своих скруглений и тени', js: `(function(){var r=document.querySelector('#pat-logo-2');var cs=[].slice.call(r.querySelectorAll('.ds-logo-iiko__vector, .ds-logo-syrve__vector'));return cs.length>0&&cs.every(function(v){var s=getComputedStyle(v);return s.borderTopLeftRadius==='0px'&&s.boxShadow==='none'&&s.backgroundImage==='none';});})()` },
    { name: 'pat-3: в шапке только заголовок, знак — в карточке', js: `(function(){var r=document.querySelector('#pat-logo-3');var head=r.querySelector('.phone__head');var card=r.querySelector('.phone__card');return head.querySelectorAll('.ds-logo-iiko, .ds-logo-syrve').length===0&&!!head.querySelector('.phone__title')&&Math.round(card.querySelector('.ds-logo-iiko').getBoundingClientRect().height)===72;})()` },
    { name: 'pat-5: один знак на экран и он в шапке', js: `(function(){var r=document.querySelector('#pat-logo-5');var all=r.querySelectorAll('.ds-logo-iiko, .ds-logo-syrve');return all.length===1&&!!r.querySelector('.phone__head .ds-logo-iiko')&&r.querySelectorAll('.phone__card .ds-logo-iiko').length===0;})()` },
    { name: 'pat-14: в шапке знак 72, полная версия 150 — отдельно', js: `(function(){var r=document.querySelector('#pat-logo-14');var head=r.querySelector('.phone__head .ds-logo-iiko__vector').getBoundingClientRect().width;var full=r.querySelector('.ds-logo-syrve__vector').getBoundingClientRect().width;return Math.abs(head-72)<0.5&&full>=140;})()` }
  ],

  leadCatalog: 'Знак на мобиле: 72 px по спецификации бренда (syrve 70,9), плоский, в шапке вместо названия сервиса.',
  required: ['ds-logo-iiko', 'ds-logo-syrve'],
  thumb: thumbOf('Logo_DS')
};
