# Визуальная самопроверка без vision: скриншот через chrome-headless-shell + пиксельный анализ

> **⚠️ НЕ ИСПОЛЬЗОВАТЬ без явной просьбы юзера (2026-08-22).** Правило юзера: «Не надо никогда нигде делать скриншоты. Это правило. пока я сам не попрошу» — самому скриншоты не делать (ни для самопроверки, ни для показа в чат); только по ЯВНОЙ просьбе. Проверка страниц — только DOM/computed/console. Файл оставлен как историческая справка (какие баги так ловились) — сам приём по умолчанию не применять.

## Установка headless-shell (unzip в системе нет — python zipfile)

```bash
cd /tmp && curl -s -o shell.zip "https://storage.googleapis.com/chrome-for-testing-public/126.0.6478.126/linux64/chrome-headless-shell-linux64.zip"
python3 -c "import zipfile; zipfile.ZipFile('shell.zip').extractall('/tmp/chrome-shell')"
chmod +x /tmp/chrome-shell/chrome-headless-shell-linux64/chrome-headless-shell
```

## Скриншот

```bash
/tmp/chrome-shell/chrome-headless-shell-linux64/chrome-headless-shell \
  --headless --disable-gpu --no-sandbox \
  --screenshot=/tmp/mine.png --window-size=1440,2400 \
  --virtual-time-budget=10000 --hide-scrollbars http://localhost:8456/button.html
```

- `--no-sandbox` обязателен в этом окружении.
- Сервер должен быть запущен (`python3 -m http.server 8456`) — на мёртвый сервер скриншот будет белым (1 уникальный цвет — признак пустой страницы).
- `--window-size=W,H` — эмулирует ширину окна; снимать на 1440 и на 1100, чтобы проверять обе раскладки адаптива.
- **virtual-time-budget не дожидается async-рендера**: figma.site (SitesRuntime) в headless отдаёт почти пустой скриншот — для референса figma.site этот метод не годится, для СВОЕЙ статичной страницы работает отлично.

## Снять НЕ дефолтную вкладку (Токены→Figma и т.п.) — через копию + инжект-скрипт

Если нужен скриншот подвкладки, которая открывается кликом (напр. «Токены»→«Figma»), а не стартовая: сделать копию страницы и инжектнуть `<script>` в конец `<body>`, который сам кликает цепочку вкладок. Так можно снять СВОЙ статичный рендер без сервера (по `file://`) и без ручной правки всех `is-active`-классов (они легко перепутать/сломать):

```python
# создать .shot-<tab>.html из button.html
src = open('button.html', encoding='utf-8').read()
inject = """<script>
window.addEventListener('load', function(){
  setTimeout(function(){
    var t = document.querySelector('.comp-tab[data-panel="tab-tokens"]'); if (t) t.click();
    setTimeout(function(){
      var f = document.querySelector('.comp-tab[data-panel="tokens-figma"]'); if (f) f.click();
      var p = document.querySelector('#tokens-figma'); if (p){ p.scrollIntoView(); window.scrollTo(0, p.getBoundingClientRect().top + window.scrollY - 40); }
    }, 60);
  }, 60);
});
</script>"""
src = src.replace('</body>', inject + '</body>')
open('.shot-figma.html', 'w', encoding='utf-8').write(src)
```
```bash
/tmp/chrome-shell/chrome-headless-shell-linux64/chrome-headless-shell --headless --no-sandbox --disable-gpu \
  --window-size=1500,2600 --virtual-time-budget=9000 --hide-scrollbars \
  --screenshot=/tmp/figma-mine.png "file:///opt/data/iiko-ds-web/.shot-figma.html"
```
- `file://` копия в проекте: относительные ссылки (`showcase.css?v=N`, `tokens.css`) подтягиваются из той же папки — сервер не нужен. Стоит `?v=N` в query — ок для file://.
- Селекторы — `data-panel` вкладок (см. `button.html`): `tab-*` верхние, `tokens-*` подвкладки «Токены».
- `--virtual-time-budget` обрабатывает `setTimeout` (клики в инжекте успевают сработать); `buildFigmaTable()` у нас вызывается на загрузке, так что таблица построена до клика.
- Проверка, что снялся НУЖНЫЙ таб: OCR с координатами (`uvx --from rapidocr-onnxruntime rapidocr_onnxruntime -img <png>`), искать заголовки нужной вкладки (напр. `Переменная|Алиас|Значение|Пример`), а не стартовой.

## Анализ PNG (pillow + numpy)

```python
img = np.array(Image.open('/tmp/mine.png').convert('RGB'))
print('unique colors:', len(np.unique(img.reshape(-1,3), axis=0)))  # 1 = пустая/белая
```

Ключевые приёмы:
1. **Маска цвета фона** (превью `#F5F5F5` vs селекты `#F3F3F5` различаются на 2 — маска 245±4 ловит ОБА; для разделения нужны отдельные маски: `abs(c-245)<3` и `abs(c-243)<3`).
2. **Поиск границ**: вертикальная линия панели `#E5E7EB` (229,231,235) — сумма по колонкам в зоне y → точные x панели. Так проверено: панель ровно 350px на x1041-1391.
3. **ASCII-карта зон** (100–120 колонок): буквы по цветам (R=акцент, .=#F5F5F5, o=#F3F3F5, #=тёмный, +=прочее) — видно общую структуру, чип, код, панель.
4. **Границы превью по строкам**: для y в [...] найти min/max x серого — сразу видно, растянут ли блок на всю ширину.
5. **Поиск ИКОНКИ в скриншоте (OCR их не видит — нет текста)**: маска «тёмных» пикселей (`r<140 and g<140 and b<140`) по полосе строк (например, строка вкладок y 88–122) → bbox min/max x,y — точная позиция иконки. Проверено 2026-08-21 (перенос иконки копирования): bbox x1092–1179 y98–111 подтвердил, что иконка стоит в правом краю строки вкладок, а в строке заголовка (y150–180) её нет. **Pitfall: диапазон x НЕ должен выходить за ширину картинки** (IndexError `image index out of range` при x до 1200 на PNG 1184px) — клампить `min(x1, w)` / `min(y1, h)`.

## Как это ловит реальные баги (кейс 2026-08)

1. **Дубликат CSS-правила**: итеративные патчи создали второй `.props-panel { padding:0; gap:14px }` позже в файле — он перебивал новое правило (padding 24px). На скриншоте панель выглядела «не так», но computed-style одной проверкой не поймать. Фикс: `grep -n 'класс' showcase.css` и удалить дубль.
2. **Брейкпоинт под сайдбар**: панель 350px + превью 1fr при сайдбаре 240px ломается в диапазоне 900–1250px (панель сжимает превью, чип/кнопка налезают). Фикс: `@media (max-width:1250px) { .interactive-wrap{grid-template-columns:1fr} .props-panel{border-left:none;border-top:1px solid #e5e7eb} }` — на узких панель встаёт ПОД превью (как в оригинале).

## Показ пользователю

Готовый скриншот приложить в чат: `MEDIA:/path/to/shot.png` — юзер сразу видит текущий рендер и указывает расхождения конкретно, вместо слепого гадания.
