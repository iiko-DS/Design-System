# Инструменты и грабли: чем собирать страницу компонента

Дополнение к `.ai/process-component-page.md` (правила — там). Здесь — как именно это делается:
какие скрипты, какие команды, где падает и почему. Всё проверено на страницах Button и Checkbox.

## 1. Проверка страницы

```bash
python .ai/check-page.py components-web/components/<Компонент>_DS/preview.html --stem <Компонент>
```
Проверяет: два названия разделов · один `h1` · `g-nav__h2` = 2 · подпунктов = разделы + примеры ·
названия примеров с компонента · `pb-` и id узлов не в тексте · нет `figure`/`img` · у чисел есть `px` ·
веса 600/700 отсутствуют · все таблицы `.pg-tokens` · таблицы ≤ 4 строк · нет чисел «пять мест / три примера».

## 2. Playwright: клики и замеры

- Запуск: `p.chromium.launch(channel="chrome")` (системный Chrome), `page.goto("file:///…/preview.html")`.
- **`input` у чекбокса и радио визуально скрыт** (`opacity: 0`, 0×0) — `.check()` падает по таймауту 30 с.
  Кликать через `locator('…').evaluate("e => e.click()")` (событие `change` при этом летит) или по `label`.
- Замеры — только `bounding_box()` / `getBoundingClientRect()`, не «на глаз»: центр площадки = отступ сверху
  равен отступу снизу; меню — правые края с иконкой; `z-index` через `getComputedStyle`.
- Скроллы: `getComputedStyle(el).overflowY` + `scrollHeight vs clientHeight`; окно примера —
  `overflow: visible`, внутренних полос быть не должно; страница — без горизонтального скролла на 1280 / 1024 / 768.
- Ошибки страницы: `page.on("pageerror")` и `page.on("console", m => m.type === "error")` — в отчёт как `errors: []`.

## 3. Мост в VS Code (отрисовка агентом)

- Положить ТЗ в `c:\Users\asukharev\GitHub\iiko-DS\Design-System\.ai\approved\<имя>.md`.
- Расширение «Mobile Queue Bridge» само открывает чат и отправляет файл; лог:
  `%APPDATA%\Code\logs\<сессия>\window1\exthost\output_logging_*\1-Mobile Queue Bridge.log`
  (строки «новое ТЗ: …», «журнал: … отправлено в VS Code», «лимит параллельности: в работе 1 из 1, … ждёт»).
- `mobQueue.maxParallel = 1` — одна задача за раз; остальные ждут в очереди.
- Отчёт агента приходит в `.ai/done/<имя>.md`; после него — проверка скриптом и кликами, затем отчёт заказчику.

## 4. Figma: где искать места компонента

- Реестр файлов: `.ai/figma-links.md` (92 файла) — ключ берётся из ссылки `figma.com/design/<ключ>`.
- Найти страницы: `GET /v1/files/<ключ>?depth=1` → `document.children[]`.
- Скан страницы: `GET /v1/files/<ключ>/nodes?ids=<page_id>&depth=30` — **глубина нужна большая**:
  на `depth=7` компоненты внутри организмов не видны, на `depth=30` видны (проверено: 20 411 узлов).
- Искать по имени узла (`radio`, `переключатель`, `checkbox`, `status`, `статус`), печатать цепочку родителей
  (`Menu container > Menu item > Element left`) и тексты внутри инстанса.
- Сканер-прототип: `%LOCALAPPDATA%\Temp\demka\scan_radio_all.py` — обходит файлы реестра, страницы с именами
  про настройки/формы/карточки/диалоги, печатает «страница: узлов N, radio K» и контекст.

## 5. Демостенд iikoWeb (поведение и места)

- Драйвер: `scripts/demka.py` (скилл `ds-usage-examples`), вход `adm/123`, шаги файлом:
  `go <hash>`, `click <текст>`, `js <выражение>`, `menu`, `text`, `shot <имя>`.
- Меню разделов: `fetch('/api/app/menu')` → `j.data[]` с полями `title`, `code`, `children[]`
  (старая версия шага `menu` ждала `j.menu` — исправлено, теперь читает `j.data`).
- Радио/чекбоксы в Angular-приложении: `mat-radio-button`, `input[type=radio]`, `[role=radio]`.

## 6. Чаты компонентов (Hermes «Задачи»)

- Имя задачи и сессии: `<Компонент> — страница компонента`. Автозаголовок «Ожидание команды начинай»
  ни о чём не говорит — переименовывать сразу в `state.db`:
  `UPDATE sessions SET title=?, title_source='manual' WHERE id=?` (read-write, приложение подхватит при refetch).
- Чат компонента получает стоп-текст; работа начинается по слову «начинай» от заказчика.
- Работа по компоненту ведётся **в чате этого компонента**, не в общем чате.

## 7. Выдержки на подтверждение

- Кроп делается пикселями исходного файла; для скриншотов демки координаты кропа = ×2 от того, что
  показывает vision (окно 1600 рисуется в модели как 800).
- У демки левая полоса меню — x 0–330 при окне 1600; кроп начинать с x≈336–350, иначе в выдержку попадёт меню.
- У рендера Figma (`&format=png&scale=2`) кроп режется по пикселям PNG; по краям почти всегда соседние слои.
- Перекропил — сохранять файл под НОВЫМ именем (картинка подставляется по имени; тот же путь = старая версия).
- Скрипт кропа: `scripts/crop.py` (скилл `ds-usage-examples`).

## 8. Материалы из скилла Hermes (теперь в репозитории)

- `.ai/refs/hermes-skill/` — 13 справочников: карта источников, рецепт сборки примеров, замеры
  (`measure-from-source.md`), обзор мест кнопки, гайдлайн использования (`usage-guideline.md`),
  матрица приёмки страницы (`page-acceptance-matrix.md`), инвентарь файлов Figma.
- `.ai/scripts/` — рабочие скрипты: `demka.py` (демостенд), `crop.py` (выдержки), `figma_places_sweep.py`
  (обход файлов реестра), `figma_component_scan.py`, `figma_frames.py`, `figma_links_registry.py`,
  `figma_buttons_scan.py`, `figma_button_find.py`, `cdp_check.mjs`.
- Скрипты запускаются из корня репозитория: `python .ai/scripts/demka.py steps.txt`.

## 9. Приёмка одной командой

```bash
python .ai/accept-page.py components-web/components/<Компонент>_DS/preview.html --stem <Компонент>
```
Делает: структурные правила (`check-page.py`) · JS-ошибки · внутренние скроллы окон примеров ·
горизонтальный скролл страницы 1280 / 1024 / 768 · привязку меню к иконке (правые края ±2 px, ниже триггера,
`z-index` ≥ 10, без сдвига вёрстки) · внутренний скролл меню · таблицы ≤ 4 строк. Код выхода 1 при FAIL.
Проверено: Checkbox 29 PASS, Radio 24 PASS, Button 24 PASS.

## 10. Полный проход прототипа одной командой (proto-verify)

```bash
node tools/proto-verify.mjs --file ProtoApp-Draft/<раздел>/<страница>.html \
  --states default,check,panel --widths 320,375,390,430,768,1024,1440 \
  [--recipe <файл проверок .mjs>] [--shots _verify-tmp/shots/<имя>] [--json .dsh/audit/proto-verify.json]
```

- Один сервер, один headless Chrome, все состояния × ширины за проход; один `evaluate` на состояние×ширину.
- Generic L1: `js-errors`, `horizontal-overflow`, `broken-anchors`, `empty-icons`, `broken-images`, `network-failed`.
- L2-проверки — рецепт: `export default { checks: [{ id, title, severity, expr, onlyStates, onlyWidths, … }], screens: [{ name, state, width, selector, fullPage }] }`; `expr` — JS-выражение в странице, возвращает массив строк-нарушений (или `async`).
- L3-скриншоты — только перечисленные в `screens` (шапка, 3 блока, эталон, спорные состояния), а не все состояния×ширины.
- Если вёрстка считается только при загрузке, добавить `--reload-per-width`.
- `rules-lint.mjs` принимает несколько `--file` / `--files a,b` — один Chrome на весь список изменённых HTML.
- Выход: `всего: N · проверено: N · FAIL: K`, код выхода 1 при FAIL; отчёт — `--json`.
- Снимки одного состояния идут без повторной загрузки страницы (меняются ширина/скролл); в JSON-отчёте `timings: { checksMs, shotsMs }` и `ms`. Хук `verify-hook.mjs` запускает независимые проверки параллельно (`ms` в `hook-check-last.json`).
- Два контура (R92): черновой — `proto-verify` без `--shots` (хук + машинный L1/L2, в ответе «рабочая версия»); финальная приёмка — с `--shots` (L3 глазами) и только если правка могла менять вид; правки текста/данных/JS-логики — без `--shots`.
