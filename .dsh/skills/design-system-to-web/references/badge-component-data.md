# Badge — данные из Figma/DS.json (страница badge.html, 2026-08-22)

Готова вкладка «Компонент» (подвкладки «Интерактивный компонент» + «Варианты компонента»).
Вкладки Описание/Анатомия/Поведение/Токены/Figma — каркасы рыбы (плейсхолдеры `{{...}}` оставлены).
Файл: `/opt/data/iiko-ds-web/badge.html` (создан из `component-template.html`, 43.9 КБ, права `444`).
Генератор: `/opt/data/iiko-ds-web/badge/.gen_badge.py` (может остаться как артефакт — решает юзер).

## Figma API (файл CJBjyS1OnRXqiOqaXYVCVd)

- Component set **Badge**: key `6844823b6de68a678d1e529019277b9ebe57b905`, node_id **`54428:187`**, страница «     Badge» (страница CANVAS «🔵Готово 🧾 → Badge»).
- `componentPropertyDefinitions` (через `/nodes?ids=54428:187`):
  - **Style** — VARIANT, default **Accent**, options: Accent / Positive / Warning / Negative.
  - **Type** — VARIANT, default **Point**, options: Point / Counter.
- 8 вариантов COMPONENT (имена детей сета): `Style=Accent|Positive|Warning|Negative` × `Type=Counter|Point`.
- Геометрия вариантов (absoluteBoundingBox):
  - Counter: **19×18**, единственный ребёнок — TEXT «7» (7×16), style: Roboto, fontSize **12**, fontWeight **500**, lineHeightPx 16, letterSpacing 0.5, fill #FFFFFF (VariableID:54456:210 → Text/Inversive).
  - Point: **8×8**, детей нет.
- Скругление: у компонента-узла cornerRadius не экспортируется (фон = сам компонент); в реализации — counter `--ds-radius-circular` (9999px), point `50%`.

## Токены (группа Component в DS.json)

| Переменная | Значение | var (алиас) | rootAlias |
|---|---|---|---|
| Badge/Accent/Background | #448aff | Brand/Accent/Default | Accent/500 |
| Badge/Positive/Background | #14b456 | Brand/Positive/Default | Positive/500 |
| Badge/Warning/Background | #ffab40 | Brand/Warning/Default | Warning/500 |
| Badge/Negative/Background | #ff5252 | Brand/Negative/Default | Negative/500 |
| Badge/Text color | #ffffff | Text/Inversive | Neutral/0 |

CSS-переменные в tokens.css (уже существуют, НЕ генерировать заново):
`--ds-color-badge-accent-background` (#448aff), `--ds-color-badge-positive-background`, `--ds-color-badge-warning-background`, `--ds-color-badge-negative-background`, `--ds-color-badge-text-color` (#ffffff), `--ds-color-text-inversive` (#ffffff), `--ds-radius-circular` (9999px), `--ds-typography-font-size-3x` (12px), `--ds-typography-font-weight-medium` (500), `--ds-space-0` (0px), `--ds-space-1x` (4px).

## components/badge.css (готов, не трогать)

`.ds-badge` (inline-flex, 12px/500 Roboto, цвет `--ds-color-text-inversive`);
`.ds-badge--counter` (height 18px, min-width 19px, padding 0 4px, radius circular);
`.ds-badge--point` (8×8, radius 50%);
`.ds-badge--accent/positive/warning/negative` (background = соответствующий `--ds-color-badge-*-background`).

## Решения по адаптации вкладки «Компонент» (отличия от button.html)

- Свойств только два → панель настроек: Dark Mode + селекты **Style** (Accent/Positive/Warning/Negative) и **Type** (Counter/Point). Свитчей Element/Text и инпута текста НЕТ.
- **Стартовый Type = Counter** (в Figma default Point): превью с текстом «7» информативнее пустой точки. Осознанное отклонение — отметить в отчёте.
- Матрица «Вариантов» упрощена: 4 блока стилей (порядок из Figma: Accent/Positive/Warning/Negative), внутри — `.matrix-types` (counter/point) + одна `.matrix-card` с одним `.matrix-row` из 2 `.matrix-cell` (по типу). Без `matrix-states`/`matrix-size` (состояний и размеров у Badge нет).
- Инспектор (клонируемый блок `#component-code` → `#var-code`): подпись `badge / <type> / <style>`; радиус-чипы `9999` (counter) / `50%` (point); border-чипы `0`; padding-чипы `0` / `4`; `pf-labelbox` скрывается для point (`display:none`), текст «Label × 18» для counter (высота контейнера); Layout: padding `var(--ds-space-0, 0px) var(--ds-space-1x, 4px);` (counter) / `var(--ds-space-0, 0px);` (point), gap — «—»; Style: radius var/50%, background `var(--ds-color-badge-<style>-background, #HEX)`, box-shadow none; Colors: background (тот же var) + color `var(--ds-color-text-inversive, #FFFFFF)`.
- CSS-код (9 строк): display:inline-flex; align-items:center; justify-content:center; min-width:19px|width:8px; height:18px|8px; padding:0 4px|0; border-radius:var(--ds-radius-circular, 9999px)|50%; background:var(...); color:var(...).
- HTML-код: `<span class="ds-badge ds-badge--counter ds-badge--accent">7</span>` / `<span class="ds-badge ds-badge--point ds-badge--accent"></span>`.

## JS-объект данных (в badge.html)

```js
var BADGE = {
  label: '7',
  styles: { accent:{label:'Accent'}, positive:{label:'Positive'}, warning:{label:'Warning'}, negative:{label:'Negative'} },
  types: {
    counter: { label:'Counter', width:19, height:18, radius:'var(--ds-radius-circular, 9999px)', radiusChip:'9999', padX:4, padY:0 },
    point:   { label:'Point',   width:8,  height:8,  radius:'50%', radiusChip:'50%', padX:0, padY:0 }
  },
  colors: { accent:'#448AFF', positive:'#14B456', warning:'#FFAB40', negative:'#FF5252' },
  text: '#FFFFFF', textVar: '--ds-color-text-inversive'
};
// фон: badgeBgVar(style) = '--ds-color-badge-' + style + '-background'
```

## Питфоллы этого прогона (исправлены)

- **Порядок инициализации**: `clonePropsPanel` (клонирование `#component-code` → `#var-code`) обязан выполниться ДО `buildMatrix()` — авто-выбор первого варианта сразу зовёт `updateVarInspector` (обращение к `#vc-label`); иначе TypeError и пустой `#var-code`. Симптом: матрица построена (4 блока), а `#var-code` пуст, `vc-label` MISSING; в console 1 exception без сообщения.
- **Права `444`**: страницы лежат read-only; перед записью `chmod u+w badge.html`, после — вернуть `chmod u-w`.
- **Записи из execute_code не персистентны** (sandbox-оверлей): писать генератор top-level `write_file`, запускать `python3` через `terminal`, проверять `stat`.

## Проверка

- `file:///opt/data/iiko-ds-web/badge.html`: превью «7», селекты Style/Type переключают превью/код/подпись (Type→Point: радиус 50%, padding 0, labelbox скрыт), матрица 4×2, инспектор `#var-code` заполнен, копирование с fallback.
- В console остаётся 1 exception с пустым message — артефакт file:// в headless-браузере (появляется и до, и после фикса бага; на данные/функции не влияет).
- Оставшиеся плейсхолдеры: 12 в НЕ-Компонентных вкладках (`{{component-description}}`, `{{Variant name}}`, `{{variant-description}}`, `{{Example name}}`, `{{example-description}}`, `{{do-1}}`, `{{dont-1}}`, `{{behavior-lead}}`, `{{behavior-sandbox-sub}}`, `{{Extra demo name}}`, `{{notation}}`, `{{token-example}}`) + `{{Component}}` в служебном HTML-комментарии рыбы (не рендерится, можно оставить).
