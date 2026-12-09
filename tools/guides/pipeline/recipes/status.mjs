// Рецепт Status: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-status-*).
// Паттерны статуса не про действие: статус неинтерактивен, поэтому живого интерактива нет.
import { labDemo, labHead, thumbOf } from './_lab.mjs';

export default {
  slug: 'status',
  name: 'Status',
  folder: 'Status_DS',

  lead: 'Статус на телефоне — знак и короткая подпись, есть плашка и текстовая форма. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций.',

  headExtra: labHead,

  // Обвязка примера: в pat-3 подпись статуса — длинная фраза (данные лабы), в одну
  // строку она не влезает в экран 375 и вылезала за подложку. Разрешаем перенос
  // только в этом примере; контракт «подпись в одну строку» проверяется в pat-8.
  css: '#pat-status-3 .ds-status--text .ds-status__label { white-space: normal; }',

  demo(p) {
    /* R96: заголовок «Бейдж с числом — только на крупной иконке» — в примере
       крупная иконка-кнопка с числовым бейджем и мелкая иконка с точкой. */
    if (p.id === 'pat-status-3') {
      return `<div class="pg-pat__phone"><div class="pat__panel" style="display:flex;align-items:center;gap:24px">` +
        `<div style="position:relative;display:inline-flex">` +
        `<button class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--filled" type="button" aria-label="Уведомления: 12 новых" style="width:48px;height:48px">` +
        `<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons i-notifications" data-ds-icon="1" aria-hidden="true"></span></span></span></button>` +
        `<span class="ds-badge ds-badge--counter ds-badge--negative" style="position:absolute;top:-6px;right:-6px">12</span>` +
        `</div>` +
        `<div style="position:relative;display:inline-flex">` +
        `<button class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text" type="button" aria-label="Уведомления: есть новые" style="width:40px;height:40px">` +
        `<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons i-notifications" data-ds-icon="1" aria-hidden="true"></span></span></span></button>` +
        `<span class="ds-badge ds-badge--point ds-badge--negative" style="position:absolute;top:0;right:0"></span>` +
        `</div>` +
        `<div class="ds-status ds-status--filled ds-status--neutral"><span class="ds-status__label">99+</span></div>` +
        `</div></div>` +
        `<p class="pg-pat__hint">Слева — иконка-кнопка 40 с числом 12, в центре — мелкая иконка с точкой без числа, справа — «99+» вместо трёхзначного счётчика.</p>`;
    }
    return labDemo(p);
  },

  script: '',

  checks: [
    { name: 'pat-3: крупная иконка 40 с числом, мелкая — с точкой, «99+»', js: `(function(){var r=document.querySelector('#pat-status-3');var counter=r.querySelector('.ds-badge--counter');var point=r.querySelector('.ds-badge--point');var big=r.querySelector('.ds-btn-icon');return !!counter&&!!point&&Math.round(big.getBoundingClientRect().width)===48&&Math.round(counter.getBoundingClientRect().height)===18&&/99\\+/.test(r.textContent);})()` },
    { name: 'pat-0: плашка 24 px, паддинги 4/6, зазор 4, радиус 8', js: `(function(){var r=document.querySelector('#pat-status-0');var s=r.querySelectorAll('.ds-status');var cs=getComputedStyle(s[0]);return s.length===4&&Math.round(s[0].getBoundingClientRect().height)===24&&cs.paddingTop==='4px'&&cs.paddingLeft==='6px'&&cs.paddingBottom==='4px'&&cs.paddingRight==='6px'&&cs.gap==='4px'&&cs.borderRadius==='8px';})()` },
    { name: 'pat-0: знак 16 x 16 в каждой плашке', js: `(function(){var ics=document.querySelectorAll('#pat-status-0 .ds-status__icon');var ok=ics.length===4;[].forEach.call(ics,function(i){var r=i.getBoundingClientRect();if(Math.round(r.width)!==16||Math.round(r.height)!==16)ok=false;});return ok;})()` },
    { name: 'pat-0: подпись на мобиле 12/16 Medium', js: `(function(){var cs=getComputedStyle(document.querySelector('#pat-status-0 .ds-status__label'));return cs.fontSize==='12px'&&cs.lineHeight==='16px'&&cs.fontWeight==='500';})()` },
    { name: 'pat-0: четыре типа — свои заливка и цвет текста', js: `(function(){var s=document.querySelectorAll('#pat-status-0 .ds-status');var exp=[['rgb(250, 250, 250)','rgb(97, 97, 97)'],['rgb(243, 252, 247)','rgb(20, 180, 86)'],['rgb(255, 252, 248)','rgb(234, 120, 6)'],['rgb(255, 248, 248)','rgb(255, 82, 82)']];return [].every.call(s,function(el,i){var cs=getComputedStyle(el);return cs.backgroundColor===exp[i][0]&&cs.color===exp[i][1];});})()` },
    { name: 'pat-2: текстовая форма — без фона, паддинги 0, высота 16', js: `(function(){var s=document.querySelector('#pat-status-2 .ds-status--accent');var cs=getComputedStyle(s);return cs.backgroundColor==='rgba(0, 0, 0, 0)'&&cs.paddingTop==='0px'&&cs.paddingLeft==='0px'&&Math.round(s.getBoundingClientRect().height)===16&&getComputedStyle(s.querySelector('.ds-status__label')).color==='rgb(68, 138, 255)';})()` },
    { name: 'pat-8: подпись статуса — одна строка, плашка по содержимому (24)', js: `(function(){var r=document.querySelector('#pat-status-8');var s=r.querySelector('.ds-status');var lbl=getComputedStyle(s.querySelector('.ds-status__label'));var ph=r.querySelector('.pat__phone').getBoundingClientRect();return lbl.whiteSpace==='nowrap'&&s.getBoundingClientRect().width<ph.width-1&&Math.round(s.getBoundingClientRect().height)===24;})()` },
    { name: 'pat-6: статус не кнопка — переход отдельной кнопкой', js: `(function(){var r=document.querySelector('#pat-status-6');var s=r.querySelector('.ds-status');return s.tagName==='SPAN'&&!s.closest('button, a')&&!/Проверить/.test(s.textContent)&&/Проверить/.test(r.querySelector('.ds-btn').textContent);})()` }
  ],

  leadCatalog: 'Статус на мобиле: знак 20 и подпись 14/20, плашка 32, текстом без фона, статус не кликается.',
  required: ['ds-status ds-status--', 'ds-status__label', 'ds-status__icon'],
  thumb: thumbOf('Status_DS')
};
