# Вкладка «Токены» Button — точные значения оригинала + наши данные (этап 6, v=84)

Источник оригинала: https://shed-emoji-32584595.figma.site/ → вкладка «Токены» (живой DOM, computed-стили).
Наши данные: `/opt/data/.hermes/desktop-attachments/DS.json` → Component-каталог `ds[9]['values'][0]` (color/number).

## Структура оригинала (DOM-схема)

```
Токены panel (flex-col gap-8)
├─ h2 «Токены вариантов»
├─ div.space-y-1.font-medium.text-gray-900      ← нотация: 3 абзаца plain text, БЕЗ <code>
│   ├─ p [style] = neutral, primary, secondary, warning, error
│   ├─ p [type] = filled, outlined, text
│   └─ p [state] = default, hover, active, disabled
├─ div.space-y-2.mt-2                           ← примеры форматов
│   └─ div.flex.items-center.gap-2.text-sm (×3)
│       ├─ span.text-gray-600.w-56.shrink-0     ← «Пример итогового токена:» (224px)
│       └─ code.bg-indigo-50.text-indigo-700.px-2.py-1.rounded.text-xs.font-mono
├─ div (капсула стилей) bg-gray-100 r10 pad4 mb-4, justify-start, flex
│   └─ табы neutral|primary|secondary|warning|error: активный bg WHITE r14 pad 4×8, неактивные прозрачные
├─ tabpanel «Neutral»
│   └─ div.card: border 1px rgba(0,0,0,.1) radius 8 overflow-hidden bg-white
│       ├─ div (табы типов) flex gap-24 justify-start, БЕЗ общей линии снизу
│       │   └─ табы filled|outlined|text: pad 12px 4px, fs 16, fw 500, активный border-bottom 2px #448AFF
│       └─ div.overflow-x-auto → table
│           ├─ thead: Описание | Токен | Значение | Пример
│           └─ tbody: секции × состояния
```

## Computed-стили оригинала (проверено в браузере)

| Элемент | Значение |
|---|---|
| Строка-секция (colspan=4) | tr bg #f9fafb (gray-50); td fw 700, fs 14, цвет тёмный (#18181b), tt none, pad 10px 16px 10px 24px, **text-align:start** |
| Обычный td (описание) | pad 10px 16px 10px 24px, fs 14, fw 400, цвет #3f3f46 (gray-700) |
| td «Токен» | mono 12px, цвет #71717a (muted) |
| td «Значение» | mono 12px, цвет #3f3f46 |
| th | pad 0 8px (первый th: pad-left 32px), fs 14, fw 500, muted; tr имеет border-bottom 1px rgba(0,0,0,.1) |
| Таб стиля (активный, v=85) | **`flex: 1 1 0%` (равной ширины, встык)**, перед лейблом **swatch `<div class="w-4 h-4 rounded-[2px]">` 16×16 r2px** (цвет — стилевой var, у нас из `BTN_SWATCH`), `gap: 8px` между swatch и лейблом, контент по центру, bg white, radius 14, pad 4px 8px, fw 500; капсула bg #f4f4f5 (gray-100), r10, pad 4 |
| Таб типа (активный) | pad 12px 4px, fs 16, fw 500, border-bottom 2px solid #448AFF, **`text-transform: capitalize`** («Filled/Outlined/Text» на экране при `filled/outlined/text` в DOM). ФИНАЛЬНО (v=88) — в БАРЕ с отступами и разделителем: таб `flex:0 0 auto` (прижат влево), а бар `.type-tabs { padding:0 24px; border-bottom:1px solid #e5e7eb }` даёт отступ 24px + полосу |
| Чип-код примеров | bg #eef2ff (indigo-50), color #4338ca (indigo-700), radius 4, pad 4px 8px, fs 12, mono |
| Карточка таблицы | border 1px solid rgba(0,0,0,.1), radius 8, overflow hidden, bg white, БЕЗ тени |
| Кнопка-пример | h 36, fs 14, radius 8, fw 500 (наш ds-btn--m); центрируется `.tok-example` (flex, justify-center), НЕ text-align ячейки |
| Подтаб «Варианты/Размеры» (+«Интерактивный/Варианты») | padding 8px 4px, fs 16, fw 500, активный border-bottom 2px accent |
| Вертикальные отступы блоков | h2→нотация 16, нотация→примеры 24, примеры→капсула 32, капсула→карточка 24; **бар вкладок→текст шапки «Описание» = 20px** (v=89, низ разделителя → top текста th; у нас было 0) |

## Наши данные (DS.json → подстановка)

Имена токенов: `Button/[Style]/[Type]/[State]/Background | Border color | Text color | Icon color`.
Стили: Accent, Neutral, Positive, Negative, Warning + **Disable как ОТДЕЛЬНАЯ группа** (`Button/Disable/Background filled|outlined|text`, `Border color`, `Text color`, `Icon color`) — в DS нет per-style disable-состояний.
Состояния: Default, Hover, Press (наши; у оригинала active).
Размеры (number-токены): M Gap 8 / Pad l,r 12 / t,b 8 / Text 14/500 / Icon 20; S Gap 4 / Pad 8/4 / Text 14/500 / Icon 20; XS Gap 4 / Pad 6/4 / Text 12/500 / Icon 16; `Button/Border radius` 8px (один на все), `Button/Border size` 1px. Height/Min-width (36/28/24) — из компонентов Figma, не токены.

КЛЮЧЕВЫЕ неочевидности данных:
- **Icon color ≠ Text color**: Neutral Filled иконка **#616161**, текст **#333333** (у остальных стилей иконка = цвет стиля, у filled = #FFFFFF). Нужна отдельная карта `BTN_ICONS` по style×type, нельзя брать label.
- **Disable**: bg filled #EBEBEB, outlined/text **transparent** (#ffffff00); border #EBEBEB (все типы); label/icon #9E9E9E.
- **Shadow-секции в таблице НЕТ** — в нашей DS нет токена тени кнопки (у оригинала есть shadow-custom/none). Пропуск по правилу «данные 1:1 из Figma».
- **Нет строки «Отступы от лейбла слева и справа»** (у оригинала label.padding-horizontal 0/0) — такого токена в DS нет.

## Реализация в button.html (v=84)

- Нотация: `.token-notation` = flex-column gap 4, fs 16, lh 24, fw 500, `p { margin: 0 }`, **margin: 16px 0 0**; примеры — `.token-examples` (gap 8, **margin: 24px 0 0**) + `.token-example-row` (flex gap 8, span w 224 flex-shrink 0 muted, code чип). Отступы под оригинал выверены по getBoundingClientRect: h2→нотация 16, нотация→примеры 24, примеры→капсула 32, капсула→карточка 24 (margin-collapse — см. ловушку в SKILL.md; margin-top задаётся у ПОСЛЕДУЮЩЕГО блока в величину ЦЕЛЕВОГО отступа, margin-bottom предыдущего = 0).
- Капсула стилей: `<div class="comp-tabs comp-tabs--pills" id="style-tabs">`; CSS: `.comp-tabs--pills { margin: 32px 0 24px; justify-content:flex-start; align-items:center }`, `.comp-tabs--pills .comp-tab { flex:1 1 0%; gap:8px; justify-content:center; height:auto }`, `.comp-tabs--pills .cap-swatch { width:16px; height:16px; border-radius:2px; flex-shrink:0 }`. JS генерит `.comp-tab` c `<span class="cap-swatch" style="background:BTN_SWATCH[style]"></span>` перед лейблом. `BTN_SWATCH` (из DS.json): accent #448AFF, positive #14B456, negative #FF5252, warning #FFAB40, disable #EBEBEB, **neutral #E0E0E0** (белый fill невидим — взят видимый серый). v=85: было `flex:0 0 auto` без маркеров — исправлено (см. проверку flex+innerHTML).
- Табы типов (**ФИНАЛЬНО v=88: БАР с отступами+разделителем, прижаты влево, заглавные**): `.type-tabs { display:flex; gap:24px; justify-content:flex-start; padding:0 24px; border-bottom:1px solid #e5e7eb }` + `.type-tab { flex:0 0 auto; padding:12px 4px; font-size:16px; font-weight:500; border-bottom:2px solid transparent; text-transform:capitalize }` (`.is-active` → accent 2px). **Заголовок таблицы ниже бара (v=89): зазор 20px — `#type-table { margin-top:16px }`** (для «Размеров» не применять, там нет бара). ПРОМЕЖУТОЧНАЯ v=87 растягивала `flex:1 1 0%` — юзер трижды исправил («Где заглавные буквы? … отступа слева практически нет, первая вкладка наезжает на левый бордер. Разделительной полосы нет»): отступ 24px и полосу даёт БАР (`.px-6` + `border-b border-gray-200` оригинала), а НЕ flex таба. Не возвращать flex:1; проверять всю цепочку обёрток таба (бар), а не только его flex.
- Карточка: `.token-card { border:1px solid var(--border); border-radius:8px; overflow:hidden; background:#fff }` (для обоих подтабов).
- Таблица: `GROUPS = [bg, border, label, icon]` + `TOKEN_STATES` с label `Default / Hover / Press / Disable` (v=92 — англ. имена, НЕ «в состоянии покоя/при hover/при press/при disable»); `figmaVarName(style,type,group,state)` → `Button/[Style]/[Type]/[State]/[property]` (v=91); строки-секции `<tr class="group-row"><td colspan="4">Label</td></tr>`.
- Размеры: значения строками с «px».
- **Подтабы «Варианты/Размеры» (и «Интерактивный/Варианты») — padding `8px 4px`** (не 4px 4px 10px) — общий `.comp-tabs--sub .comp-tab`.
- **Кнопки «Пример»**: центрирование через `.token-table .tok-example { display:flex; align-items:center; justify-content:center }`. Убрать `.token-table td:last-child { text-align:center }` — он центровал colspan-шапки групп. Строка-группа: `text-align:start`.

## Проверка (после правок)

- Секции в tbody идут группами: `Background (Фон)` → 4 строки, `Border (Обводка)` → 4 … (главный маркер «как у оригинала»).
- Колонка «Токен» — реальные имена переменных `Button/[style]/[type]/[state]/[property]` (v=91; grep `Button/`), НЕ dot-нотация `button.*` и не `--ds-`.
- Neutral/Icon значение = #616161, текст = #333333 (не равны!).
- disable-строки: bg #EBEBEB (filled) / transparent (lite), border #EBEBEB, label/icon #9E9E9E; кнопки-примеры с `disabled`.
- computed: группа td fw 700 на сером bg #f9fafb; капсула активный таб белый r14; `.type-tab.is-active` border-bottom 2px accent.
