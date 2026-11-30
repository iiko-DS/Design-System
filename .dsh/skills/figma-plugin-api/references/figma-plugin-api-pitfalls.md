# Разбор кейсов: симптомы, что видно в API/логе, и фиксы

Собрано из реальной отладки универсального плагина сборки `_mob` на файле ДС iiko (`CJBjyS1OnRXqiOqaXYVCVd`). Диагностика строилась так: читать результат через Figma REST API (`GET /v1/files/{key}/nodes?ids=...` + чтение `absoluteBoundingBox`, `padding*`, `itemSpacing`, `cornerRadius`, `style.fontSize`, `styles.text`), а не по картинке.

## Кейс 1 — «шрифт застрял на 14», вертикальный паддинг 14 вместо 16

**Симптом (лог плагина):** строки «Итого» печатаются, `font: 14px → 16px` есть, но в собранном компоненте `style.fontSize=14`, `styles.text=35:1237` (Body S), а `paddingTop=14`.

**Смотреть:** в REST `/nodes` текст фрейма рекомендаций — это НЕ отдельные строки, а ОДИН text-узел с `\n`:
```
'• Padding top/bottom: 12px → 16px\n• Text size основной: 14px → 16px\n• Text size Tip: 12px → 14px'
```

**Причина:** `classifyParam` вызывался на всём блоке → первое совпадение `padding` давало `vertPad` для всех `Npx → Mpx` блока. Из-за этого:
- `font`-изменения отсутствовали (`fontChanges=[]`) → текст не менялся;
- `val.vertPad` перезаписывался последней парой = `14`.

**Фикс + проверка (запускалось):**
```python
# разбиваем по \n
texts=[]
for t in raw_nodes:
    for ln in t.split('\n'):
        s=ln.strip()
        if s: texts.append(s)
```
После разбиения парсер дал верно: `vertPad: 12→16`, `font: 14→16`, `font: 12→14`, `radius: 12→0`. Не-Tip вариант получает `max(font tos)=16`.

## Кейс 2 — краш `get_componentPropertyDefinitions` (обрыв сборки)

**Симптом (лог, красным):**
```
Ошибка: in get_componentPropertyDefinitions: Can only get component property definitions of a component set or non-variant component
```
Сборка обрывается на подмене инстансов; визуально «ничего не меняется».

**Причина:** подбор варианта делался через `v.componentPropertyDefinitions`, где `v` = вариант (COMPONENT) внутри COMPONENT_SET. Для вариантов это свойство недоступно.

**Фикс:** читать у вариантов `v.variantProperties` (доступно); `componentPropertyDefinitions` — только у селф-сета/не-варианта.

## Кейс 3 — «инстанс 'Неизвестно' → нет ..._mob» (кнопки не меняются)

**Симптом (лог, много строк):** `инстанс 'Неизвестно' → нет Неизвестно_mob (оставлен десктопный)`.

**Причина:** внутри баннера кнопки/иконки — инстансы из библиотеки. `inst.mainComponent` возвращает `null` → имя не определяется → «Неизвестно».

**Фикс:** `await inst.getMainComponentAsync()` — работает и для библиотечных, даёт имя сета (`mc.parent.name`).

## Кейс 4 — подменённая обёртка, но кнопки остались десктопные (28px)

**Симптом:** `Button group_mob` подменился, а внутри `Button` h=28 (десктоп), хотя должна быть `Button_mob` ≥44.

**Причина:** подмена шла сверху вниз; `Button group` подменился раньше `Button` и затёр их. Плюс `_mob`-компоненты живут в библиотеке, локальный поиск их не находил.

**Фикс:** (а) искать `_mob` в библиотеке (`getAvailableComponentSetsAsync`/`getAvailableComponentsAsync` + `importComponentByKeyAsync`); (б) подменять от глубоких к верхним, не трогая родителя при уже подменённом потомке.

## Кейс 5 — «вёрстку ломаешь» (кнопки вылезают за баннер)

**Симптом:** баннер HORIZONTAL auto-layout, высота зафиксирована `60`, контент (кнопка 44 + паддинг 16×2 = 76) вылезает.

**Смотреть в REST:** `layoutMode`, `primaryAxisSizingMode`, `counterAxisSizingMode`, `paddingTop/Bottom`, `absoluteBoundingBox.height`.

**Причина:** свой же full-width-код ставил `counterAxisSizingMode="FIXED"` — у горизонтали это cross-axis = **высота**, она заморозилась.

**Фикс:** для HORIZONTAL `counterAxisSizingMode="AUTO"` (высота растёт), `primaryAxisSizingMode="FIXED"` (ширина 375).

## Кейс 6 — «зачем каждый раз удалять плагин» (id-кэш)

**Симптом:** в Figma свалка из десятка плагинов «Создать mobile-компонент…»; путаница с версиями.

**Причина:** поднимали `manifest.id` на каждую правку (`...v1`→`...v2`→…). Figma кэширует плагин по id → каждый новый id = новый плагин.

**Фикс:** один стабильный id; реимпорт того же манифеста обновляет код на месте; если не обновилось — перезапуск Figma. Не плодить версии.

## Кейс 7 — шрифт Family вместо Roboto

**Симптом:** размер стал 16 (прогресс), но `Font Family/Family`, а не Roboto.

**Причина:** использовали raw `t.fontName`/`t.fontSize` как «гарантию», это разорвало привязку к текстовому стилю.

**Фикс:** только `t.textStyleId = st.id` (+`loadFontAsync(st.fontName)`). Никаких raw fontSize/fontName/lineHeight для текста.
