# Таблица токенов «Варианты» — данные из переменных Figma (Button)

Сессия 2026-08-22 (финал v=105). Таблица строится JS-функциями в button.html: `buildTokenTable(style,type)`, `figmaVarName()`, `stateColors()`, `stateButton()`, `tokenValue()`, `figmaAlias()`.

## ЗАКОН данных (юзер, повторён многократно — «в сотый раз»)

> **Только данные из Figma — из самого компонента (его свойства/привязки/эффекты) и из переменных (токенов).** Ничего из figma.site-эталона, ничего «от себя», никаких подстановок/интерпретаций. Если значения нет в компоненте/токенах — его нет вообще.

Процесс определения любого значения: **(1) сначала смотреть в САМ компонент** (свойства, привязки токенов, эффекты), **(2) потом в переменные**. Обратный порядок — источник ошибок.

## Имя переменной (figmaVarName)

```
Button/{Style}/{Type}/{State}/{Property}
```
- Style: Accent | Neutral | Positive | Negative | Warning
- Type: Filled | Outlined | Text
- State: Default | Hover | Press
- Property: Background | Border color | Text color | Icon color

Для disable: `Button/Disable/{Background <type:filled|outlined|text> | Border color | Text color | Icon color}`.

Для **тени** (НЕ `Button/…/Shadow` — такой переменной НЕТ): `Shadows/Sl` (default/hover/press) / `Shadows/None` (disable). Тень — это ЭФФЕКТ на узле компонента, привязанный к глобальному токену `Shadows/Sl`, а не переменная Button.

```js
function figmaVarName(style, type, group, state) {
  if (group === 'shadow') return state === 'disable' ? 'Shadows/None' : 'Shadows/Sl';
  var prop = { bg:'Background', border:'Border color', label:'Text color', icon:'Icon color' }[group];
  if (state === 'disable') return (group === 'bg') ? ('Button/Disable/Background ' + type) : ('Button/Disable/' + prop);
  return 'Button/' + cap(style) + '/' + cap(type) + '/' + cap(state) + '/' + prop;
}
```

## Источник значений

Все 215 переменных `Button/…` из `DS.json` (`.hermes/desktop-attachments/DS.json`) → JS-объект `FIGMA = { 'Button/...': value }`. **Алиасы** — отдельный объект `FIGMA_ALIAS = { 'Button/...': var }` (поле `var` у каждой переменной — ссылка на исходную переменную). Прямо из DS, не из figma.site.

## Алиасы (колонка «Алиасы» перед «Значение»)

Каждая переменная имеет поле `var` (алиас, напр. `Button/Accent/Filled/Default/Background` → `Button/Accent/Default`; `…/Text color` → `Text/Inversive`; `Button/Disable/Background filled` → `Button/Neutral/Disable`). `figmaAlias()` возвращает `FIGMA_ALIAS[figmaVarName(...)]`. У тени алиаса нет (`''`).

## Тень — из компонента, НЕ из переменной (проверено через Figma API)

Рецепт: `GET /v1/files/{key}/component_sets` → сет по имени (для Button: `17022:63091`) → `GET /v1/files/{key}/nodes?ids={node_id}` → у COMPONENT-вариантов считать `effects` c `DROP_SHADOW`.

Факт (component set «Button»): **shadow=2 у ВСЕХ `Type=Filled` (Default/Hover/Press); shadow=0 у Outlined/Text и у ВСЕХ `State=Disable`.** → Тень **только у Filled** (активные состояния).

Значение эффекта (слой заливки): `0 0 4px rgba(33,33,33,0.12)` (Sl/2: X0 Y0 blur4) + `0 2px 2px rgba(33,33,33,0.04)` (Sl/1: X0 Y2 blur2) = `box-shadow: 0 0 4px rgba(33,33,33,0.12), 0 2px 2px rgba(33,33,33,0.04)`. Disable → тени нет (`none`).

Вывод для таблицы: группа **«Shadow (Тень)»** показывается ТОЛЬКО для `type==='filled'`. Токен `Shadows/Sl`, значение `0 0 4px rgba(33,33,33,0.12), 0 2px 2px rgba(33,33,33,0.04)`; disable → токен `Shadows/None`, значение `none`.

```js
function tokenValue(style, type, group, state) {
  if (group === 'shadow') return state === 'disable' ? 'none' : '0 0 4px rgba(33,33,33,0.12), 0 2px 2px rgba(33,33,33,0.04)';
  var name = figmaVarName(style, type, group, state);
  return FIGMA[name] || '—';
}
```

## stateButton — БЕЗ изоляции (полные цвета состояния)

Юзер отверг «изоляцию свойства» («Зачем поменял неверные значения в кнопках… не имеешь права подставлять другие токены»). Кнопка-пример показывает **полный реальный вид состояния** (все свойства из `stateColors(style,type,state)`), НИЧЕГО не подставляем:

```js
function stateButton(style, type, state, group) {
  var c = stateColors(style, type, state); // реальные значения этого состояния
  var icon = '<span … color:'+c.icon+'>'+ICON_PLUS+'</span>';                  // "+" ВЕЗДЕ
  var border = type === 'outlined' ? ('border:1px solid '+c.border+';') : 'border:1px solid transparent;';
  var shadow = (state !== 'disable' && type === 'filled')
      ? 'box-shadow:0 0 4px rgba(33,33,33,0.12),0 2px 2px rgba(33,33,33,0.04);' : '';
  return '<button … height:36px;padding:8px 12px;gap:8px;border-radius:8px;font-size:14px;font-weight:500;color:'+c.text+';background:'+c.bg+';'+border+shadow+'…>'
      + icon + '<span>Label</span>' + icon + '</button>';
}
```

`ICON_PLUS = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" …><path d="M5 12h14M12 5v14"/></svg>'` (иконка кнопки в Figma — «+» (add), 20px; НЕ звезда — звезда была из эталона figma.site).

## Группы (GROUPS) и гейты по типу

`Background (Фон)` / `[Border (Обводка) ТОЛЬКО Outlined]` / `Label (Текст)` / `Icon (Иконка)` / `[Shadow (Тень) ТОЛЬКО Filled]`.

```js
GROUPS.forEach(function (g) {
  if (g.key === 'border' && type !== 'outlined') return; // обводка только у Outlined
  if (g.key === 'shadow' && type !== 'filled')    return; // тень только у Filled
  TOKEN_STATES.forEach(function (st) {
    var name = figmaVarName(style, type, g.key, st.key);
    if (g.key !== 'shadow' && !FIGMA[name]) return; // shadow — глобальный токен, его в FIGMA нет
    groupRows += tokenRow(st.label, name, figmaAlias(style,type,g.key,st.key), tokenValue(style,type,g.key,st.key), stateButton(style,type,st.key,g.key));
  });
  if (groupRows) rows += '<tr class="group-row"><td colspan="5">' + g.label + '</td></tr>' + groupRows;
});
```

## CSS (showcase.css) — 5 колонок (Описание/Токен/Алиасы/Значение/Пример)

```css
.token-table { border-collapse: collapse; font-size: 14px; }
.token-table th { text-align:left; font-size:14px; font-weight:500; color:var(--muted-fg);
                  padding:0 8px; height:40px; white-space:nowrap; border-bottom:1px solid rgba(0,0,0,.1); }
.token-table th:first-child { padding-left:32px; }
.token-table td { padding:12px 8px; vertical-align:middle; border-bottom:1px solid rgba(0,0,0,.1); font-size:14px; color:#3f3f46; }
#type-table .token-table { table-layout: fixed; }   /* фикс: ширины из th, НЕ из td */
#type-table .token-table th:nth-child(1){width:24%} th:nth-child(2){width:32%}
#type-table .token-table th:nth-child(3){width:22%} th:nth-child(4){width:14%} th:nth-child(5){width:8%}
#type-table .token-table td:first-child { padding:12px 8px 12px 32px; }
#type-table .token-table td:nth-child(2) { overflow-wrap:break-word; word-break:break-all; }
#type-table .token-table td:last-child { padding:8px 16px; }
#type-table .token-table tr.group-row td { width:100%; padding:10px 16px 10px 24px; font-weight:700; font-size:14px; }
.token-table .tok-alias { font-family:'Roboto Mono',…; font-size:12px; color:#9e9e9e; }
```

Питфоллы (проверены):
1. **`table-layout:fixed` + ширины на `td`** → равные 25/25/25 и сумма != 100%. Ставить ширины на `th` (первая строка).
2. **Специфичность**: `#type-table .token-table td:last-child` (есть ID) сильнее `.token-table tr.group-row td` → префиксуй ID у группы.
3. **Auto-layout** схлопывает колонку «Пример» до 32px — нужен `table-layout:fixed`.

## Публикация и проверка (истины — через GitHub contents API)

- Инкремент `?v=NN` + `python3 /opt/data/scripts/publish_ds_web.py`.
- `raw.githubusercontent.com` кэширует — проверять ИСТИНУ: `curl -H "Authorization: token $TOKEN" api.github.com/repos/Anders7Rusk/iiko-ds-web/contents/<file>` → base64 → grep.
- Если state-file считает файл «залитым», а GitHub нет — удалить ключ `<file>` из `/opt/data/.ds-web-sync-state` и перепубликовать.
- Кэш юзера: просить `Ctrl+F5`/инкогнито (git-файл свежий, браузер держит старый).

## Проверка живого рендера (без vision)

`browser_console` на `file:///opt/data/iiko-ds-web/button.html`, клик «Токены»:
- Группы: `[...document.querySelectorAll('#type-table tr.group-row td')].map(t=>t.textContent.trim())` — у Filled должна быть «Shadow (Тень)» и НЕ быть «Border»; у Outlined — «Border» и НЕ «Shadow»; у Text — ни той ни другой.
- Тень: `getComputedStyle(button).boxShadow` — Filled не-disable `≠ none`, Outlined/Text/Disable `= none`.
- Иконки: `button.querySelectorAll('svg').length === 2`, `svg.path.getAttribute('d') === 'M5 12h14M12 5v14'`.
- Алиасы: ячейка `.tok-alias` = `Button/Accent/Default` (для Background) и т.п.
