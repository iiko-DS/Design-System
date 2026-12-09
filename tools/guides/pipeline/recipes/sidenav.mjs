// Рецепт Sidenav: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-sidenav-*),
// плюс живой выбор пункта, закрытие крестиком и тапом по затемнению.
import { labDemo, labHead, ibase, ACTIVE_CSS, thumbOf } from './_lab.mjs';

const HINT_ITEM = '<p class="pg-pat__hint">Живой пример: тап по пункту делает его активным.</p>';
const HINT_CLOSE = '<p class="pg-pat__hint">Живой пример: крестик, тап по затемнению и кнопка «назад» закрывают панель.</p>';
const HINT_HEAD = '<p class="pg-pat__hint">Иконка панели в шапке — постоянная точка входа.</p>';

export default {
  slug: 'sidenav',
  name: 'Sidenav',
  folder: 'Sidenav_DS',

  lead: 'Панель навигации на телефоне: модальная панель поверх затемнения, два уровня, закрытие крестиком, тапом по затемнению и выбором пункта. На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и живые.',

  headExtra: labHead,

  css: `${ACTIVE_CSS['ds-sidenav-item']}
  .pat__panel { width: 100%; }
  /* Шапка панели — компонент ds-sidenav-header (L1 expanded). У ds-sidenav-view__header
     в ДС задана колонка, поэтому «заголовок + крестик» в нём накладываются. */
  .pat__panel .ds-sidenav-header--l1.ds-sidenav-header--expanded {
    display: flex; flex-direction: row; align-items: center; justify-content: space-between;
    height: 56px; padding: 0 16px; box-sizing: border-box;
  }
  .pat__panel .ds-sidenav-header--l1 .ds-sidenav-header__label { color: var(--ds-color-text-inversive, #fff); }
  .pat__panel .ds-sidenav-header__close { background: none; height: auto; }
  .pat__panel .ds-sidenav-header__close .material-icons { color: var(--ds-color-text-inversive, #fff); }
  `,

  demo(p) {
    let h = labDemo(p);
    /* R96: «Скрытая навигация хуже видимой» — в примере видимая часть навигации. */
    if (p.id === 'pat-sidenav-14') {
      h += `<div class="ds-tabs" role="tablist" aria-label="Разделы">` +
        `<button class="ds-tab ds-tab--active" role="tab" aria-selected="true" type="button">Заказы</button>` +
        `<button class="ds-tab" role="tab" aria-selected="false" type="button">Меню</button>` +
        `<button class="ds-tab" role="tab" aria-selected="false" type="button">Склад</button>` +
        `</div>`;
      return h + `<p class="pg-pat__hint">Часть разделов остаётся видимой полосой вкладок, остальное — в панели по бургеру.</p>`;
    }
    // В лабе пункты 3-го уровня нарисованы без класса уровня, из-за чего теряют
    // min-height 48 из sidenav-mobile.css. Возвращаем класс компонента (R88: правда у ДС).
    if (/ds-sidenav-item__l3/.test(p.body || '')) {
      h = h.replace(/class="ds-sidenav-item"/g, 'class="ds-sidenav-item ds-sidenav-item--l3"');
    }
    // Шапка панели: ds-sidenav-view__header -> компонент ds-sidenav-header --l1 --expanded.
    h = h.replace(/class="ds-sidenav-view__header"/g, 'class="ds-sidenav-header ds-sidenav-header--l1 ds-sidenav-header--expanded"');
    h = h.replace(/class="ds-sidenav-view__label"/g, 'class="ds-sidenav-header__label"');
    const hasPanel = /ds-sidenav-view/.test(p.body || '');
    const hasClose = /ds-sidenav-header__close/.test(p.body || '');
    const hasScrim = /phone__scrim/.test(p.body || '');
    const hasHead = /phone__head/.test(p.body || '');
    let hint = '';
    if (hasPanel) hint += HINT_ITEM;
    if (hasClose || hasScrim) hint += HINT_CLOSE;
    if (hasHead) hint += HINT_HEAD;
    return h + hint;
  },

  script: ibase + `
(function () {
  var D = window.__demo;
  D.on(document, '.pat__panel .ds-sidenav-item', 'click', function (el) {
    var box = el.closest('.pat__panel');
    [].forEach.call(box.querySelectorAll('.ds-sidenav-item'), function (x) {
      x.style.background = ''; x.style.color = '';
    });
    el.style.background = 'var(--ds-color-accent-500, #448AFF)';
    el.style.color = 'var(--ds-color-text-inversive, #fff)';
  });
  D.on(document, '.pat__panel .ds-sidenav-header__close', 'click', function (el) {
    var view = el.closest('.pat__panel').querySelector('.ds-sidenav-view');
    if (view) view.style.display = 'none';
  });
  D.on(document, '.pat__panel .phone__scrim', 'click', function (el) {
    var view = el.closest('.pat__panel').querySelector('.ds-sidenav-view');
    if (view) view.style.display = 'none';
  });
  D.on(document, '.pat__panel .phone__head > .material-icons:first-child', 'click', function (el) {
    var view = el.closest('.pat__panel').querySelector('.ds-sidenav-view');
    if (view) view.style.display = '';
  });
})();
`,

  checks: [
    { name: 'pat-0: панель шире 240 px (360 по компоненту, на телефоне — по колонке)', js: `(function(){var r=document.querySelector('#pat-sidenav-0 .pat__panel');var v=r.querySelector('.ds-sidenav-view');var w=v.getBoundingClientRect().width;return w>300&&w<=361;})()` },
    { name: 'pat-2: два уровня — l2-хедер и l3-пункты на месте', js: `(function(){var r=document.querySelector('#pat-sidenav-2 .pat__panel');return !!r.querySelector('.ds-sidenav-header--l2')&&r.querySelectorAll('.ds-sidenav-item__l3').length>=3;})()` },
    { name: 'pat-2: строка 1-го уровня 56, третьего — 44', js: `(function(){var r=document.querySelector('#pat-sidenav-2 .pat__panel');var a=Math.round(r.querySelector('.ds-sidenav-item--l1').getBoundingClientRect().height);var b=Math.round(r.querySelector('.ds-sidenav-item__l3').closest('.ds-sidenav-item').getBoundingClientRect().height);return a>=54&&a<=58&&b>=46&&b<=50;})()` },
    { name: 'pat-3: тап по пункту делает его активным', js: `(function(){var r=document.querySelector('#pat-sidenav-3 .pat__panel');var it=r.querySelectorAll('.ds-sidenav-item');it[1].click();var bg=getComputedStyle(it[1]).backgroundColor;var first=getComputedStyle(it[0]).backgroundColor;return bg==='rgb(68, 138, 255)'&&first!==bg;})()` },
    { name: 'pat-5: крестик закрывает панель', js: `(function(){var r=document.querySelector('#pat-sidenav-5 .pat__panel');var v=r.querySelector('.ds-sidenav-view');r.querySelector('.ds-sidenav-header__close').click();var ok=getComputedStyle(v).display==='none';v.style.display='';return ok;})()` },
    { name: 'pat-8: тап по затемнению закрывает панель', js: `(function(){var r=document.querySelector('#pat-sidenav-8 .pat__panel');var v=r.querySelector('.ds-sidenav-view');var sc=r.querySelector('.phone__scrim');if(!sc)return false;sc.click();var ok=getComputedStyle(v).display==='none';v.style.display='';return ok;})()` },
    { name: 'pat-8: затемнение перекрывает контент', js: `(function(){var r=document.querySelector('#pat-sidenav-8 .pat__panel');var sc=r.querySelector('.phone__scrim');if(!sc)return false;var s=getComputedStyle(sc);return s.position==='absolute'&&parseFloat(s.opacity)>0;})()` },
    { name: 'pat-4: иконка панели всегда в шапке', js: `(function(){var r=document.querySelector('#pat-sidenav-4 .pat__panel');var h=r.querySelector('.phone__head');return !!h&&!!h.querySelector('.material-icons');})()` }
  ],

  leadCatalog: 'Панель навигации на телефоне: модальный режим поверх затемнения, два уровня, закрытие крестиком, затемнением и выбором пункта.',
  required: ['ds-sidenav-view'],
  thumb: thumbOf('Sidenav_DS')
};
