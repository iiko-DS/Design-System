# Новая страница компонента из button.html (проверенный рецепт)

Когда надо собрать страницу НОВОГО компонента (chips, другой компонент) «по образу и подобию
остальных», НЕ собирай структуру с нуля и НЕ редактируй существующий файл компонента по кусочкам.
Возьми эталонный `button.html` как НЕТРОНУТУЮ основу и сделай минимальный набор целевых замен.

Юзер дважды за сессию сказал одно и то же: «посмотри как сделан button, повтори всё для chips».
Собственная вёрстка (генератор, свои классы/структура/порядок панелей) = «гавно», «что ты налепил».
Причина провалов — НЕ нехватка данных, а отход от каркаса эталона.

## Рецепт (порядок шагов)

1. **Копия как база:** `cp /opt/data/iiko-ds-web/button.html /opt/data/iiko-ds-web/<comp>.html`.
2. **Только целевые замены, НЕ перестановки.** Сохраняй ВСЮ разметку/классы/id каркаса
   (`comp-tab`, `comp-panel`, `comp-tabs--sub`, `component-code`, `cc-*`, `vc-*`, `po-*`,
   `matrix-root`, `var-code`, `token-tables`, `sizes-table`). Меняется только содержимое:
   - `chips.html`: `title`, `<h1>`, ссылку на CSS (`components/button.css` → `components/components.css`),
     заголовок сцены, блок контролов (`props-panel`), и весь `<script>` (данные + функции).
3. **Блок контролов (`props-panel`).** У эталона button есть лишние для чипа оси: **Dark Mode**,
   **Style**, **XS**, **Type=text**, **State=loading**. Чипсы: размеры M/S, типы Filled/Outlined,
   состояния Default/Hover/Press/Focus/Disable, переключатели «Элемент слева/справа/Текст» +
   поле «Chip text». Оси чипа: Size, Type, State, Элемент слева, Элемент справа, Текст, Chip text.
4. **КРИТИЧНО — баланс `</div>`.** Удаляя контролы (Dark Mode/Style/лишние строки), ТАКЖЕ удаляй
   соответствующее число закрывающих `</div>`. Иначе вложенность ломается: панель `#tab-variants`
   остаётся ВНУТРИ `#tab-interactive` вместо сестринской `#tab-component` → подвкладки
   «Интерактивный/Варианты» не переключаются (обе `block` / обе `none`).
   Проверка вложенности: `#tab-component.contains(#tab-variants)` должно быть `true` И
   `#tab-component.contains(#tab-interactive)` — true. Кривый случай: `vp.parentElement` = `interactive-wrap`
   (должно быть сестринская панель).
5. **Весь `<script>` заменяется одним блоком** «чипс-`<script>`» с теми ЖЕ именами функций/ид, что в
   эталоне (`renderStage`, `chipHTML`, `chipLabel`, `updateCodePanels`, `ccActive`, `cc-copy`,
   `vc-*`, `buildMatrix`, `matrixChip`, `updateVarInspector`, `buildTokenTables`, `buildSizesTable`).
   Меняй только данные и внутренности функций под компонент.

## Типовые ошибки (все встречены в этой сессии)

- **`.split('\n')`/`.join('\n')` в JS из Python-генератора.** Если пишешь JS внутри Python-строки,
  `\n` интерпретируется как реальный перенос → node/браузер падает «Invalid or unexpected token».
  В Python-источнике нужно `split('\\n')` / `join('\\n')`, чтобы в эмитированном JS был литерал `'\n'`.
  Проверяй синтаксис ДО браузера:
  `node --check <tmp.js>` (вытащить содержимое `<script>` и сохранить во временный файл).
- **Имя пути подписи — латиницей, как у эталона.** button: `button / M / neutral / filled / default`.
  Чип: `chips / M / filled / default`, НЕ «чипс / …» (рус.). И в статичной подписи
  (`po-label`), и в JS-функции `chipLabel`.
- **Иконки компонента из `icons/*.svg`, а не самодельные пути.** Для чипа: слева `add.svg`, справа
  `close.svg` (или `remove.svg`). fill иконки — цвет иконки `#616161` (`--ds-color-chips-icon-color`),
  НЕ `currentColor`, который наследует цвет текста `#333333` и делает крестик тёмным/жирным.
  Задавай явно: `<span style="color:#616161">`. Размер: иконка 20px (M) / 16px (S) по `--ds-size-*x`,
  у крестика — значение `-4`.
- **Матрица тоже должна рисовать иконки.** Не только label. `matrixChip` рисует `+ Chip ×`
  (иконка слева, текст, крестик справа), иначе чипы в матрице голые.
- **Тень — эффект узла, НЕ переменная.** В `components.css` у `.ds-chips` тени НЕТ (экспорт её
  пропустил). Ищи в `ds-full.json` → секция `effectStyles`, тень чипа = `Shadows/01 dp Sl`:
  `0 0 4px rgba(33,33,33,.12)` + `0 2px 2px rgba(33,33,33,.04)`. В CSS-переменной:
  `box-shadow: var(--ds-shadow-shadows-01-dp-sl)`. Проверять глазами и по computed
  `getComputedStyle(chip).boxShadow`.
- **Жёсткая проверка синтаксиса и вложенности ДО публикации.** После замены `<script>` прогнать
  `node --check`; в браузере проверить переключение подвкладок и заполнение инспектора
  (`vc-css`/`vc-html` должны быть непустыми, `updateVarInspector` заполняет их — иначе пусто).

## Верификация после замены

- Переключение подвкладок: клик «Варианты» → `#tab-interactive` display `none`, `#tab-variants`
  display `block`; обратно — инвертировано.
- Инспектор: клик по матричному чипу (`matrix-btn[data-*]`) заполняет `vc-label`, `vc-css`, `vc-html`.
- Токены: имена `--ds-color-chips-*` реальные (без «склейки», например `filleddefault`).
- Матрица: чипы `+ Chip ×`, типы × размеры × состояния + Disable.
- Ноль кнопочных остатков: `grep -c "ds-btn" <comp>.html` → 0 (кроме каркаса, если кнопка-эталон
  где-то задумана).

## GitHub Pages кэш — как проверять, что залито

`raw.githubusercontent.com` и сам `anders7rusk.github.io` могут отдавать старую версию из CDN-кэша
даже после успешной публикации («✓ залито: …»). Доверяй не raw-URL, а GitHub Contents API
(`api.github.com/repos/Anders7Rusk/iiko-ds-web/contents/<file>` + base64-decode содержимого) и
`?v=<бамп>`-параметру. `publish_ds_web.py` уже бампит кэш; при live-проверке добавляй
`?v=NNN` и дергай `curl -H "Cache-Control: no-cache"`. Расхождение CDN ~40–60с.
