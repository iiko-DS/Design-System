# Связь компонента с Figma

Как сделать так, чтобы правка в Figma доезжала до кода, а компонент не терял связь с макетом при регенерации.

## Поток

```
Figma Variables ──плагин──> ds-full.json ──tools/tokens-build.mjs──> tokens.css (--ds-*)
Figma Components ─конвертер─> components-web/components/<Name>_DS/*.css
                                      │
                              fixes.css (временные патчи + code-first токены)
```

- `tokens.css`, `styles.css`, компонентный CSS — генерируются, руками не правятся.
- `fixes.css` — единственный ручной слой поверх генерации; каждая запись с номером в `fixes.md`.
- Code-first токены (нет в Figma) — в `:root` `fixes.css` с `@figma: pending`; после появления в Figma запись удаляется.

## Контракт компонента

Файл `contracts/<Name>.json` (пример — `references/button-contract.json`):

- `figma`: fileKey, node id набора, мобильного набора, группы, дата выгрузки;
- `axes`: размеры, типы, цвета, состояния — ровно как в Figma;
- `slots`: иконки, подпись, спиннер;
- `tokens`: имя токена на каждое состояние (не значение);
- `typography`, `radius`, `border`;
- `demo`: пути стендов;
- `nodeIds`: вариант → node id (по возможности).

CI сверяет: оси в Figma = оси в контракте = оси в коде и на стенде; для каждого состояния есть токен; стенд покрывает матрицу. Новое состояние в Figma без контракта — красная сборка.

## Шапка источника

В компонентном CSS (генерируется конвертером):

```css
/* Figma: Button 17022:63091 · Button_mob 61827:103096
   export: 2026-11-24 · tokens: components-web/tokens.css
   СГЕНЕРИРОВАНО конвертером; правки — fixes.css */
```

Видно, из какой выгрузки собран код и когда. При обновлении дата меняется.

## Паритет свойств и слотов

| Figma | Код |
|---|---|
| `Element left` BOOLEAN | слот `.ds-btn__icon` слева (наличие в разметке) |
| `Element right` BOOLEAN | слот `.ds-btn__icon` справа |
| `Button text` TEXT | `.ds-btn__label` |
| `Text` BOOLEAN | icon-only: подпись не выводится, нужен `aria-label` |
| `Size` M/S/XS | `.ds-btn--m/s/xs` |
| `Style` Neutral/Accent/… | `.ds-btn--neutral/accent/…` |
| `Type` Filled/Outlined/Text | `.ds-btn--filled/outlined/text` |
| `State` Default/Hover/Press/Disable/Loading | `:hover`, `:active`, `:disabled`, `.is-loading` |

Если паритет нарушен — либо в код добавляется модификатор, либо в Figma свойство, но не «договариваемся на словах».

## Токены

- Компонент читает только `var(--ds-…)`; ни hex, ни px.
- Для каждого состояния — компонентный токен (`Button/<Color>/<Type>/<State>/…`), а не общий (`--ds-color-text-primary`), даже если значение совпадает.
- Fallback-хексы в `var()` — второй источник правды; считать долгом и убирать.
- Code-first: имя сразу под будущим Figma-именем, чтобы при переносе не менять места использования.
- Дубль имени в `tokens.css` и `fixes.css :root` = незавершённый перенос; CI падает.

## Визуальный паритет

1. Экспорт варианта из Figma: REST `GET /v1/images/:key?ids=<node>&format=png&scale=1`.
2. Скриншот того же варианта из браузера при том же размере и шрифте.
3. Сравнение с допуском: антиалиасинг и метрики шрифта ±1–2 %; геометрия, цвета, границы — без допуска.
4. Расхождения — списком: вариант, параметр, макет, код.

Проверять не все 153 варианта вручную: базовые (по одному на style × type × size) + все состояния одного размера + мобильный M.

## Протокол изменения

1. Изменили переменную/компонент в Figma.
2. Экспорт `ds-full.json` и/или регенерация компонента.
3. `tokens-build --check` + diff сгенерированных файлов.
4. Визуальный паритет по затронутым вариантам.
5. Если код должен вести (пробел платформы) — запись в `fixes.css` с `@figma: fix required`.
6. Обновить `fixes.md` и контракт, если поменялись оси/состояния.

## Реестр дефектов Figma

Отдельный список, чтобы при следующей выгрузке не «починить» код под ошибку макета:

- Accent Outlined — `strokeAlign=CENTER`, render 126×37 / 134×45; остальные outlined — INSIDE.
- Спиннер Loading — цвета paint styles (`#E0E0E0`, `#448AFF`), не переменные.
- `Button/Positive/Outlined/Default/Background` ссылается на Neutral transparent — опечатка привязки.
- `Button_mob` — паддинги 12/16 при привязке к M-переменным (проверить режим Mobile).

## Словарь

В ДС — имена Figma: `accent`, `positive`, `negative`, `warning`, `neutral`; размеры `M/S/XS`. Если потребитель (например, Angular-библиотека) использует `primary/secondary/error` и `normal/compact`, это его слой-переводчик, а не повод переименовывать ДС.

## Проверки в CI

Workflow: `.github/workflows/ds-checks.yml`.

- `node tools/tokens-build.mjs --check` — `tokens.css` не устарел (exit 1 при расхождении).
- `node tools/contract-check.mjs` — контракт ↔ CSS ↔ токены ↔ стенды; code-first токены пока предупреждением.
- `node tools/tokens-lint.mjs <css> --warn` — hex/px вне `var()`; пока отчёт, после P0 — блокирующая проверка.
- Дубль имени в `tokens.css` и `fixes.css :root` — незавершённый перенос в Figma; `node --check` для скриптов; у каждой ручной записи — номер `fixes.md`.
- Визуальный паритет — отдельно, по решению команды.
