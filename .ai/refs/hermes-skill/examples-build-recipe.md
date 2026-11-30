# Рецепт сборки примеров-фрагментов (кнопка, веб-гайд Button_DS)

Проверено на `components-web/components/Button_DS/preview.html`: шесть фрагментов реальных экранов
на компонентах ДС, живое поведение, без ошибок в консоли.

## 1. Посмотреть страницу и демку

```bash
# страница гайда по http (file:// ломает относительные пути и icons.js)
cd ~/GitHub/iiko-DS/Design-System && python -m http.server 8777 --bind 127.0.0.1
# http://127.0.0.1:8777/components-web/components/Button_DS/preview.html
```

Демка iiko: `https://chain-demka.iikoweb.ru/navigator/index.html#/auth/login`, вход `adm / 123`.
Логин — через нативный setter + `input`/`change` (Angular иначе не видит значения).

## 2. Обвязка окна (свои классы, не компонент)

```css
.ex-win { background:#fff; border:1px solid var(--ds-color-stroke-default,#e0e0e0); border-radius:12px;
          overflow:hidden; width:fit-content; max-width:100%; }
.ex-win--920 { width:920px; }  .ex-win--520 { width:520px; }
.ex-head { display:flex; align-items:center; justify-content:space-between; gap:16px;
           padding:0 16px; min-height:56px; border-bottom:1px solid var(--ds-color-stroke-default,#e0e0e0); }
.ex-head__main { display:flex; align-items:center; gap:12px; }   /* БЕЗ min-width:0 — ломает nowrap */
.ex-head__actions { display:flex; align-items:center; gap:8px; flex-shrink:0; }
.ex-h1 { flex-shrink:0; font:500 20px/28px var(--ds-font-family,Roboto,sans-serif); color:var(--ds-color-text-ui-text-color,#333); }
.ex-bar { display:flex; align-items:center; justify-content:space-between; gap:16px;
          padding:0 16px; min-height:48px; border-bottom:1px solid var(--ds-color-stroke-default,#e0e0e0); }
.ex-filters { display:flex; align-items:center; gap:12px; padding:6px 16px; min-height:44px;
              border-bottom:1px solid var(--ds-color-stroke-default,#e0e0e0); }
.ex-tbl { display:flex; flex-direction:column; }
.ex-tr { display:flex; }
.ex-tr > * + * { margin-left:-1px; }               /* рамки ячеек не двоятся */
.ex-tr:last-child .ds-table-content-cell { border-bottom:0; }
.ex-foot { display:flex; justify-content:flex-end; gap:8px; padding:12px 16px;
           border-top:1px solid var(--ds-color-stroke-default,#e0e0e0); }
.ex-rowact { display:flex; gap:4px; opacity:0; transition:opacity .12s; }
.ex-tr:hover .ex-rowact, .ex-tr:focus-within .ex-rowact { opacity:1; }
.ex-checked .ds-table-content-cell { background:var(--ds-color-table-row-content-hover-background,#f5f5f5); }
.ex-hidden { display:none !important; }
```

Ширины колонок — отдельными классами (`.ex-c-num {width:300px}` и т. д.), подбирать по самой
длинной подписи: `ds-table-header-cell__label` идёт с `nowrap`.

## 3. Разметка

Шапка экрана:
```html
<div class="ex-head">
  <div class="ex-head__main"><span class="ex-h1">Заказы поставщику</span>
    <button class="ds-btn ds-btn--xs ds-btn--neutral ds-btn--text"><span class="ds-btn__label">Что нового?</span></button></div>
  <div class="ex-head__actions">
    <button class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text" aria-label="Поиск">
      <span class="ds-btn-icon__icon"><span class="material-icons">search</span></span></button>
    <button class="ds-btn ds-btn--m ds-btn--positive ds-btn--filled">
      <span class="ds-btn__icon"><span class="material-icons">add</span></span><span class="ds-btn__label">Создать</span></button>
  </div>
</div>
```

Таблица — родные строки/ячейки ДС (не `<table>` и не собственные `ex-tr`):
```html
<div class="ds-table-header-row">
  <div class="ds-table-header-cell" style="width:192px">
    <div class="ds-element-cell ds-element-cell--text-ui"><div class="ds-text-ui">
      <div class="ds-text-ui__content"><span class="ds-text-ui__list-item">Имя в системе</span></div>
      <span class="ds-text-ui__element-right">
        <span class="ds-icon-size ds-icon-size--5x ds-icon-size--state ex-sortico" role="button" tabindex="0">
          <span class="material-icons">arrow_downward</span></span></span>
    </div></div></div>
</div>
<div class="ex-rows">
  <div class="ds-table-content-row">
    <div class="ds-table-content-cell" style="width:192px">
      <div class="ds-table-content-cell__element"><div class="ds-element-cell ds-element-cell--text-ui">
        <div class="ds-text-ui"><div class="ds-text-ui__content">
          <span class="ds-text-ui__list-item">si</span></div></div></div></div></div>
  </div>
</div>
```

**Ширины — только inline `width`, не `flex: 0 0`:** у ячеек в компоненте `width: fit-content`, и
flex-basis её не перебивает. Плюс `.ex-win .ds-table-header-cell, .ex-win .ds-table-content-cell
{ flex-shrink: 0 }`. Сумма ширин должна быть ≤ ширины окна: в fixes.css у шапки `overflow:hidden`,
у строк — нет; переполнение даёт срез шапки и «поплывшие» колонки.

Чекбокс, тумблер, чип, вкладки, поле:
```html
<label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox" data-ex-check><span class="ds-checkbox__box"></span></label>
<label class="ds-slide-toggle"><span class="ds-slide-toggle__row"><input class="ds-slide-toggle__input" type="checkbox"><span class="ds-slide-toggle__track"></span><span class="ds-slide-toggle__title">Показывать удаленные</span></span></label>
<span class="ds-chips"><span class="ds-chips__chip-container"><span class="ds-chips__label">Demka-aurora-1</span><span class="ds-chips__icon" role="button" tabindex="0"><span class="material-icons">close</span></span></span></span>
<div class="ds-tabs"><button class="ds-tab ds-tab--active">Основное</button><button class="ds-tab">Данные</button></div>
<div class="ds-input ds-input--m"><div class="ds-input__frame"><div class="ds-input__content"><input class="ds-input__field" type="text"></div></div></div>
```

## 4. Поведение (маленький inline-скрипт в конце страницы)

- loading: класс `ds-btn--loading` + `aria-busy` + `disabled` на 1500 мс;
- фильтр: кнопка переключает `ex-hidden` на чип-строке и «Очистить»;
- массовые: `sync()` считает отмеченные, пишет «Выбрано: N», прячет/показывает действия через
  `ex-hidden`, тоглит `ex-checked` на строке, ставит `indeterminate` у «выбрать все»;
- форма: `input` включает disabled-кнопки, клик → loading, «Сгенерировать новый» пишет значение в поле;
- панель/баннер: два блока, переключаемых `ex-hidden` туда-обратно.

## 5. Проверка

```python
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True)
    pg = br.new_page(viewport={"width":1600,"height":1200})
    pg.on("pageerror", lambda e: print("PAGEERROR:", e))
    pg.goto(URL, wait_until="load"); pg.wait_for_timeout(900)
    print(pg.evaluate("""() => [...document.querySelectorAll('.ex-win')].map(w => ({
      w: Math.round(w.getBoundingClientRect().width),
      over: [...w.querySelectorAll('*')].filter(e => e.scrollWidth - e.clientWidth > 2)
             .map(e => String(e.className).split(' ')[0] + ':' + (e.textContent||'').trim().slice(0,24)).slice(0,6)
    }))"""))
    print(pg.evaluate("""() => [...document.querySelectorAll('.ex-win .material-icons')]
        .filter(e => !e.hasAttribute('data-ds-icon'))
        .map(e => (e.textContent||'').trim())"""))   # должно быть []
    br.close()
```

Клики в тестах — по `label.ds-checkbox`: сам `input` визуально скрыт и `.check()` падает по таймауту.

**Сверка колонок шапки и строки** (ловит разъехавшиеся ширины):
```python
xs = lambda el: [(round(c.getBoundingClientRect().x), round(c.getBoundingClientRect().width))
                 for c in el.children]
# head == row и sum(width) <= ширина окна
```

Скрин самого блока — `handle.as_element().screenshot(...)` по `#ex-<id>` → `closest('article')`:
так юзеру показывают ровно то, что отдаётся, без всего экрана.

## 6. Состав примеров (Button, веб-гайд) — после правок юзера

`ex-header` шапка «Заказы поставщику» (только полоса) · `ex-toolbar` полоса действий над таблицей
(тумблер + «Добавить») и 2 строки сотрудников · `ex-bulk` действия над выборкой строк
(«Выбрано: 2 ✕», «Редактировать»/«Удалить», 5 строк) · `ex-footer` только низ панели:
два поля + футер «Отменить / Сохранить / Сохранить и закрыть».

Снято по замечаниям: панель целиком, панель удаления (дубль роли), баннер (в iiko снизу снекбар без
кнопок), заголовок раздела внутри примера про полосу действий, третья-пятая строки таблицы.
