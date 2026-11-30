# Иконки iiko ДС — отдельный файл Figma (проверено 2026-08-28)

## Почему иконок нет в основном файле ДС

Основной файл ДС — `CJBjyS1OnRXqiOqaXYVCVd`. Иконки в компонентах лежат как INSTANCE, ссылающийся на
**внешнюю библиотеку**, поэтому:

| Попытка | Результат |
|---|---|
| `nodes?ids=<icon>&depth=10` | `children: []` — вектора нет |
| `nodes?ids=<icon>&geometry=paths` | `fillGeometry: [{path: "M0 0L24 0L24 24L0 24L0 0Z"}]` — это КВАДРАТ 24×24, заглушка, а не глиф |
| `/v1/images/CJBjyS1OnRXqiOqaXYVCVd?ids=…&format=svg` | `images: {"56968:11854": null, …}` — «нет ссылки» для ВСЕХ 15 иконок |

Вывод: из основного файла иконку получить нельзя. Не тратить на это шаги.

## Рабочий источник

Файл иконок (дал юзер ссылкой): **`skjpVJUl8ir0JazrrPAMOW`** — «Icons (New)», **1193 иконки**.
`https://www.figma.com/design/skjpVJUl8ir0JazrrPAMOW/Icons--New-`

Тот же `.figma-token` имеет доступ (HTTP 200).

```bash
# 1) реестр имён → node_id (кешировать, файл большой)
curl -s "https://api.figma.com/v1/files/skjpVJUl8ir0JazrrPAMOW/components?page_size=500" \
     -H "X-Figma-Token: $(cat /opt/data/.figma-token)" -o /tmp/ds-kit/icons_file.json
# meta.components[] → {name: "info", node_id: "…"}

# 2) SVG-ссылки (здесь они НЕ null, в отличие от основного файла)
curl -s "https://api.figma.com/v1/images/skjpVJUl8ir0JazrrPAMOW?ids=<id1>,<id2>&format=svg" \
     -H "X-Figma-Token: …"
# → images: {id: "https://figma-alpha-api.s3…"} → скачать urllib
```

## Скрипты (в этом скилле, `scripts/`)

- `fetch_ds_icons.py [имена…]` — по именам выгружает SVG в `/opt/data/iiko-ds-web/icons/<name>.svg`.
  Без аргументов — набор для экрана «Настройки производства». Печатает `не найдено: [...]` — по СТОП-правилу
  такие иконки НЕ подменять похожими, а спросить юзера.
- `inject_icons.py [файл.html]` — подставляет SVG в слоты-маркеры `data-icon="<name>"`:
  `<span class="ds-input__icon" data-icon="schedule"></span>` → внутрь вставляется реальный SVG.
  Идемпотентен, нормализует `width/height` в 20 (геометрия не меняется). Печатает, каких иконок нет в `icons/`.

Порядок в работе: разметка со слотами `data-icon` → `fetch_ds_icons.py` → `inject_icons.py` → проверка
в `browser_console`, что все SVG видимы.

## Выгружено и проверено в этой сессии

`info` (1330 б), `schedule` (1094), `arrow_drop_up` (150), `arrow_drop_down` (152),
`keyboard_arrow_down` (208), `keyboard_arrow_up` (191), `help` (1966), `apps` (2684),
`attach_money` (1221). Не найдено по имени: `expand_more` (в ДС используется `keyboard_arrow_down`).

Имена в файле иконок = имена **Material Symbols**. Юзер подтвердил: «Все иконки взяты из
fonts.google.com/icons… можно и с сайта загружать если что» — то есть Google Fonts допустим как ФОЛБЭК.
Но по умолчанию тянуть из файла иконок Figma; и **никогда не скачивать из внешних CDN молча** — раньше
я взял Material с jsdelivr без спроса и получил «иконки не бери извне — я дам доступ к библиотеке».

## Перекраска: fill зашит в SVG

SVG из файла иконок приходят с `fill="#616161"` (цвет иконки из ДС) прямо в `<path>`:

```html
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" …>
  <path d="M12 15L7 10H17L12 15Z" fill="#616161"/>
</svg>
```

Поэтому цвет задаётся не правкой файла, а CSS-ом компонента (значение — токен ДС):

```css
.ds-input__icon svg { width: 20px; height: 20px; display: block; }
.ds-input__icon svg path { fill: currentColor; }        /* цвет наследуется от .ds-input__icon */
.ds-expansion__icon svg path,
.ds-expansion__arrow svg path { fill: currentColor; }
```

`.ds-input__icon` уже имеет `color: var(--ds-color-icon-primary)` (#616161); для акцентных мест
(иконка `info` в `Expansion panel --info`) — `color: var(--ds-color-icon-accent)` (#448AFF).

## Контрол числа (стрелки вверх/вниз)

Числовые поля в ДС — `Input number` (138×48) с контролом-стрелками (`Control number button`).
Реализация: две иконки `arrow_drop_up` / `arrow_drop_down` столбиком, каждая 20×12:

```css
.ds-input__stepper { display: flex; flex-direction: column; flex-shrink: 0;
                     color: var(--ds-color-icon-primary); }
.ds-input__stepper svg { width: 20px; height: 12px; display: block; }
.ds-input__stepper svg path { fill: currentColor; }
```

## Проверка (browser_console, без скриншотов)

```js
const svgs = [...document.querySelectorAll('.ds-input__icon svg, .ds-input__stepper svg, .ds-expansion__icon svg, .ds-btn__icon svg')];
svgs.length;                                             // ожидаемое число иконок (в этой сессии 13)
svgs.filter(s => s.getBoundingClientRect().width > 0).length;  // должно совпасть — иначе иконка не отрисовалась
getComputedStyle(document.querySelector('.ds-input__icon svg path')).fill;  // rgb(97,97,97) = #616161
```

Признак незаменённого слота: `data-icon` в разметке остался, а `<svg>` внутри нет → `inject_icons.py`
не нашёл файл в `icons/`.
