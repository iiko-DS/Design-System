// Рецепт Divider: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-divider-*).
// Паттерны разделителя не про действие: линия неинтерактивна, поэтому живого интерактива нет.
import { labDemo, labHead, thumbOf } from './_lab.mjs';

export default {
  slug: 'divider',
  name: 'Divider',
  folder: 'Divider_DS',

  lead: 'Разделитель на телефоне — линия 1 px цветом #E0E0E0 без паддингов и радиуса: full-width между секциями и inset с отступом 16 px между связанными строками. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций.',

  headExtra: labHead,

  css: '',

  demo(p) {
    let h = labDemo(p);
    /* Иконки chevron_right в библиотеке ДС нет — заменяем на существующую keyboard_arrow_right. */
    h = h.replace(/>chevron_right</g, '>keyboard_arrow_right<');
    return h;
  },

  script: '',

  checks: [
    { name: 'pat-0: линия 1 px #E0E0E0, без паддингов и рамки', js: `(function(){var d=document.querySelector('#pat-divider-0 .ds-divider');var cs=getComputedStyle(d);return Math.round(d.getBoundingClientRect().height)===1&&cs.backgroundColor==='rgb(224, 224, 224)'&&cs.borderTopStyle==='none'&&cs.paddingTop==='0px'&&cs.marginTop==='0px';})()` },
    { name: 'pat-1: inset — отступ 16 px с обеих сторон', js: `(function(){var r=document.querySelector('#pat-divider-1');var d=r.querySelector('.ds-divider');var cs=getComputedStyle(d);var ph=r.querySelector('.pat__phone').getBoundingClientRect().width;return cs.marginLeft==='16px'&&cs.marginRight==='16px'&&Math.abs(d.getBoundingClientRect().width-(ph-32))<=1;})()` },
    { name: 'pat-7: full-width между секциями, inset между строками', js: `(function(){var r=document.querySelector('#pat-divider-7');var ds=r.querySelectorAll('.ds-divider');var ph=r.querySelector('.pat__phone').getBoundingClientRect().width;return ds.length===2&&Math.abs(ds[0].getBoundingClientRect().width-ph)<=1&&Math.abs(ds[1].getBoundingClientRect().width-(ph-32))<=1;})()` },
    { name: 'pat-5: dashed — пунктир 1 px цветом #E0E0E0, без заливки', js: `(function(){var r=document.querySelector('#pat-divider-5');var solid=r.querySelector('.ds-divider--m:not(.ds-divider--dashed)');var dash=r.querySelector('.ds-divider--dashed');var cs=getComputedStyle(dash);return Math.round(solid.getBoundingClientRect().height)===1&&Math.round(dash.getBoundingClientRect().height)===1&&cs.borderTopStyle==='dashed'&&cs.borderTopWidth==='1px'&&cs.borderTopColor==='rgb(224, 224, 224)'&&cs.backgroundColor==='rgba(0, 0, 0, 0)';})()` },
    { name: 'pat-16: lite-линия внутри блока — уже на 32 и по центру', js: `(function(){var r=document.querySelector('#pat-divider-16');var ds=r.querySelectorAll('.ds-divider');var ph=r.querySelector('.pat__phone').getBoundingClientRect().width;var cs=getComputedStyle(ds[0]);return Math.abs(ds[0].getBoundingClientRect().width-(ph-32))<=1&&cs.marginTop==='8px'&&cs.marginBottom==='8px'&&Math.abs(ds[1].getBoundingClientRect().width-ph)<=1;})()` },
    { name: 'pat-14: строки 48 px, линия 1 px между ними', js: `(function(){var r=document.querySelector('#pat-divider-14');var rows=r.querySelectorAll('.pat__phone > div');var d=r.querySelector('.ds-divider');return rows.length===2&&Math.round(rows[0].getBoundingClientRect().height)===48&&Math.round(rows[1].getBoundingClientRect().height)===48&&Math.round(d.getBoundingClientRect().height)===1&&/keyboard_arrow_right/.test(d.previousElementSibling.innerHTML);})()` }
  ],

  leadCatalog: 'Разделитель на мобиле: 1 px #E0E0E0, full-width между секциями и inset 16 между строками.',
  required: ['ds-divider ds-divider--m'],
  thumb: thumbOf('Divider_DS')
};
