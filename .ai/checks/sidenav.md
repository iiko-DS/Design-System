# Sidenav — уточнения (дельта к `.ai/check-standard.md`)

- шапка панели | собирается из компонента `ds-sidenav-header ds-sidenav-header--l1 ds-sidenav-header--expanded` (высота 56, `__label` + `__close`), а не из `ds-sidenav-view__header`: в ДС у него `flex-direction: column`, поэтому «заголовок + крестик» накладываются | sidenav-view.css (03.12) + приёмка 01.12
- крестик | у `.ds-sidenav-header__close` в css белая подложка (`background: #ffffff`) — на тёмной панели снимается обвязкой страницы | sidenav-header.css (косяк ДС)
- цвет заголовка | белый только внутри `--l1`; у `--l2` заголовок тёмный на белом (`--ds-color-sidenav-header-l2-text-color`) | sidenav-header.css
- пункты 3-го уровня | в лабе нарисованы без класса уровня — `min-height: 48` не работает; нужен `ds-sidenav-item--l3` | sidenav-mobile.css
