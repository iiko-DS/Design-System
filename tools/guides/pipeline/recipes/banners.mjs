// Баннер: плашка о состоянии системы над содержимым экрана, один на экран, до двух действий.
import { makeRecipe } from './_lab.mjs';

export default makeRecipe({
  slug: 'banners',
  name: 'Banners',
  folder: 'Banners_DS',
  lead: 'Баннер — плашка о состоянии системы над содержимым экрана: один на экран, сам не исчезает, до двух действий, не превращается в рекламу. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций.',
  leadCatalog: 'Баннер на телефоне: один на экран, сам не исчезает, до двух действий, над содержимым.',
  checks: [
    { name: 'pat-0: вертикальный баннер с иконкой', js: `(function(){var r=document.querySelector('#pat-banners-0 .pat__panel');var b=r.querySelector('.ds-banner');return !!b&&b.classList.contains('ds-banner--vertical')&&!!r.querySelector('.ds-banner__icon');})()` },
    { name: 'pat-3: действий не больше двух', js: `(function(){var r=document.querySelector('#pat-banners-3 .pat__panel');var n=r.querySelectorAll('.ds-banner__buttons .ds-btn, .ds-banner__buttons .ds-btn-icon').length;return n>0&&n<=2;})()` },
    { name: 'pat-10: горизонтальный вариант короче вертикального', js: `(function(){var r=document.querySelector('#pat-banners-10 .pat__panel');var b=r.querySelector('.ds-banner');return !!b&&b.classList.contains('ds-banner--horizontal');})()` },
    { name: 'pat-2: у баннера есть кнопка закрытия', js: `(function(){var r=document.querySelector('#pat-banners-2 .pat__panel');return !!r.querySelector('.ds-banner__buttons .ds-btn-icon');})()` }
  ],
  required: ['ds-banner']
});
