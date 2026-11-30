# Визуальная верификация прототипа + фикс невидимых Checkbox/Radio

Сессия 2026-08-28, второй прототип по референсу («Подтверждение заказа», `prototypes/order-confirmation.html`).
Здесь: как проверять глазами, класс дефектов, который computed-стили НЕ ловят, и измеренные параметры
компонентов, добавленных в библиотеку (Stepper, Slide toggle) + экспорт логотипа.

## 1. Зрение: статус зависит от модели, проверять фактом

- На vision-модели (`deepseek-v4-flash-vision-exp`) вложение юзера приходит **картинкой в контекст** — видно
  напрямую. На не-vision модели то же сообщение приходит **путём к файлу**.
- `browser_vision` возвращает в контекст рендер текущей страницы: в ответе стоит маркер
  «Image loaded into your context — you can see it natively now».
- Раньше в SKILL.md было записано «зрения нет, инструментов image/vision в системе нет» — НЕВЕРНО, юзер
  поймал («Теперь ты видишь картинку?»). Не фиксировать негативные утверждения про инструменты: проверять.

## 2. Класс дефектов, невидимый для DOM-проверок

**Симптом:** на скриншоте радиокнопки отсутствуют — только тексты «Любой сотрудник / Менеджер / Руководитель».
**При этом слой (1) чист:** элементы есть, `.ds-radio__box` = 20×20, цвета из токенов, `console` без ошибок.

**Причина:** `components/selection.css` рисует глифы шрифтовой лигатурой:

```css
.ds-checkbox__box::before { content: 'check_box_outline_blank'; }
```

Это работает только при подключённом шрифте Material Icons. В прототипах его нет → пустой квадрат 20×20
с корректными метриками. `getComputedStyle` показывает «всё хорошо», потому что box действительно есть.

**Вывод для процесса:** после сборки обязателен визуальный проход. Метрики отвечают на «какой размер/цвет»,
но не на «нарисовалось ли вообще».

## 3. Фикс: `components/selection-icons.css` (генерируется)

Скрипт: `scripts/gen_selection_icons.py` (лежит в этом скилле; в проекте — `/opt/data/scripts/`).

Что делает:
1. читает SVG из `iiko-ds-web/icons/` (выгружены из файла иконок ДС `skjpVJUl8ir0JazrrPAMOW`):
   `check_box`, `check_box_outline_blank`, `indeterminate_check_box`,
   `radio_button_checked`, `radio_button_unchecked`;
2. подставляет цвет из компонентного токена (`--ds-color-checkbox-*`, `--ds-color-radio-button-*`),
   заменяя зашитый `fill="#616161"` — цвета остаются token-true для normal/error/disable × selected/indet;
3. печатает 15 правил `background-image: url("data:image/svg+xml,<quote(svg)>")` + глушит лигатуры:
   `.ds-checkbox__box::before, .ds-radio__box::before { content: none !important }`.

Подключать ПОСЛЕ `selection.css`. Результат — 17 КБ, работает офлайн, без шрифтов.

Предварительно нужны сами SVG:

```bash
python3 /opt/data/scripts/fetch_ds_icons.py radio_button_checked radio_button_unchecked \
    check_box check_box_outline_blank indeterminate_check_box
python3 /opt/data/scripts/gen_selection_icons.py
```

## 4. Измеренные параметры (из Figma-дерева, не с глаза)

### Slide toggle (`52887:2592`) → `components/toggle.css`

| Часть | Значение |
|---|---|
| Корень (Active=On, State=Default) | 72×20, layout VERTICAL, gap 4 |
| Трек `FRAME Slide toggle` | **34×20, r12**, fill `#448AFF` (On) |
| Кнопка `VECTOR Oval` | **16×16, r9999**, fill `#FFFFFF` |
| `TEXT Title` | 14px/400, `#333333` |
| `Support down` | 16px высота, текст `#616161` (12/16) |

Токены: `--ds-color-slide-toggle-{knob-color, text-color, text-support-color,
deselected-default-background #9E9E9E, deselected-hover-background #757575,
selected-default-background #448AFF, selected-hover-background #3969D5,
selected-disable-background #E0E0E0}`.
Смещение кнопки при `:checked` = `translateX(14px)` (34 − 16 − 2·2).
Отступ подписи: `padding-left: 42px` (трек 34 + gap 8) — иначе support не выровнен под текст.

### Step / Stepper (`54800:3659`, `54689:3072`) → `components/stepper.css`

| Вариант | Значение |
|---|---|
| `Background=Off, State=Default` | **75×24**, gap 8; Element left 24×24; текст **14/400 `#333333`** |
| `Background=Off, State=Selected` | тот же размер, текст **`#448AFF`** |
| `Background=On, State=Default` | **91×32, r8**, fill **`#FAFAFA`**, pad 4/8 |
| `Stepper line` | контейнер, gap 8 |

Токены: `--ds-color-stepper-{background, divider-color #616161, default-text-color, default-icon-color,
selected-text-color #448AFF, selected-background #F5F9FF, selected-border-color, hover-*, press-*,
disable-*, error-*}`.
Номер шага на референсе = круг 24×24 r9999: обычный — цифра `#616161` без фона, активный — фон
`--ds-color-brand-accent-default` + цифра `--ds-color-text-inversive`.

## 5. Экспорт логотипа: id ВАРИАНТА, а не сета

```bash
# 1. посмотреть варианты сета
python3 - <<'PY'
import json; d=json.load(open('/tmp/ds-kit/trees/55332:19892.json'))
for c in d['document']['children']:
    bb=c.get('absoluteBoundingBox') or {}
    print(c['id'], c['name'], bb.get('width'), bb.get('height'))
PY
# 55332:19891 Size=Small, Style=Inverse 73 72
# 55332:20074 Size=Small, Style=Main    73 72
# 55332:19890 Size=Full,  Style=Inverse 169 72
# 55332:22289 Size=Full,  Style=Main    169 72   ← горизонтальный логотип для шапки

# 2. экспорт нужного варианта
python3 /opt/data/scripts/fetch_logo.py     # NODE = "55332:22289" → icons/logo-iiko.svg (5.5 КБ)
```

- Экспорт по id СЕТА (`55332:19892`) даёт всю доску **512×614** с белой подложкой `<rect fill-opacity="0.5">` —
  в шапку не годится.
- Логотип, в отличие от иконок-инстансов, **экспортируется из файла ДС** (`/v1/images` отдаёт ссылку) —
  это реальный вектор в файле, а не ссылка на внешнюю библиотеку.
- В шапке масштабировать атрибутами: `width="66" height="28"` (сохранён `viewBox="0 0 169 72"`).

## 6. Итоговый чек прототипа (замеры сессии)

```js
// все SVG реально видимы
[...document.querySelectorAll('.ds-input__icon svg, .ds-slide-toggle__icon svg, .ds-step__num, .ds-btn__icon svg')]
  .map(s => { const b = s.getBoundingClientRect(); return Math.round(b.width)+'×'+Math.round(b.height); });
// → иконки 20×20, стрелки числа 20×12
```

Плюс визуальный проход `browser_vision` с вопросом «сравни с макетом, какие дефекты» — именно он выявил
и подтвердил починку радиокнопок и подменённый текстом логотип.
