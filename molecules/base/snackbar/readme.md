# molecules.base.snackbar — базовая молекула DSBlocks

Базовая молекула <code>molecules.base.snackbar</code> — всплывающее сообщение внизу экрана на компоненте Snackbar ДС: короткий результат (<code>single</code>) и ход операции (<code>complex</code>: описание, полоса прогресса, вращающаяся иконка).

Единственный источник HTML, CSS и поведения: `molecules/base/snackbar/`. Продуктовые разделы используют базовую молекулу как есть — своих разновидностей у снекбара нет.

Положение: по центру внизу, **16 px от нижнего края макета** (макет заканчивается за 24 px до низа окна → `bottom: 40px`); снекбар не прижимается к краю макета вплотную (заказчик 24.12.2026).

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.base.snackbar" defer></script>

<div id="snack" data-ds-block="molecules.base.snackbar"></div>
```

### Параметры хоста

| Атрибут | Значение |
|---|---|
| data-sb-kind | `single` (результат) или `complex` (ход операции) |
| data-sb-status | статус сообщения: `success`, `error`, `warning`, `info` — иконка по гайду Snackbar ДС (см. «Настройки») |
| data-sb-title | текст сообщения |
| data-sb-description | описание в complex (например, «Обработано 4 из 9 · проведено 4 · 44 %») |
| data-sb-progress | прогресс 0…100 (complex) |
| data-sb-icon | имя иконки ДС (по умолчанию `check_circle` / `autorenew`; при `status` — иконка статуса) |
| data-sb-duration | автозакрытие, мс; `0` — не закрывать |
| data-sb-open | открыть сразу после отрисовки |
| data-sb-config | JSON настроек (альтернатива атрибутам) |

## API и события

- <code>Snackbar.render / mount / update(host, config)</code> — построить снекбар;
- <code>Snackbar.show(host, config)</code> — показать (обновляет настройки и открывает); <code>hide(host, reason)</code>, <code>isOpen(host)</code>;
- <code>setProgress(host, percent, text)</code>, <code>setTitle</code>, <code>setDescription</code>, <code>setIcon(host, name, spin)</code>, <code>getConfig</code>;
- <code>snackbar-show</code> — <code>{kind,title,blockId}</code>; <code>snackbar-hide</code> — <code>{reason,blockId}</code> (bubbles).

## Настройки

| Ключ | По умолчанию | Смысл |
|---|---|---|
| kind | `single` | режим: `single` / `complex` |
| theme | `dark` | `dark` / `light` |
| status | `''` | статус сообщения: `success` → `check_circle`, `error` → `error`, `warning` → `warning`, `info` → `info`; пусто — иконка по режиму (успех) |
| title | `''` | текст сообщения |
| description | `''` | описание (только complex) |
| icon | `check_circle` / `autorenew` | иконка ДС; при `show` по умолчанию — иконка статуса, иначе по режиму; явный `icon` важнее `status` |
| spin | по режиму | вращение иконки (complex) |
| progress | `null` | 0…100, полоса прогресса (complex) |
| duration | `5000` | автозакрытие, мс; `0` — не закрывать; при наведении таймер на паузе |
| pauseOnHover | `true` | пауза автозакрытия при наведении |
| ids | `{}` | id внутренних узлов (`box`, `title`, `description`, `icon`, `progress`) для совместимости со страницей |

## Доступность

- Корневой узел — <code>role="status" aria-live="polite"</code>; иконка <code>aria-hidden="true"</code>.
- Смена иконки на лету поддерживается `icons/icons.js` (лигатура в том же узле): блок вызывает <code>DSIcons.apply</code> после смены текста иконки.
- При <code>prefers-reduced-motion: reduce</code> вращение иконки замедлено.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
