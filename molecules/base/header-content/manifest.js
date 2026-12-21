/* DSBlocks manifest: базовая молекула «header-content» — шапка раздела / документа.
   Единственный источник реализации: molecules/base/header-content/ (render/mount в js + css + иконки).
   Хост страницы: <header data-ds-block="molecules.base.header-content" data-hc-*></header>;
   разметку строит HeaderContent.render/mount/update по settings из этого манифеста и параметрам хоста.
   Продуктовые разновидности (например, molecules.documents.header-content) регистрируются
   с parent: 'molecules.base.header-content', хранят правила в config.js и не дублируют HTML/CSS/поведение.
   Формат — docs/ds-blocks.md; правила выбора — docs/blocks-architecture.md. */
DSBlocks.register({
  id: 'molecules.base.header-content',
  title: 'Header Content — базовая молекула',
  description: 'Шапка раздела/документа: стрелка назад, заголовок с подзаголовком, статус, дополнительные элементы, поиск, действия (основные и дополнительные) и меню дополнительных действий. База для продуктовых разновидностей (molecules.documents.header-content и будущие разновидности приложений).',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.1.0',
  platforms: ['desktop'],
  resources: {
    css: ['header-content.css'],
    js: ['../../../blocks/shared/block-util.js', 'header-content.js'],
    assets: [
      'icon-arrow-back.svg',
      'icon-search.svg',
      'icon-edit.svg',
      'icon-add.svg',
      'icon-close.svg',
      'icon-search-off.svg',
      'icon-more-vert.svg'
    ]
  },
  settings: {
    parts: {
      arrow: true,
      subtitle: true,
      status: true,
      after: true,
      search: true,
      actions: true,
      menu: false
    },
    title: 'Заголовок раздела',
    subtitle: 'Подзаголовок раздела',
    status: {
      label: 'Активная',
      className: 'ds-status ds-status--accent ds-status--filled'
    },
    after: {
      text: 'с 01.10.2024',
      icon: 'edit'
    },
    search: {
      ariaLabel: 'Поиск',
      title: 'Поиск',
      placeholder: 'Search text',
      clearLabel: 'Очистить',
      closeLabel: 'Закрыть поиск'
    },
    actions: [
      { label: 'Button', icon: 'add', style: 'neutral-filled' },
      { label: 'Button', icon: 'add', style: 'neutral-filled' },
      { label: 'Button', icon: 'add', style: 'neutral-filled' }
    ],
    menu: {
      icon: { source: 'base', name: 'more-vert' },
      ariaLabel: 'Дополнительные действия',
      items: [
        { label: 'Печать', action: 'print' },
        { label: 'Копировать', action: 'copy' },
        { divider: true },
        { label: 'Удалить', action: 'delete' }
      ]
    }
  },
  keywords: ['header', 'header-content', 'шапка раздела', 'шапка документа', 'заголовок', 'статус', 'поиск', 'действия', 'меню действий', 'молекула', 'базовая'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
