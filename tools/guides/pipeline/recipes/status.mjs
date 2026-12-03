// Рецепт Status: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-status-*).
// Паттерны статуса не про действие: статус неинтерактивен, поэтому живого интерактива нет.
import { labDemo, labHead, thumbOf } from './_lab.mjs';

export default {
  slug: 'status',
  name: 'Status',
  folder: 'Status_DS',

  lead: 'Статус на телефоне — пара «знак 20 px + короткая подпись 14/20 Medium»: плашка 32 px (паддинги 6/8, зазор 6, радиус 8), текстовая форма без фона 20 px. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций.',

  headExtra: labHead,

  // Обвязка примера: в pat-3 подпись статуса — длинная фраза (данные лабы), в одну
  // строку она не влезает в экран 375 и вылезала за подложку. Разрешаем перенос
  // только в этом примере; контракт «подпись в одну строку» проверяется в pat-8.
  css: '#pat-status-3 .ds-status--text .ds-status__label { white-space: normal; }',

  demo(p) {
    return labDemo(p);
  },

  script: '',

  checks: [
    { name: 'pat-0: плашка 32 px, паддинги 6/8, зазор 6, радиус 8', js: `(function(){var r=document.querySelector('#pat-status-0');var s=r.querySelectorAll('.ds-status');var cs=getComputedStyle(s[0]);return s.length===4&&Math.round(s[0].getBoundingClientRect().height)===32&&cs.paddingTop==='6px'&&cs.paddingLeft==='8px'&&cs.paddingBottom==='6px'&&cs.paddingRight==='8px'&&cs.gap==='6px'&&cs.borderRadius==='8px';})()` },
    { name: 'pat-0: знак 20 x 20 в каждой плашке', js: `(function(){var ics=document.querySelectorAll('#pat-status-0 .ds-status__icon');var ok=ics.length===4;[].forEach.call(ics,function(i){var r=i.getBoundingClientRect();if(Math.round(r.width)!==20||Math.round(r.height)!==20)ok=false;});return ok;})()` },
    { name: 'pat-0: подпись на мобиле 14/20 Medium', js: `(function(){var cs=getComputedStyle(document.querySelector('#pat-status-0 .ds-status__label'));return cs.fontSize==='14px'&&cs.lineHeight==='20px'&&cs.fontWeight==='500';})()` },
    { name: 'pat-0: четыре типа — свои заливка и цвет текста', js: `(function(){var s=document.querySelectorAll('#pat-status-0 .ds-status');var exp=[['rgb(250, 250, 250)','rgb(97, 97, 97)'],['rgb(243, 252, 247)','rgb(20, 180, 86)'],['rgb(255, 252, 248)','rgb(234, 120, 6)'],['rgb(255, 248, 248)','rgb(255, 82, 82)']];return [].every.call(s,function(el,i){var cs=getComputedStyle(el);return cs.backgroundColor===exp[i][0]&&cs.color===exp[i][1];});})()` },
    { name: 'pat-2: текстовая форма — без фона, паддинги 0, высота 20', js: `(function(){var s=document.querySelector('#pat-status-2 .ds-status--accent');var cs=getComputedStyle(s);return cs.backgroundColor==='rgba(0, 0, 0, 0)'&&cs.paddingTop==='0px'&&cs.paddingLeft==='0px'&&Math.round(s.getBoundingClientRect().height)===20&&getComputedStyle(s.querySelector('.ds-status__label')).color==='rgb(68, 138, 255)';})()` },
    { name: 'pat-8: подпись статуса — одна строка, плашка по содержимому', js: `(function(){var r=document.querySelector('#pat-status-8');var s=r.querySelector('.ds-status');var lbl=getComputedStyle(s.querySelector('.ds-status__label'));var ph=r.querySelector('.pat__phone').getBoundingClientRect();return lbl.whiteSpace==='nowrap'&&s.getBoundingClientRect().width<ph.width-1&&Math.round(s.getBoundingClientRect().height)===32;})()` },
    { name: 'pat-6: статус не кнопка — переход отдельной кнопкой', js: `(function(){var r=document.querySelector('#pat-status-6');var s=r.querySelector('.ds-status');return s.tagName==='SPAN'&&!s.closest('button, a')&&!/Проверить/.test(s.textContent)&&/Проверить/.test(r.querySelector('.ds-btn').textContent);})()` }
  ],

  leadCatalog: 'Статус на мобиле: знак 20 и подпись 14/20, плашка 32, текстом без фона, статус не кликается.',
  required: ['ds-status ds-status--', 'ds-status__label', 'ds-status__icon'],
  thumb: thumbOf('Status_DS')
};
