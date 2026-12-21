/* Продуктовая конфигурация «Документы» для molecules.documents.search-select.
   Профили поискового мультивыбора: накладные (панель 270×480), поставщики, документы, одиночный выбор.
   Разметка/поведение — в molecules.base.search-select. */
(function () {
  'use strict';

  var PROFILES = {
    invoices: {
      label: 'Накладные', placeholder: 'Выберите накладную', searchPlaceholder: 'Поиск',
      multiple: true, width: '320px', panelMaxHeight: '480px',
      parts: { trigger: true, search: true, selectAll: false, footer: false },
      labels: { empty: 'Накладные не найдены' }
    },
    'invoices-panel': {
      label: '', placeholder: '', searchPlaceholder: 'Поиск',
      multiple: true, embedded: true, width: '270px', panelMaxHeight: '480px',
      parts: { trigger: false, search: true, selectAll: false, footer: false },
      labels: { empty: 'Накладные не найдены' }
    },
    suppliers: {
      label: 'Поставщик', placeholder: 'Выберите поставщика', searchPlaceholder: 'Поиск',
      multiple: true, width: '320px', panelMaxHeight: '320px',
      parts: { trigger: true, search: true, selectAll: true, footer: true },
      labels: { empty: 'Поставщики не найдены', selectAll: 'Выбрать все', cancel: 'Отмена', apply: 'Применить' }
    },
    documents: {
      label: 'Документы', placeholder: 'Выберите документы', searchPlaceholder: 'Поиск',
      multiple: true, width: '320px', panelMaxHeight: '480px',
      parts: { trigger: true, search: true, selectAll: true, footer: true },
      labels: { empty: 'Документы не найдены', selectAll: 'Выбрать все', cancel: 'Отмена', apply: 'Применить' }
    },
    single: {
      label: 'Значение', placeholder: 'Выберите значение', searchPlaceholder: 'Поиск',
      multiple: false, width: '320px', panelMaxHeight: '320px',
      parts: { trigger: true, search: true, selectAll: false, footer: false },
      labels: { empty: 'Ничего не найдено' }
    }
  };

  var clone = window.DSBlockUtil.clone;
  function resolve(input) {
    input = input || {};
    var key = String(input.profile || 'invoices');
    var profile = PROFILES[key];
    var needs = [];
    if (!profile) {
      needs.push('Профиль поискового мультивыбора «' + key + '» не описан в конфигурации «Документы» — требуется уточнение.');
      profile = PROFILES.invoices;
    }
    var cfg = clone(profile);
    var direct = ['label', 'placeholder', 'searchPlaceholder', 'multiple', 'disabled', 'embedded', 'open', 'width', 'panelMaxHeight', 'options', 'value'];
    for (var i = 0; i < direct.length; i++) {
      var k = direct[i];
      if (input[k] !== undefined) cfg[k] = clone(input[k]);
    }
    cfg.labels = Object.assign({}, profile.labels || {}, input.labels || {});
    cfg.parts = Object.assign({ trigger: true, search: true, selectAll: false, footer: false }, profile.parts || {}, input.parts || {});
    cfg.profile = key;
    cfg.hooks = input.hooks || null;
    cfg.needsClarification = needs;
    return cfg;
  }

  window.DocumentsSearchSelectConfig = { profiles: PROFILES, resolve: resolve };
})();
