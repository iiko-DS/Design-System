/* Продуктовая конфигурация «Документы» для molecules.documents.alert-dialog.
   Наборы действий и стили кнопок подтверждений из макетов «Dialog alert»; разметка и поведение —
   в molecules.base.alert-dialog. Тексты заголовка/описания передаёт страница (данные), профиль
   задаёт только состав действий и стили. */
(function () {
  'use strict';

  var ACTIONS = {
    cancel: { label: 'Отмена', style: 'neutral-outlined' },
    discard: { label: 'Без сохранения', style: 'neutral-outlined' },
    save: { label: 'Сохранить', style: 'accent-filled', primary: true },
    post: { label: 'Провести', style: 'positive-filled', primary: true },
    apply: { label: 'Применить', style: 'accent-filled', primary: true },
    delete: { label: 'Удалить', style: 'negative-filled', primary: true },
    close: { label: 'Закрыть', style: 'accent-filled', primary: true },
    'stay-invoice': { label: 'Остаться в накладной', style: 'accent-filled' },
    'go-invoices': { label: 'Перейти в список накладных', style: 'accent-filled', primary: true },
    obey: { label: 'Повинуюсь', style: 'accent-filled', primary: true },
    'confirm-check': { label: 'Провести', style: 'accent-filled', primary: true }
  };

  var PROFILES = {
    'save-changes': { title: 'Сохранить изменения?', actions: ['cancel', 'discard', 'save'] },
    'post-invoice': { title: 'Провести накладную?', actions: ['cancel', 'post'] },
    'delete-product': { title: 'Удалить товар', actions: ['cancel', 'delete'] },
    'delete-position': { title: 'Удалить позиции?', actions: ['cancel', 'delete'] },
    'delete-document': { title: 'Удалить документ?', actions: ['cancel', 'delete'] },
    'delete-invoice': { title: 'Удалить накладную', actions: ['cancel', 'delete'], parts: { close: false } },
    'info-invoice': { title: 'Информация', actions: ['stay-invoice', 'go-invoices'], actionsLayout: 'column', parts: { close: false } },
    attention: { title: 'Внимание!', actions: ['obey'], parts: { close: false } },
    result: { title: 'Проведение завершено', actions: ['close'] },
    confirm: { title: 'Подтвердите действие', actions: ['cancel', 'apply'] },
    /* Проверка перед проведением: описание и итог в подвале (summary) передаёт страница */
    check: { title: 'Проверка перед проведением', actions: ['cancel', 'confirm-check'], parts: { summary: true } }
  };

  var clone = window.DSBlockUtil.clone;
  function actionDefs(keys) {
    var out = [];
    for (var i = 0; i < (keys || []).length; i++) {
      var key = keys[i];
      if (!ACTIONS[key]) continue;
      var a = clone(ACTIONS[key]);
      a.key = key;
      out.push(a);
    }
    return out;
  }

  function resolve(input) {
    input = input || {};
    var key = String(input.profile || 'confirm');
    var profile = PROFILES[key];
    var needs = [];
    if (!profile) {
      needs.push('Профиль диалога «' + key + '» не описан в конфигурации «Документы» — требуется уточнение.');
      profile = PROFILES.confirm;
    }
    var actions = profile.actions ? actionDefs(profile.actions) : [];
    if (Object.prototype.toString.call(input.actions) === '[object Array]') actions = clone(input.actions);
    return {
      open: !!input.open,
      title: input.title !== undefined && input.title !== null && input.title !== '' ? String(input.title) : profile.title,
      description: input.description !== undefined && input.description !== null ? String(input.description) : '',
      actions: actions,
      actionsLayout: input.actionsLayout || profile.actionsLayout || 'row',
      summary: input.summary !== undefined && input.summary !== null ? String(input.summary) : '',
      parts: Object.assign({ close: true, description: true, content: true, footer: true, summary: false }, profile.parts || {}, input.parts || {}),
      closeOnBackdrop: input.closeOnBackdrop !== false,
      closeOnEsc: input.closeOnEsc !== false,
      hooks: input.hooks || null,
      needsClarification: needs
    };
  }

  window.DocumentsAlertDialogConfig = {
    profiles: PROFILES,
    actions: ACTIONS,
    resolve: resolve
  };
})();
