// Текстовые элементы интерфейса: основной текст и подписи, кегль и поведение длинных значений.
import { makeRecipe } from './_lab.mjs';

export default makeRecipe({
  slug: 'text-ui',
  name: 'UI components',
  folder: 'UI-Components_DS',
  lead: 'Текстовые элементы интерфейса: основной текст 14–16 px, подписи сверху и снизу — 12 px, длинное значение переносится, а не обрезается. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций.',
  leadCatalog: 'Текстовые элементы: основной текст 14–16, подписи 12, длинное значение переносится, строка на всю ширину.',
  checks: [
    { name: 'pat-0: основной текст не мельче 14 px', js: `(function(){var r=document.querySelector('#pat-text-ui-0 .pat__panel');var el=r.querySelector('.ds-text-ui');if(!el)return false;var fs=parseFloat(getComputedStyle(el).fontSize);return fs>=14;})()` },
    { name: 'pat-1: подписи сверху и снизу — 12 px', js: `(function(){var r=document.querySelector('#pat-text-ui-1 .pat__panel');var up=r.querySelector('.ds-text-ui__label-up');var down=r.querySelector('.ds-text-ui__label-down');if(!up||!down)return false;return parseFloat(getComputedStyle(up).fontSize)>=12&&parseFloat(getComputedStyle(down).fontSize)>=12;})()` },
    { name: 'pat-3: контейнер текста на всю ширину, строки внутри не выходят за него', js: `(function(){var r=document.querySelector('#pat-text-ui-3 .pat__panel');var box=r.querySelector('.ds-text-ui');if(!box)return false;var pr=r.getBoundingClientRect(), bb=box.getBoundingClientRect();var inside=[].slice.call(box.querySelectorAll('*')).every(function(el){return el.getBoundingClientRect().right<=bb.right+1;});return Math.abs(bb.width-pr.width)<=1&&inside;})()` },
    { name: 'pat-14: длинный текст переносится, а не уходит за экран', js: `(function(){var r=document.querySelector('#pat-text-ui-14 .pat__panel');if(r.scrollWidth>r.clientWidth+1)return false;var el=r.querySelector('.ds-text-ui__list-item')||r.querySelector('.ds-text-ui');return !!el&&el.scrollWidth<=el.clientWidth+1;})()` }
  ],
  required: ['ds-text-ui']
});
