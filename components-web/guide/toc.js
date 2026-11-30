/* Подсветка текущего раздела в колонке «Содержание» (правый рельс гайда).
   Не компонент ДС — обвязка страницы-гайда. Ставит .is-active у ссылки,
   чей раздел сейчас читается (верх раздела выше линии 140 px от верха окна). */
(function () {
  'use strict';
  var toc = document.querySelector('.g-toc');
  if (!toc) return;
  var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
  var items = [];
  links.forEach(function (a) {
    var id = a.getAttribute('href').slice(1);
    var el = id ? document.getElementById(id) : null;
    if (el) items.push({ a: a, el: el });
  });
  if (!items.length) return;

  var current = null;

  function setActive() {
    var line = window.scrollY + 140;
    var found = items[0];
    for (var i = 0; i < items.length; i++) {
      if (items[i].el.getBoundingClientRect().top + window.scrollY <= line) found = items[i];
    }
    if (found === current) return;
    if (current) {
      current.a.classList.remove('is-active');
      current.a.removeAttribute('aria-current');
    }
    current = found;
    current.a.classList.add('is-active');
    current.a.setAttribute('aria-current', 'location');
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      setActive();
      ticking = false;
    });
  }, { passive: true });
  window.addEventListener('resize', setActive);

  setActive();
})();
