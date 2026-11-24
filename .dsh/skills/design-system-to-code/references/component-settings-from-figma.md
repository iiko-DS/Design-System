# Настройки компонента 1:1 из Figma (componentPropertyDefinitions)

Правило юзера (2026-08-19, v=21): «Далее взять за правило что настройки компонента как есть в
фигме также выстраивать и здесь» — панель настроек конструктора в iiko-ds-web повторяет
параметры Figma-компонента: имена, порядок, значения опций, дефолты, булевы. Скрин юзера с
панелью Figma — только ориентир (что показывать); точный дамп — из API.

## Рецепт извлечения свойств компонента (Figma REST)

```bash
TOKEN=$(cat /opt/data/.figma-token)

# 1. Все component_sets файла (имя + описание + node_id + key)
curl -s "https://api.figma.com/v1/files/CJBjyS1OnRXqiOqaXYVCVd/component_sets?page_size=500" \
  -H "X-Figma-Token: $TOKEN" -o /tmp/figma_cs.json
# → meta.component_sets[]: key, name, description, node_id

# 2. Нода сета → componentPropertyDefinitions
curl -s "https://api.figma.com/v1/files/CJBjyS1OnRXqiOqaXYVCVd/nodes?ids=<node_id>" \
  -H "X-Figma-Token: $TOKEN" -o /tmp/figma_set.json
# → nodes[<node_id>].document.componentPropertyDefinitions: {name -> {type, defaultValue, variantOptions}}
```

- Идентификация нужного сета: по `description` («Стандартные кнопки с иконками слева и справа»)
  — юзер показывает именно такой в панели Figma. В файле ДС iiko НЕСКОЛЬКО сетов «Button»
  (e7e3afae… — актуальный с описанием; a61e60d9… — старый без описания; «Button New» — черновик).
- `GET /v1/components/{key}` (по key варианта) даёт только meta (key/node_id/name) — свойства
  НЕ там; за ними в nodes-эндпоинт по node_id сета.

## Дамп свойств сета Button (e7e3afae…, node 17022:63091, 2026-08-19)

```
Element left#17025:2   -> BOOLEAN, defaultValue true
Element right#17025:123-> BOOLEAN, defaultValue true
Button text#17039:607  -> TEXT, defaultValue "Button"
Text#17053:733         -> BOOLEAN, defaultValue true
Size                   -> VARIANT, defaultValue "M",  options [M, S, XS]
Style                  -> VARIANT, defaultValue "Neutral", options [Neutral, Accent, Positive, Warning, Negative, Disable]
Type                   -> VARIANT, defaultValue "Filled", options [Filled, Outlined, Text]
State                  -> VARIANT, defaultValue "Default", options [Default, Hover, Press, Disable, Loading]
```

## Перенос в панель конструктора (button.html)

| Figma | Код |
|---|---|
| Size M/S/XS | опции селекта «M» / «S» / «XS» (было «Normal · 36px» и т.п.) |
| Style порядок | Neutral, Accent, Positive, Warning, Negative, Disable (Warning ПЕРЕД Negative) |
| State | Default, Hover, Press, **Disable** (не «Disabled»), **Loading** |
| Element left / Element right | лейблы свитчей (было «Icon left/right») — id инпутов можно не менять |
| Text / Button text | уже совпадали |
| «Position» (виден на скрине Figma) | НЕ добавлять — юзер: «Position не нужен» |
| Dark Mode | оставить (юзер: «дарк мод оставить») — это опция предпросмотра, не параметр Figma |

### State = Loading
- Превью: спиннер вместо левого элемента: `if (state==='loading') html += '<span class="ds-spinner" aria-hidden="true"></span>'; else if (iconL) ...` — и в генерируемом коде.
- Цвета = как default: `var colors = BTN.colors[style][type][state] || BTN.colors[style][type]['default'];`
  (и в fillPopover, и в renderStage); `BTN.vars`: `if (st === 'loading') st = 'default';`.
- Подпись инспектора: `button / style / type / loading`.

### Питфолы
- Буллеты опций вставлять python-заменой строк аккуратно: замена «Disabled»→«Loading» съедает
  соседнюю опцию — после правок проверять полный список опций в DOM (все 5 State, 6 Style, 3 Size).
- `data-value` внутренних идентификаторов (m/s/xs, disabled) не обязан совпадать с label Figma —
  менять только видимый текст опций, если логика завязана на старые ключи.
