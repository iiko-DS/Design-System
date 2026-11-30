# Пиксельная сверка своей страницы с рендер-эталонами Figma (проверено 2026-08, Radio button)

Цель: доказать «данные 1:1» без vision_analyze — доминирующие цвета рендера своей страницы должны
совпасть с рендер-эталонами Figma. В сессии это сработало идеально: совпадение по всем 6 вариантам
Radio button label и подтвердило, что текст Error = #333333 (а не #FF5252 — см. главный питфолл).

## Эталон (Figma)
1. Собрать id вариантов COMPONENT_SET из nodes-дампа (`children[].id`).
2. `GET /v1/images/{key}?ids=<через запятую>&format=png&scale=2` → `images` = URL на S3; скачать:
   `urllib.request.urlretrieve(v, fn)`. Все 14 вариантов — один запрос (лимит ~60 id).
3. Доминирующие цвета: PIL + `Counter` по пикселям. Пропускать чистый белый фон; прозрачный фон PNG
   в RGB превращается в #000000 — игнорировать его (это не цвет компонента).
4. Размеры рендера — подсказка о видимости слоёв: компонент 20×20 @scale2 → 40×40; вариант со
   ВИДИМОЙ подложкой State 28×28 → 56×56 (подложка есть в рендере); скрытые слои (`visible=false`)
   в рендер не попадают (Default/Disable → 40×40, подложки нет).

## Своя страница
1. Автономная тестовая страница: JS-генерация превью ТОЙ ЖЕ разметкой и данными, что в целевой
   странице (иконки, классы, инлайн-цвета), + `tokens.css` + `components/selection.css`.
2. Рендер: `chrome-headless-shell --headless --disable-gpu --no-sandbox --screenshot=out.png
   --window-size=1300,120 --hide-scrollbars --virtual-time-budget=5000 http://127.0.0.1:PORT/page.html`
   (бинарь /tmp/chrome-shell/chrome-headless-shell-linux64/chrome-headless-shell; ~12KB PNG = контент
   есть, несколько KB = пусто). Писать скрипт/страницу в /opt/data (в /tmp write запрещён).
3. Кроп каждого превью по ИЗВЕСТНОЙ геометрии (не искать блоки по пикселям — текст рвёт их на глифы):
   напр. 6 блоков в ряд, padding 20px, каждое превью 173px + margin 30px → x0 = 20 + i*203.
4. Доминирующие цвета кропа vs список эталона. Совпадение = данные верны.

## Подтверждённая таблица (Radio button label, 6 вариантов)
| вариант | текст | иконки |
|---|---|---|
| Normal/Deselected | #333333 | #616161 |
| Normal/Selected | #333333 | #448AFF |
| Error/Deselected, Error/Selected | #333333 (НЕ #FF5252) | #FF5252 |
| Disable/Deselected, Disable/Selected | #9E9E9E | #9E9E9E |

Иконки radio_button_unchecked/checked — SVG-векторы из Figma (см. раздел «Иконка компонента →
SVG-вектор» в SKILL.md), вставлять с `fill="currentColor"`, цвет — инлайн по варианту.
