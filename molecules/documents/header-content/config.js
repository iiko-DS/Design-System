/* Продуктовая конфигурация «Документы» для molecules.documents.header-content.
   Единственный источник продуктовых правил: типы документов, режимы, статусы, состав/порядок/приоритет
   действий, меню и уточнения. Подключается resources.js манифеста до header-content.js; читается
   адаптером DocumentsHeaderContent. Разметка, CSS и поведение — в базовой молекуле molecules.base.header-content. */
(function () {
  'use strict';

  window.DocumentsHeaderContentConfig = {
    parts: {
      arrow: true,
      subtitle: false,
      status: true,
      after: false,
      search: true,
      actions: true,
      menu: true
    },
    journal: {
      title: 'Документы',
      parts: {
        arrow: false,
        subtitle: false,
        status: false,
        after: false,
        search: true,
        actions: true,
        menu: false
      },
      actions: ['refresh', 'filters', 'create']
    },
    /* экран «Проводки по счёту» (PB-4641 · PB-8725): та же шапка, что у журнала и карточки —
       стрелка «Назад», подпись-ссылка «Тип № документа», заголовок, поиск, фильтр с Бейджем, «Сохранить» */
    postings: {
      title: 'Проводки по счёту',
      parts: { arrow: true, subtitle: true, status: false, after: false, search: true, actions: true, menu: false },
      actions: ['postingsFilters', 'postingsSave'],
      search: { placeholder: 'Номер, контрагент, комментарий', ariaLabel: 'Поиск по проводкам', title: 'Поиск по проводкам' }
    },
    /* экран «Счета и проводки» (план счетов): та же шапка, что у журнала «Документы» — H1 «Счета»,
       поиск, «Скачать» (иконка-кнопка) и «Настроить справочник» (акцентная кнопка) */
    accounts: {
      title: 'Счета',
      parts: { arrow: false, subtitle: false, status: false, after: false, search: true, actions: true, menu: false },
      actions: ['accountsDownload', 'accountsSetup'],
      search: { placeholder: 'Название, код или тип счёта', ariaLabel: 'Поиск по счетам', title: 'Поиск по счетам' }
    },
    card: {
      backIcon: { source: 'base', name: 'arrow-back', material: 'arrow_back' },
      menuIcon: { source: 'base', name: 'more-vert', material: 'more_vert' }
    },
    title: {
      withNumber: '{type} № {number}',
      withoutNumber: '{type}'
    },
    statuses: {
      draft: { label: 'Черновик', className: 'ds-status ds-status--warning ds-status--filled' },
      posted: { label: 'Проведён', className: 'ds-status ds-status--positive ds-status--filled' }
    },
    actions: {
      refresh: {
        label: 'Обновить', ariaLabel: 'Обновить', title: 'Обновить',
        icon: 'sync', iconSource: 'material', iconOnly: true, style: 'accent-filled', priority: 10,
        domId: 'btnRefresh'
      },
      filters: {
        label: 'Фильтры', ariaLabel: 'Фильтры', title: 'Фильтры',
        icon: 'filter_list', iconSource: 'material', iconOnly: true, style: 'accent-filled', priority: 20,
        domId: 'btnHeaderFilters', attrs: { 'aria-haspopup': 'dialog' }
      },
      /* раскрывающийся список: иконка раскрытия — СПРАВА (RULES-web §19: «справа только направление
         или раскрытие»), подпись слева; aria-haspopup/aria-expanded обязательны */
      create: {
        label: 'Создать', icon: 'arrow_drop_down', iconSource: 'material', iconPosition: 'right',
        style: 'positive-filled', priority: 30, primary: true,
        domId: 'btnCreate', attrs: { 'aria-haspopup': 'menu', 'aria-expanded': 'false' }
      },
      save: { label: 'Сохранить', style: 'accent-filled', priority: 20, role: 'secondary' },
      post: { label: 'Провести', style: 'positive-filled', priority: 30, primary: true, role: 'primary' },
      writeOff: { label: 'Списать', style: 'positive-filled', priority: 30, primary: true, role: 'primary' },
      edit: { label: 'Изменить', style: 'accent-filled', priority: 30, primary: true, role: 'primary' },

      /* Переход к проводкам (PB-4641): пункт меню ⋮ «Проводки» — у всех типов (кнопки в шапке нет,
         заказчик 23.12.2026: «Счета и проводки убрать под 3 точки», «переделать в проводки»);
         нет права на проводки (input.postings === false) — пункта нет */
      postings: {
        label: 'Проводки', ariaLabel: 'Проводки', title: 'Проводки',
        icon: 'account_balance_wallet', iconSource: 'material', style: 'neutral-outlined', priority: 20,
        domId: 'btnPostings'
      },

      /* шапка экрана «Проводки по счёту»: фильтр — иконка-кнопка с бейджем ДС точкой (как «Все фильтры»
         журнала: ds-badge--point) и «Сохранить» (черновик проводки) */
      postingsFilters: {
        label: 'Фильтры', ariaLabel: 'Фильтры', title: 'Фильтры',
        icon: 'filter_list', iconSource: 'material', iconOnly: true, style: 'neutral-outlined', priority: 20,
        domId: 'btnOpenFilters', attrs: { 'aria-haspopup': 'dialog' },
        badge: { className: 'ds-badge ds-badge--point ds-badge--negative filter-dot', id: 'postingsFilterBadge', hidden: true }
      },
      postingsSave: {
        label: 'Сохранить', style: 'accent-filled', priority: 30, primary: true, domId: 'btnPostingsSave'
      },

      /* шапка экрана «Счета и проводки»: «Скачать» — иконка-кнопка (как «Обновить» в журнале),
         «Настроить справочник» — акцентная кнопка с иконкой (как «Создать» в журнале) */
      accountsDownload: {
        label: 'Скачать', ariaLabel: 'Скачать', title: 'Скачать',
        icon: 'download', iconSource: 'material', iconOnly: true, style: 'neutral-outlined', priority: 10,
        domId: 'btnAccountsDownload'
      },
      accountsSetup: {
        label: 'Настроить справочник', icon: 'edit', iconSource: 'material',
        style: 'accent-filled', priority: 20, primary: true, domId: 'btnAccountsSetup'
      }
    },
    types: {
      'purchase-invoice': { label: 'Приходная накладная', rule: 'draft-standard' },
      'expense-invoice': { label: 'Расходная накладная', rule: 'draft-standard', postings: 'menu' },
      'return-supplier': { label: 'Возврат поставщику', rule: 'draft-standard', aliases: ['return-to-supplier'] },
      'return-customer': { label: 'Возврат от покупателя', rule: 'draft-standard', aliases: ['return-from-customer'] },
      'cooking-act': { label: 'Акт приготовления', rule: 'draft-standard' },
      'service-acceptance': { label: 'Акт приема услуг', rule: 'draft-standard', aliases: ['service-acceptance-act', 'Акт приёма услуг'] },
      'service-provision': { label: 'Акт оказания услуг', rule: 'draft-standard', postings: 'menu', aliases: ['service-provision-act'] },
      'sale-act': { label: 'Акт реализации', rule: 'draft-standard' },
      'processing-act': { label: 'Акт переработки', rule: 'draft-standard' },
      'disassembly-act': { label: 'Акт разбора', rule: 'draft-standard' },
      'internal-transfer': { label: 'Внутреннее перемещение', rule: 'draft-internal-transfer' },
      'write-off-act': { label: 'Акт списания', rule: 'draft-write-off' }
    },
    rules: {
      'draft-standard': {
        modes: ['create', 'edit'], status: 'draft', search: true,
        actions: ['save', 'post'], menu: true,
        menuItems: [
          { label: 'Копировать', action: 'copy', icon: { source: 'material', name: 'content_copy' } },
          { label: 'Удалить', action: 'delete', icon: { source: 'material', name: 'delete' }, negative: true }
        ]
      },
      'draft-internal-transfer': {
        modes: ['create', 'edit'], status: 'draft', search: false,
        actions: ['save', 'post'], menu: true,
        menuItems: [
          { label: 'Копировать', action: 'copy', icon: { source: 'material', name: 'content_copy' } },
          { label: 'Удалить', action: 'delete', icon: { source: 'material', name: 'delete' }, negative: true }
        ]
      },
      'draft-write-off': {
        modes: ['create', 'edit'], status: 'draft', search: false,
        actions: ['save', 'writeOff'], menu: true,
        titleCreate: 'Новый акт списания',
        menuItems: [
          { label: 'Копировать', action: 'copy', icon: { source: 'material', name: 'content_copy' } },
          { label: 'Удалить', action: 'delete', icon: { source: 'material', name: 'delete' }, negative: true }
        ]
      },
      'view-posted': {
        modes: ['view'], status: 'posted', search: true,
        actions: ['postings'], menu: true, postings: 'menu',
        menuItems: [
          { label: 'Изменить', action: 'edit', icon: { source: 'material', name: 'edit' } },
          { label: 'Продублировать', action: 'duplicate', icon: { source: 'material', name: 'content_copy' } },
          { label: 'Удалить', action: 'delete', icon: { source: 'material', name: 'delete' }, negative: true }
        ]
      }
    },
    menu: {
      items: [],
      pendingLabel: '',
      needsClarification: false
    },
    clarifications: {
      writeOffEdit: 'Правило «Новый акт списания» задано для создания; для редактирования черновика по типу применено по аналогии — требует уточнения.',
      modeStatus: 'Сочетание режима и статуса вне create/edit+draft и view+posted не задано — требуется уточнение.',
      buttonIcons: 'Иконки кнопок Сохранить / Провести / Списать / Изменить в источнике не заданы — кнопки без иконок.'
    }
  };
})();
