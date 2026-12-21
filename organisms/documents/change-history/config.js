/* Продуктовая конфигурация «Документы» для organisms.documents.change-history.
   Профили: document / card (Дата · Действие · Ответственный). Разметка и поведение —
   в organisms.base.change-history. */
(function () {
  'use strict';

  var COLUMNS = [
    { key: 'date', title: 'Дата', width: 'minmax(150px, 1fr)' },
    { key: 'action', title: 'Действие', width: 'minmax(220px, 2fr)' },
    { key: 'responsible', title: 'Ответственный', width: 'minmax(160px, 1.2fr)' }
  ];

  var PROFILES = {
    document: { title: 'История изменений', columns: COLUMNS, emptyText: 'Нет данных для отображения' },
    card: { title: 'История изменений', columns: COLUMNS, emptyText: 'Нет данных для отображения' }
  };

  var clone = window.DSBlockUtil.clone;
  function normalizeRows(input) {
    var src = input.rows !== undefined ? input.rows : (input.history !== undefined ? input.history : input.items);
    if (Object.prototype.toString.call(src) !== '[object Array]') return [];
    var out = [];
    for (var i = 0; i < src.length; i++) {
      var r = src[i];
      if (r === null || r === undefined) continue;
      if (typeof r === 'string') { out.push({ id: 'h' + i, date: '', action: r, responsible: '' }); continue; }
      var o = clone(r);
      if (o.id === undefined) o.id = 'h' + i;
      if (o.responsible === undefined) o.responsible = o.user !== undefined ? o.user : (o.author !== undefined ? o.author : '');
      if (o.action === undefined) o.action = o.event !== undefined ? o.event : (o.title !== undefined ? o.title : '');
      if (o.date === undefined) o.date = o.datetime !== undefined ? o.datetime : (o.createdAt !== undefined ? o.createdAt : '');
      out.push(o);
    }
    return out;
  }

  function resolve(input) {
    input = input || {};
    var key = String(input.profile || 'document');
    var profile = PROFILES[key];
    var needs = [];
    if (!profile) {
      needs.push('Профиль истории изменений «' + key + '» не описан в конфигурации «Документы» — требуется уточнение.');
      profile = PROFILES.document;
    }
    return {
      title: input.title || profile.title,
      showTitle: input.showTitle !== false,
      columns: clone(input.columns || profile.columns),
      rows: normalizeRows(input),
      emptyText: input.emptyText || profile.emptyText,
      clickableRows: input.clickableRows !== false,
      slots: input.slots || {},
      hooks: input.hooks || null,
      needsClarification: needs
    };
  }

  window.DocumentsChangeHistoryConfig = { profiles: PROFILES, columns: COLUMNS, resolve: resolve };
})();
