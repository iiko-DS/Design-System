/* Продуктовая конфигурация «Документы» для molecules.documents.tabs-bar.
   Наборы вкладок журнала и карточки документа; разметка и поведение — в molecules.base.tabs-bar. */
(function () {
  'use strict';

  var PROFILES = {
    /* Журнал документов: Активные / Неактивные / Удалённые */
    journal: {
      ariaLabel: 'Документы',
      items: [
        { id: 'active', label: 'Активные' },
        { id: 'inactive', label: 'Неактивные' },
        { id: 'deleted', label: 'Удалённые' }
      ],
      active: 'active'
    },
    /* Журнал: Распределено / Не распределено / Удалённые */
    'journal-distribution': {
      ariaLabel: 'Документы',
      items: [
        { id: 'distributed', label: 'Распределено' },
        { id: 'undistributed', label: 'Не распределено' },
        { id: 'deleted', label: 'Удалённые' }
      ],
      active: 'distributed'
    },
    /* Карточка: Детали / Товары / История */
    card: {
      ariaLabel: 'Разделы документа',
      items: [
        { id: 'details', label: 'Детали' },
        { id: 'goods', label: 'Товары' },
        { id: 'history', label: 'История' }
      ],
      active: 'details'
    },
    /* Карточка акта разбора/переработки: Детали / Продукты / История */
    'card-products': {
      ariaLabel: 'Разделы документа',
      items: [
        { id: 'details', label: 'Детали' },
        { id: 'products', label: 'Продукты' },
        { id: 'history', label: 'История' }
      ],
      active: 'details'
    }
  };

  var clone = window.DSBlockUtil.clone;

  function resolve(input) {
    input = input || {};
    var key = String(input.profile || 'journal');
    var profile = PROFILES[key];
    var needs = [];
    if (!profile) {
      needs.push('Профиль вкладок «' + key + '» не описан в конфигурации «Документы» — требуется уточнение.');
      profile = PROFILES.journal;
    }
    var items = clone(profile.items);
    var counts = input.counts || {};
    items.forEach(function (it) {
      if (counts[it.id] !== undefined && counts[it.id] !== null) it.count = counts[it.id];
      else if (it.count === undefined) it.count = '';
    });
    if (Object.prototype.toString.call(input.items) === '[object Array]') items = clone(input.items);
    var active = input.active !== undefined && input.active !== null && input.active !== '' ? String(input.active) : profile.active;
    return {
      ariaLabel: input.ariaLabel || profile.ariaLabel || 'Вкладки',
      level: input.level === 2 ? 2 : 1,
      items: items,
      active: active,
      parts: { counters: input.counters !== false },
      needsClarification: needs
    };
  }

  window.DocumentsTabsBarConfig = {
    profiles: PROFILES,
    resolve: resolve
  };
})();
