# Мастер-страница → «рыба»: перевод в универсальную заготовку (2026-09-02)

Use when converting `component-template.html` (мастер) from a concrete component (Button) into a
universal placeholder, or when asked to «убери кнопку из мастера / поставь рыбу / мастер должен
могу быть любой компонент ДС».

## Контекст

Мастер `component-template.html` исходно был живой страницей **Кнопки**: JS-движок `var BTN`
(`renderStage`/`matrixBtn`/`buildMatrix`/`updateVarInspector`/`updateCodePanels`), статичные секции
(Анатомия/Поведение/Примеры/Рекомендации/Токены) — куча `ds-btn`. Юзер попросил убрать сам компонент
кнопки и дать понять, что здесь может быть **любой** компонент ДС. Итог: мастер стал универсальной
заготовкой с рыбой-плейсхолдером; `button.html` остаётся эталоном-инстансом (его не трогать).

## Что сделано (рецепт)

1. Бэкап: `cp component-template.html component-template.html.bak-universal-<ts>`.
2. Пересобрал мастер заново (write_file целиком — файл 1942 строки → ~470), НЕ патчил фрагментами:
   удалил весь JS-движок `BTN` + кнопко-специфичные секции, оставил каркас вкладок и общий
   переключатель `.comp-tab[data-panel]`.
3. В каждой секции (Интерактивный компонент, Варианты, Описание, Анатомия, Поведение, Токены
   → 3 под-вкладки) — рыба-плейсхолдер `.ds-fish` с заголовком «Любой компонент ДС».
4. Паттерн рыбы не изобретать — он есть в `iiko-ds-kit.html` drop-зоне:
   `border: 1px dashed #9E9E9E; border-radius: 12px; background:#FFF;` (класс `.ds-fish` добавлен в
   `<style>` мастера; подзаголовок `«сюда помещается компонент из дизайн-системы»`).
5. Шапка-комментарий мастера переписана: «УНИВЕРСАЛЬНЫЙ, вместо реального компонента — рыба;
   инструкция: скопировать → заменить рыбу на данные компонента 1:1 из Figma».
6. Подключение `components/button.css`, `components/badge.css` из head убрано (кнопки больше нет);
   оставлены только `tokens.css` + `showcase.css`.

## Что НЕ трогать

- `button.html` (эталон-инстанс, наполнен кнопкой — `ds-btn` там остаётся).
- Каркас вкладок («Компонент / Описание / Анатомия / Поведение / Токены») и общий tab-JS.
- `showcase.css` / `tokens.css`.

## Проверка (DOM/computed, без скринов — RULES §7)

- `grep -c "ds-btn\|an-btn\|var BTN\|matrixBtn\|figmaVarName\|stateButton" component-template.html` → **0**.
- `grep -c "ds-fish" component-template.html` → >0; все заголовки рыбок = «Любой компонент ДС».
- Браузер (file://): console без ошибок; клик по вкладкам и под-вкладкам корректно переключает панели.

## Публикация и проверка после publish

- Публикация — автоматом через `publish_ds_web.py component-template.html` (RULES §4).
- **GH Pages CDN кэширует старую версию несколько минут** — `curl` на живой URL может показать
  старый файл, хотя залито верно. Источник истины — GitHub Contents API, НЕ CDN:
  `curl -s -H "Authorization: Bearer <token>" https://api.github.com/repos/Anders7Rusk/iiko-ds-web/contents/component-template.html`
  → проверять `size` и наличие `ds-fish`/`ds-btn` по base64-декодированному содержимому.
- Питфол подтверждения: удаление всех кнопок (item 1) — grep-нём 0 «ds-btn»/«an-btn»/«BTN», при этом
  НЕ забыть проверять `button.html` (там кнопки остаются — это правильно).

## Правило №1

Сначала план + вариант рыбы в чат → «ок» → только потом edit/publish. Замена на рыбу разрушительна
для вида мастера.
