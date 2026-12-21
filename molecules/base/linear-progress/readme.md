# molecules.base.linear-progress — базовая молекула DSBlocks

Базовая молекула <code>molecules.base.linear-progress</code> — карточка хода операции: заголовок, счётчик, процент и полоса прогресса 4 px. Паттерн — Linear progress Angular Material (`.mdc-linear-progress`), цвета и типографика — токены ДС.

Единственный источник HTML, CSS и поведения: `molecules/base/linear-progress/`.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.base.linear-progress" defer></script>

<div id="runProgress" data-ds-block="molecules.base.linear-progress"></div>
```

### Параметры хоста

| Атрибут | Значение |
|---|---|
| data-lp-value | значение 0…100 |
| data-lp-title | заголовок карточки (например, «Проведение документов») |
| data-lp-count | текст счётчика (например, «Обработано 4 из 9 · проведено 4») |
| data-lp-percent | текст процента (по умолчанию `<value> %`) |
| data-lp-aria-label | aria-label полосы |
| data-lp-open | показать сразу после отрисовки |
| data-lp-config | JSON настроек (альтернатива атрибутам) |

## API и события

- <code>LinearProgress.render / mount / update(host, config)</code> — построить карточку;
- <code>set(host, {value, count, percentText, title})</code> — обновить значение и подписи без перерисовки;
- <code>show(host)</code>, <code>hide(host)</code>, <code>isOpen(host)</code>, <code>getConfig(host)</code>;
- <code>linear-progress-change</code> — <code>{value, blockId}</code> (bubbles).

## Настройки

| Ключ | По умолчанию | Смысл |
|---|---|---|
| value | `0` | значение 0…100 (округляется) |
| title | `''` | заголовок карточки |
| count | `''` | счётчик под заголовком |
| percentText | `null` | текст процента; `null` — `<value> %` |
| ariaLabel | `Ход операции` | aria-label полосы |
| parts | `{head:true,count:true,percent:true}` | видимые части шапки |
| ids | `{}` | id внутренних узлов (`count`, `percent`, `indicator`, `bar`, `root`) |

## Доступность

- Контейнер — <code>role="status" aria-live="polite"</code>; полоса — <code>role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow</code>, значение обновляется в <code>set</code>.
- Индикатор — <code>transform: scaleX(value/100)</code> с переходом 250 ms (как в Angular Material).

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
