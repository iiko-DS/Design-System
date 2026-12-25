/* Продуктовая конфигурация «Документы» для molecules.documents.table-toolbar.
   Продуктовые правила: профили панели (журнал документов, таблицы товаров/услуг/продуктов),
   состав действий, подписи и точки совместимости с существующей страницей documents.html.
   Разметка, CSS и поведение — в базовой молекуле molecules.base.table-toolbar. */
(function () {
  'use strict';

  /* Кнопки полосы — outlined (как основное действие полосы accent-outlined); заказчик 22.12.2026:
     «если кнопки в полосе outlined — то везде outlined» */
  var ACTIONS = {
    'add-product': {
      label: 'Добавить товар', icon: { source: 'material', name: 'add' }, iconPosition: 'left',
      style: 'neutral-outlined', priority: 10, kind: 'add-product'
    },
    'add-products': {
      label: 'Добавить продукты', icon: { source: 'material', name: 'add' }, iconPosition: 'left',
      style: 'neutral-outlined', priority: 10, kind: 'add-products'
    },
    'add-service': {
      label: 'Добавить услугу', icon: { source: 'material', name: 'add' }, iconPosition: 'left',
      style: 'neutral-outlined', priority: 10, kind: 'add-service'
    },
    'replace-product': {
      label: 'Заменить продукт', icon: { source: 'material', name: 'add' }, iconPosition: 'left',
      style: 'neutral-outlined', priority: 10, kind: 'replace-product'
    }
  };

  var PROFILES = {
    journal: {
      title: 'Фильтры:',
      parts: { title: true, after: false, filters: true, chips: true, selection: true, actions: true },
      selectionLabel: 'Выбрано: {n}',
      clearLabel: 'Очистить выбор',
      primaryAction: {
        key: 'post', label: 'Провести', countTemplate: 'Провести: {n}',
        style: 'accent-outlined', showInDefault: false, allowEmpty: false
      },
      actions: [],
      /* ID для совместимости с существующей страницей documents.html:
         блок владеет разметкой, страница находит узлы по этим id и передаёт данные. */
      ids: {
        root: 'tblBar', title: 'listTitle', selection: 'selInfo', count: 'selCount',
        clear: 'btnClearSel', primary: 'btnPost', filters: 'filterFields', selectionAfter: 'selAfter'
      }
    },
    goods: {
      title: 'Товары',
      parts: { title: true, after: false, filters: false, chips: false, selection: false, actions: true },
      actions: ['add-product']
    },
    services: {
      title: 'Услуги',
      parts: { title: true, after: false, filters: false, chips: false, selection: false, actions: true },
      actions: ['add-service']
    },
    products: {
      title: 'Продукты',
      parts: { title: true, after: false, filters: false, chips: false, selection: false, actions: true },
      actions: ['replace-product']
    },
    ingredients: {
      title: 'Ингредиенты',
      parts: { title: true, after: false, filters: false, chips: false, selection: false, actions: true },
      actions: ['add-products']
    },
    table: {
      title: 'Позиции',
      parts: { title: true, after: false, filters: false, chips: false, selection: false, actions: true },
      actions: []
    }
  };

  var clone = window.DSBlockUtil.clone;
  function actionDefs(keys) {
    var out = [], n = 0;
    for (var i = 0; i < (keys || []).length; i++) {
      var key = keys[i];
      if (!ACTIONS[key]) continue;
      var a = clone(ACTIONS[key]);
      a.key = key;
      a.action = a.kind || key;
      a.priority = (a.priority === undefined ? n * 10 : a.priority);
      out.push(a);
      n++;
    }
    out.sort(function (x, y) { return (x.priority || 0) - (y.priority || 0); });
    return out;
  }

  window.DocumentsTableToolbarConfig = {
    profiles: PROFILES,
    actions: ACTIONS,
    resolve: function (input) {
      input = input || {};
      var profileKey = String(input.profile || input.profileKey || 'journal');
      var profile = PROFILES[profileKey];
      var needs = [];
      if (!profile) {
        needs.push('Профиль панели «' + profileKey + '» не описан в конфигурации «Документы» — требуется уточнение.');
        profile = PROFILES.table;
      }
      var cfg = {
        title: input.title !== undefined && input.title !== null && String(input.title) !== '' ? String(input.title) : profile.title,
        mode: input.mode === 'selection' ? 'selection' : 'default',
        size: input.size === 'm' ? 'm' : 's',
        selectedCount: Math.max(0, Number(input.count !== undefined ? input.count : input.selectedCount) || 0),
        parts: clone(profile.parts),
        selectionLabel: profile.selectionLabel || 'Выбрано: {n}',
        clearLabel: profile.clearLabel || 'Очистить выбор',
        primaryAction: profile.primaryAction ? clone(profile.primaryAction) : null,
        actions: input.actionKeys ? actionDefs(input.actionKeys) : actionDefs(profile.actions || []),
        slots: clone(profile.slots || {}),
        ids: clone(profile.ids || {}),
        hooks: input.hooks || null,
        autoMode: input.autoMode !== false,
        autoReset: input.autoReset !== false,
        needsClarification: needs
      };
      if (input.parts && typeof input.parts === 'object') {
        for (var k in input.parts) if (Object.prototype.hasOwnProperty.call(input.parts, k)) cfg.parts[k] = !!input.parts[k];
      }
      if (input.primaryAction && typeof input.primaryAction === 'object') {
        cfg.primaryAction = cfg.primaryAction || {};
        for (var p in input.primaryAction) if (Object.prototype.hasOwnProperty.call(input.primaryAction, p)) cfg.primaryAction[p] = input.primaryAction[p];
      }
      if (input.ids && typeof input.ids === 'object') {
        for (var idKey in input.ids) if (Object.prototype.hasOwnProperty.call(input.ids, idKey)) cfg.ids[idKey] = input.ids[idKey];
      }
      if (input.selectionLabel) cfg.selectionLabel = String(input.selectionLabel);
      if (input.clearLabel) cfg.clearLabel = String(input.clearLabel);
      if (Object.prototype.toString.call(input.actions) === '[object Array]') cfg.actions = clone(input.actions);
      return cfg;
    }
  };
})();
