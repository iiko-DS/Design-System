/* Продуктовая конфигурация «Документы» для organisms.documents.filter-panel.
   Состав полей панели «Фильтры» и подписи; разметка/поведение — в organisms.base.filter-panel. */
(function () {
  'use strict';

  var FIELDS = {
    documentType: { id: 'documentType', type: 'multiselect', label: 'Тип документа', placeholder: 'Выберите тип документа' },
    status: { id: 'status', type: 'multiselect', label: 'Статус', placeholder: 'Выберите статус' },
    supplier: { id: 'supplier', type: 'multiselect', label: 'Поставщик', placeholder: 'Выберите поставщика' },
    recipient: { id: 'recipient', type: 'multiselect', label: 'Получатель', placeholder: 'Выберите получателя' }
  };

  var PROFILES = {
    /* Журнал документов: 3 поля из макета «Фильтры» (500×1024) */
    journal: {
      title: 'Фильтры', ariaLabel: 'Фильтры',
      fields: ['documentType', 'status', 'supplier']
    },
    /* Совместимый алиас короткого профиля */
    'journal-short': {
      title: 'Фильтры', ariaLabel: 'Фильтры',
      fields: ['documentType', 'status', 'supplier']
    },
    /* Расширенный фильтр журнала с «Получателем» */
    'journal-extended': {
      title: 'Фильтры', ariaLabel: 'Фильтры',
      fields: ['documentType', 'status', 'supplier', 'recipient']
    }
  };

  var clone = window.DSBlockUtil.clone;
  function optionsFrom(input, key) {
    var src = input.options || input;
    var list = src && Object.prototype.toString.call(src[key]) === '[object Array]' ? src[key] : [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (o === null || o === undefined) continue;
      if (typeof o === 'object') out.push({ value: o.value !== undefined ? String(o.value) : String(o.id !== undefined ? o.id : i), label: o.label !== undefined ? String(o.label) : String(o.value !== undefined ? o.value : o.id) });
      else out.push(String(o));
    }
    return out;
  }

  function resolve(input) {
    input = input || {};
    var key = String(input.profile || 'journal');
    var profile = PROFILES[key];
    var needs = [];
    if (!profile) {
      needs.push('Профиль панели фильтров «' + key + '» не описан в конфигурации «Документы» — требуется уточнение.');
      profile = PROFILES.journal;
    }
    var fields = [];
    (profile.fields || []).forEach(function (fid) {
      var def = FIELDS[fid];
      if (!def) return;
      var f = clone(def);
      f.options = optionsFrom(input, fid);
      fields.push(f);
    });
    if (Object.prototype.toString.call(input.fields) === '[object Array]') fields = clone(input.fields);
    var labels = Object.assign({ reset: 'Сбросить фильтры', cancel: 'Отмена', apply: 'Применить' }, input.labels || {});
    return {
      title: input.title || profile.title || 'Фильтры',
      ariaLabel: profile.ariaLabel || 'Фильтры',
      width: input.width || '500px',
      open: !!input.open,
      fixed: !!input.fixed,
      fields: fields,
      values: input.values && typeof input.values === 'object' ? clone(input.values) : {},
      labels: labels,
      resetAlwaysVisible: input.resetAlwaysVisible !== false,
      /* как в журнале «Документы»: крестик сброса в поле и пункт «Все» в мультиселекте */
      clearable: input.clearable !== false,
      selectAll: input.selectAll !== false,
      actions: Object.assign({ reset: true, cancel: true, apply: true }, input.actions || {}),
      parts: Object.assign({ close: true, footer: true }, input.parts || {}),
      closeOnApply: input.closeOnApply !== false,
      hooks: input.hooks || null,
      needsClarification: needs
    };
  }

  window.DocumentsFilterPanelConfig = {
    profiles: PROFILES,
    fields: FIELDS,
    resolve: resolve
  };
})();
