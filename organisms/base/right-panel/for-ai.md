# Right Panel — выжимка для сборки прототипов

Базовый организм ДС (DSBlocks id `organisms.base.right-panel`): правая панель-контейнер (Card ДС + Backdrop + слоты body/footer). Живой образец — [`demo.html`](demo.html). Для фильтров и выбора используй `organisms.documents.filter-panel` и `organisms.documents.product-picker`.

## Быстрый старт

1. Подключи блок: `<script src="…/connect.js" data-app="documents" data-blocks="organisms.base.right-panel" defer></script>`.
2. Поставь хост внутри контейнера с `position: relative`: `<div data-ds-block="organisms.base.right-panel" data-rp-title="Панель" data-rp-width="500px">…</div>`.
3. Содержимое передай дочерними узлами с `data-rp-slot="body"` и `data-rp-slot="footer"` или через `RightPanel.render(host, config, {body, footer})`.
4. Открывай `RightPanel.open(host)`, закрывай `RightPanel.close(host, reason)`; слушай `right-panel-close`.

## Параметры хоста

| Атрибут | Значение |
|---|---|
| data-rp-title | Заголовок панели |
| data-rp-aria-label | Доступное имя панели |
| data-rp-width | Ширина, по умолчанию `500px` |
| data-rp-open | Открыть панель сразу после рендера |
| data-rp-fixed | Фиксировать к окну (`position: fixed`) |
| data-rp-close / data-rp-footer = "off" | Отключить крестик / подвал |
| data-rp-config | JSON настроек `{title,width,open,fixed,parts,...}` |
| data-rp-slot (на дочерних) | Слоты `body`, `footer` — дочерние узлы хоста |


## API и события

- <code>RightPanel.render / mount / update(host, config, slots)</code>;
- <code>open(host)</code>, <code>close(host, reason)</code>, <code>closeAll(except)</code>, <code>isOpen(host)</code>, <code>setTitle(host, text)</code>, <code>getConfig(host)</code>.

- <code>right-panel-open</code> — <code>{blockId}</code>; <code>right-panel-close</code> — <code>{reason,blockId}</code>; <code>right-panel-rendered</code>.

## Правила

- Не копируй разметку `.rp` и CSS панели — используй блок.
- Для панели фильтров бери `organisms.documents.filter-panel`, для выбора товаров/услуг — `organisms.documents.product-picker`: они уже собирают содержимое и события.
- Панель должна находиться в позиционированном контейнере или иметь `data-rp-fixed`.
