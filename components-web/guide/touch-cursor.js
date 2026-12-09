/* Тач-курсор дизайн-системы (R98 -> R104, 09.12.2026).
   ТОЛЬКО примеры паттернов поведения мобильных гайдов: контейнер .pg-pat__stage.
   Шапка страницы, стенды, десктопные страницы и остальные блоки гайда курсор не получают.
   Кружок один и тот же: 44 x 44, пунктир, виден только при наведении и только на устройствах с мышью. */
(function () {
  'use strict';
  if (window.__dsTouchCursor) return;
  window.__dsTouchCursor = true;
  if (!window.matchMedia || !window.matchMedia('(hover: hover)').matches) return;

  var STAGE = '.pg-pat__stage';
  var SEL = [
    '.ds-btn', '.ds-btn-icon', '.ds-chips', '.ds-select-item', '.ds-menu-item',
    '.ds-list-item', '.ds-tab', '.ds-checkbox', '.ds-radio', '.ds-slide-toggle',
    '.ds-sidenav-item', '.ds-expansion', '.ds-tree-item', '.ds-input-number-but-icon__button',
    '.ds-elements', '.ds-elements-2', '.ds-search', '.ds-input', '.ds-hint-content__icon',
    '[data-sheet-open]',
    'button', 'a[href]', 'input', 'select', 'textarea',
    '[role="button"]', '[role="tab"]', '[role="option"]', '[role="menuitem"]', '[role="switch"]', '[role="checkbox"]'
  ].join(',');

  function init() {
    if (!document.querySelector(STAGE)) return;

    var dot = document.createElement('div');
    dot.className = 'pg-touch';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);

    function place(el) {
      if (!el) { dot.classList.remove('is-on'); return; }
      var r = el.getBoundingClientRect();
      dot.style.left = (r.left + r.width / 2) + 'px';
      dot.style.top = (r.top + r.height / 2) + 'px';
      dot.classList.add('is-on');
    }

    function fromEvent(e) {
      var t = e.target;
      if (!t || !t.closest) return null;
      var stage = t.closest(STAGE);
      if (!stage) return null;
      var el = t.closest(SEL);
      return el && stage.contains(el) ? el : null;
    }

    document.addEventListener('mouseover', function (e) { place(fromEvent(e)); });
    document.addEventListener('mouseleave', function () { dot.classList.remove('is-on'); });
    window.addEventListener('scroll', function () { dot.classList.remove('is-on'); }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
