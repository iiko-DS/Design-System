// Размер иконки: 20 / 24 / 48, иконка живёт в цели 48 и не масштабируется от плотности строки.
import { makeRecipe } from './_lab.mjs';

export default makeRecipe({
  slug: 'icon-size',
  name: 'Icon size',
  folder: 'Icon-Size_DS',
  lead: 'Иконка в мобильном слое — три размера (20, 24 и 48 px), всегда в тач-цели 48 px и одного веса: плотность строки размер иконки не меняет. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций.',
  leadCatalog: 'Иконка на телефоне: 20 / 24 / 48 px, всегда в цели 48, не масштабируется от плотности строки.',
  checks: [
    { name: 'pat-0: базовая иконка — 24 px', js: `(function(){var r=document.querySelector('#pat-icon-size-0 .pat__panel');var i=r.querySelector('.ds-icon-group__icon');var b=i.getBoundingClientRect();return Math.round(b.width)===24&&Math.round(b.height)===24;})()` },
    { name: 'pat-4: три размера — 20, 24 и 48 px', js: `(function(){var r=document.querySelector('#pat-icon-size-4 .pat__panel');var w=[].slice.call(r.querySelectorAll('.ds-icon-group__icon')).map(function(i){return Math.round(i.getBoundingClientRect().width);});return w.indexOf(20)>=0&&w.indexOf(24)>=0&&w.indexOf(48)>=0;})()` },
    { name: 'pat-1: иконка 24 внутри цели 48', js: `(function(){var r=document.querySelector('#pat-icon-size-1 .pat__panel');var arrow=r.querySelector('.ds-arrow');var ic=r.querySelector('.ds-icon-group__icon');var a=arrow.getBoundingClientRect();var i=ic.getBoundingClientRect();return Math.round(a.width)>=48&&Math.round(i.width)===24;})()` },
    { name: 'pat-3: плотность строки не меняет иконку', js: `(function(){var r=document.querySelector('#pat-icon-size-3 .pat__panel');var w=[].slice.call(r.querySelectorAll('.ds-icon-group__icon')).map(function(i){return Math.round(i.getBoundingClientRect().width);});return w.length>=2&&w.every(function(x){return x===24;});})()` }
  ],
  required: ['ds-icon-group__icon']
});
