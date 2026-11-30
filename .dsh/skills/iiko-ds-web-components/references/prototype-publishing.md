# Публикация прототипа-страницы ДС (iiko-ds-web prototypes)

Юзер жёстко требует: **«Это для всех прототипов касается» / «как все остальные прототипы»**.
Не строй по памяти про любой путь — сначала открой реальные файлы и прошлые сессии.

## ⚠️ ДВА РАЗНЫХ пути публикации — не путать (корень ошибки)
| Класс | Где файл | Куда публикуется | Как |
|---|---|---|---|
| **Прототип-страница ДС** (`birthday-gift.html`, `product-catalog.html`, `receiving.html`, `production-settings.html`, `order-confirmation.html`) | `/opt/data/iiko-ds-web/prototypes/` | **GitHub Pages** | `scripts/publish_ds_web.py` (добавить в DEFAULT) |
| **Самодостаточный интерактивный прототип / веб-приложение** (конструктор шапки KDS) | отдельный файл (`/opt/data/*.html`) | `/var/www/<name>/` + fallback-сервер на порт из `PROTO_PORT_RANGE` → `http://hermes.iiko.ru:8300` | `scripts/serve-www-fallback.py` — см. `interactive-html-prototype/references/publishing-iiko.md` |

Ошибка сессии: я собрал DS-прототип в `/opt/data/proto-catalog/` и INLINE'нул весь DS-CSS (424КБ),
потому что в голове был путь `/var/www`/`:8300` (это про KDS). Юзер трижды поправил («не только кдс»,
«посмотри другие сессии»). Правильный путь для прототипа-страницы ДС — НЕ `/var/www`, а `iiko-ds-web/prototypes/` + `publish_ds_web.py`.

## Структура файла (проверено на готовых прототипах)
- **CSS ПОДКЛЮЧАЕТСЯ ССЫЛКАМИ, НЕ ВСТАВКОЙ.** Никогда не инлайнить CSS в `<style>`.
```html
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../tokens.css?v=310">
<link rel="stylesheet" href="../components/components.css?v=310">  <!-- auto-generated: ds-search, ds-table-*, ds-expansion-*, ds-input-number, ds-list-item, ds-menu-item, ds-arrow, ds-sidenav-* -->
<link rel="stylesheet" href="../components/button.css?v=310">       <!-- ds-btn -->
<link rel="stylesheet" href="../components/input.css?v=310">        <!-- ds-input -->
```
  (нужны banner/tabs/card/toggle/stepper/selection/badge/navigation — добавить `../components/<имя>.css?v=N`)
- **`?v=N` cache-bust** — текущее N брать GREP'ом, не по памяти:
  `grep -rhoE '\?v=[0-9]+' iiko-ds-web --include='*.html' | grep -oE '[0-9]+' | sort -n | tail -1` (на момент сессии = 310).
- **Иконки** — inline SVG `fill="currentColor"` внутри `<span class="ds-btn__icon" data-icon="<имя>">`
  (атрибут `data-icon="<имя>"` — конвенция всех прототипов; легко проверить, что иконка на месте).
  Файлы-исходники: `iiko-ds-web/icons/*.svg`. Только 35-иконный набор ДС; нет нужной → брать ближайшую
  из набора и ПОМЕТИТЬ юзеру, свои не рисовать.
- **Вид — только ДС**: `var(--ds-*)` без хардкода; веса ≤500 (в ДС нет 600/700) — «Категории», счётчики
  панелей, суммы в макете были 600 → ставим 500; главный CTA = `ds-btn--accent ds-btn--filled` (#448AFF),
  тёмного filled #212121 в ДС нет (в макете «Оформить заказ» был тёмным — в ДС это акцент).

## Какая CSS к какому компоненту
- auto-generated (поиск, таблица-ячейки/строки, expansion-content, input-number, list-item, menu-item, arrow): **все в `components/components.css`**
- `ds-btn` → `button.css` · `ds-input` → `input.css` · `ds-btn-icon` → `button-icon.css`
- `ds-toggle` → `toggle.css`, `ds-stepper` → `stepper.css`, tabs → `navigation.css`

## Публикация
1. Файл → `/opt/data/iiko-ds-web/prototypes/<name>.html` (рядом с остальными).
2. Добавить `"prototypes/<name>.html"` в список `DEFAULT` в `/opt/data/scripts/publish_ds_web.py` (после последнего прототипа). ⚠️ Сначала прочитать файл целиком — его может параллельно править другой субагент.
3. `cd /opt/data && python3 scripts/publish_ds_web.py prototypes/<name>.html` → «✓ залито».
4. URL: `https://anders7rusk.github.io/iiko-ds-web/prototypes/<name>.html`.

## Проверка
- Локально: `cd /opt/data/iiko-ds-web && python3 -m http.server <порт>` — сервер ИЗ КОРНЯ `iiko-ds-web`,
  чтобы `../components/` резолвились (не из папки прототипа, иначе `../` уйдёт не туда и всё 404).
  ⚠️ если порт занят (`Address already in use`) — сначала убить старый сервер, поднять на другом порту.
- Браузер: DOM/computed — нет горизонтального скролла (`document.documentElement.scrollWidth > clientWidth`),
  токены применились (фон #F5F5F5 → `--ds-color-brand-neutral-super-light`, акцент #448AFF, поиск #F8F9FC/радиус 12),
  иконки отрисованы (20px, brand 32px), JS-ошибок 0.
- Живой URL: `curl -s -o /dev/null -w "%{http_code}\n"` на сам файл И на каждый подключённый css — все должны быть 200
  (GH Pages пропагируется ~30–60 с).
- После правок: поднять `?v=N` на ссылках, иначе браузер юзера кэширует старую страницу.

## Pitfalls сессии
- Я сначала собрал прототип самодостаточно с инлайн-CSS (424КБ) и не в `iiko-ds-web/prototypes/` — это НЕ паттерн.
- Иконок `factory / category / exit_to_app / visibility / shopping_cart_checkout` НЕТ в наборе ДС (35) —
  поставил `apps` (логотип+категории) и `open_in_new` (выход/посмотреть заказ), пометил юзеру.
- В макете заголовок «Категории» был Segoe UI 18/600 → в ДС 18px/500 (body-l).
- Панели/степпер статичны (без JS) — свернуть-развернуть и пересчёт суммы добавлять только по явному «ок».
