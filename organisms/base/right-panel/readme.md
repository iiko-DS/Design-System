# organisms.base.right-panel — базовый организм DSBlocks

Базовый организм <code>organisms.base.right-panel</code> — правая выезжающая панель-контейнер: Card ДС с заголовком и крестиком, слоты тела и подвала, затемнение Backdrop, закрытие по Esc и подложке.

Единственный источник HTML, CSS и поведения: `organisms/base/right-panel/`. Используется как каркас для `organisms.base.filter-panel` и `organisms.base.picker-panel`; продуктовые разновидности не требуются.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="organisms.base.right-panel" defer></script>

<div data-ds-block="organisms.base.right-panel"
     data-rp-title="Панель" data-rp-width="500px">
  <div data-rp-slot="body">…тело панели…</div>
  <div data-rp-slot="footer">…кнопки…</div>
</div>
```

### Параметры хоста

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

## Доступность

- <code>role="dialog"</code>, <code>aria-label</code>; крестик — кнопка с <code>aria-label="Закрыть"</code> и Enter/Space.
- Закрытие по Esc и клику по подложке; после закрытия фокус возвращается на элемент-инициатор.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
