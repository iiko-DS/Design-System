// Рецепт Autocomplete: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-autocomplete-*),
// плюс живой ввод: строка фильтрует список блюд под полем.
import { makeRecipe } from './_lab.mjs';

export default makeRecipe({
  slug: 'autocomplete',
  name: 'Autocomplete',
  folder: 'Autocomplete_DS',
  lead: 'Автодополнение на телефоне повторяет десктопный компонент: поле и список подсказок под ним. На этой странице только паттерны поведения; каждое демо повторяет лабораторию рекомендаций, ввод в поле фильтрует список.',
  leadCatalog: 'Автодополнение на мобиле: поле 48, пункт списка 68, список под полем с углами 12 и потолком в пять пунктов.',
  css: '',
  script: `(function () {
  function norm(s) { return (s || '').toLowerCase().replace(/\\s+/g, ' ').trim(); }
  [].forEach.call(document.querySelectorAll('.pat__panel .ds-autocomplete-form__input-frame input'), function (inp) {
    var panel = inp.closest('.pat__panel');
    if (!panel) return;
    var items = function () { return [].slice.call(panel.querySelectorAll('.ds-menu-item')); };
    inp.addEventListener('input', function () {
      var q = norm(inp.value);
      items().forEach(function (it) { it.hidden = q ? norm(it.textContent).indexOf(q) < 0 : false; });
    });
  });
})();`,
  checks: [
    { name: 'pat-0: поле 48 px и тянется по ширине панели', js: `(function(){var r=document.querySelector('#pat-autocomplete-0');var f=r.querySelector('.ds-autocomplete-form__input-frame');var p=r.querySelector('.pat__phone');return Math.round(f.getBoundingClientRect().height)===48&&Math.abs(f.getBoundingClientRect().width-p.getBoundingClientRect().width)<=1;})()` },
    { name: 'pat-0: список из трёх пунктов стоит под полем', js: `(function(){var r=document.querySelector('#pat-autocomplete-0');var f=r.querySelector('.ds-autocomplete-form__input-frame');var l=r.querySelector('.ds-menu-container');return !!l&&l.querySelectorAll('.ds-menu-item').length===3&&l.getBoundingClientRect().top>=f.getBoundingClientRect().bottom-1;})()` },
    { name: 'ввод «Кар» оставляет «Карбонару», пустое поле возвращает все', js: `(function(){var r=document.querySelector('#pat-autocomplete-0');var inp=r.querySelector('.ds-autocomplete-form__input-frame input');var items=r.querySelectorAll('.ds-menu-item');inp.value='Кар';inp.dispatchEvent(new Event('input'));var shown=[].slice.call(items).filter(function(x){return !x.hidden;}).map(function(x){return x.textContent.trim();});inp.value='';inp.dispatchEvent(new Event('input'));var back=[].slice.call(items).filter(function(x){return !x.hidden;}).length;return shown.length===1&&/Карбонара/.test(shown[0])&&back===3;})()` },
    { name: 'поле — input с доступным плейсхолдером и иконкой стрелки', js: `(function(){var r=document.querySelector('#pat-autocomplete-0');var inp=r.querySelector('.ds-autocomplete-form__input-frame input');return !!inp&&inp.tagName==='INPUT'&&!!inp.getAttribute('placeholder')&&!!r.querySelector('.ds-autocomplete-form__icon');})()` }
  ],
  required: ['ds-autocomplete-form__input-frame', 'ds-menu-item'],
});
