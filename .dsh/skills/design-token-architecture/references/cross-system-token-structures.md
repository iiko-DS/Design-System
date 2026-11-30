# Структуры токенов других ДС (проверено по пакетам, август 2026)

## Как добывать фактуру

Доки-сайты (m3.material.io, spectrum.adobe.com, polaris.shopify.com, primer.style) — JS-SPA: через curl приходит пустая оболочка, даже браузерный рендер может не отдать контент (Spectrum-страница пустая). Надёжный путь — **реальные npm-пакеты токенов через unpkg**, грепать имена:

- **MD3**: `https://unpkg.com/@material/web/tokens/_md-comp-checkbox.scss`, `_md-sys-color.scss`, `_md-ref-palette.scss` — три коллекции md-comp/md-sys/md-ref.
- **Spectrum**: `https://unpkg.com/@adobe/spectrum-tokens/dist/json/variables.json` (~1 МБ). Ключи `"ref": "{accent-color-900}"` = алиасы, `"sets": {desktop, mobile}` = режимы.
- **Primer**: `https://unpkg.com/@primer/primitives/dist/css/functional/themes/light.css` — в шапке CSS прямо правило «Never use raw values (hex/px). Use semantic tokens ONLY». Примитивы: `/dist/css/base/size/size.css`.
- **Polaris**: `https://unpkg.com/@shopify/polaris-tokens/dist/css/styles.css`.
- Список файлов пакета: `https://unpkg.com/<pkg>/dist/?meta` (JSON).

## Таблица: уровни → примеры

| Система | Уровни | Примеры токенов |
|---|---|---|
| Material 3 | reference → system → component | `md.ref.palette.secondary90` → `md.sys.color.on-secondary` → `md.comp.checkbox.selected-icon-color`. Офиц. док: m3.material.io/foundations/design-tokens/overview — «three classes of tokens»; компонентные токены = «design properties assigned to elements in a component, such as the color of a button icon» |
| Spectrum (Adobe) | палитра → ролевые (alias) → компонентные | `accent-color-900` → `icon-color-neutral`, `icon-color-negative`, `icon-color-informative` → `checkbox-control-size-extra-large`, `accordion-top-to-text-large` |
| Primer (GitHub) | base → functional → component-scoped | `--base-size-16` → `--fgColor-danger`, `--control-bgColor-rest` → `--button-primary-bgColor-hover`, `--control-checked-bgColor-rest` |
| Polaris (Shopify) | base → semantic → component | `--p-border-radius-100` → `--p-color-text`, `--p-color-icon`, `--p-color-bg` → `--p-color-avatar-two-bg-fill`, `--p-color-bg-fill-brand-hover` |
| Atlassian | raw (палитра) + functional | `color.text`, `color.icon`, `--ds-text` |
| Salesforce SLDS | global + component | `sds-c-*` |

## Конвергенция (что делают все)

1. Примитивы не вешаются на компоненты напрямую (Primer: «semantic tokens ONLY»; MD3: reference «don't change based on context»).
2. Семантика — единственный интерфейс компонент↔значение; на ней переключаются темы/состояния.
3. Компонентный слой = переопределение, а не «токен на каждый цвет». MD3 — тяжёлый (все компоненты+состояния, ради динамического цвета); Primer/Polaris/Spectrum — лёгкий (только отклонения).
4. Имя = роль, значение в имени отсутствует везде (у MD3 даже: `selected-icon-color`, не `icon-color-black`).
