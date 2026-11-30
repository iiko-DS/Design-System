# Структура CSS-библиотеки по страницам Figma (_DS)

С 2026-09 стили ДС разложены по страницам Figma (у страниц суффикс `_DS`, напр. `«🟡Card_DS»`).
Каждый компонент — ОТДЕЛЬНЫЙ файл, в папке своей страницы:

```
components/
  Button_DS/button.css            # Button + Button group (семья .ds-btn)
  Card_DS/card-view.css           # Card view/header/content/footer (семья .ds-card)
  Tabs_DS/tabs.css                # Tabs + Tab element (из старого navigation.css)
  Divider_DS/divider.css          # Divider (из navigation.css)
  Banners_DS/banner.css           # Banners (из navigation.css)
  ... (все 37 страниц, 95 компонентов)
  index.css                       # агрегатор: @import всех *_DS/*.css
```

Конвенция имени папки: название страницы Figma, каждое слово с большой буквы через `-`, в конце `_DS`:
`"Form field+Input" -> Form-Field-Input_DS`, `"🎨Card" -> Card_DS`. Имя файла = slug компонента в нижнем регистре.

## Как пересобрать
`python3 /opt/data/iiko-ds-web/scripts/rebuild_components_by_page.py`
- Источник структуры: `plugin/data/group-*.json` (39 страниц, `page` + `items`).
- Источник значений: существующие `components/*.css` (правила НЕ пересобираем).
- Бэкап старого состояния: `.backup-rebuild-*/` в iiko-ds-web.
- Каталоги `*_DS` пересоздаются (старые удаляются), флет-файлы остаются до ручного переноса в `_legacy/`.

## Питфоллы сплита
1. **[id]-блоки в components.css**: каждый начинается с `/* Name [id] — N вариантов */`, но следом может идти **вторая строка-комментарий** (`/* height из макета … */`). Регэксп-сплит с lookahead `(?=^/\* )` ошибочно останавливал тело на ней → пустой файл. Правильный lookahead — только на следующий `[id]`-заголовок: `(?=^/\* [^\n]*\[\d+:\d+\]|\Z)`.
2. **Регистр папок**: раньше конвенция плыла (`Form-field-Input_DS` vs `Form-Field-Input_DS`). Единая конвенция — title-case каждого слова + `_DS`. Карта ссылок в HTML должна строиться из фактически созданных путей, не из головы.
3. **Дубли по слагу**: компоненты с одинаковым именем на разных страницах (напр. `Chips Input` дважды на `Chips-Input_DS`, `Divider` на `Divider_DS` и `UI-Components_DS`) — у каждого своя папка/страница, слагу `chips-input`/`divider` не пересекаются по папкам.
4. **Cyrillic-гомоглиф** `С` в именах Figma (`"List (Сontainer)"`) выбивается из `[A-Za-z0-9]` → слаг `list-ontainer`. Косметика, можно игнорировать.

## Публикация
`/opt/data/scripts/publish_ds_web.py` — DEFAULT теперь авто-собирает `components/*_DS/*.css` + `index.css`
(вместо старого флет-списка). Старые флет-файлы с remote удаляются вручную через Contents API (DELETE),
т.к. скрипт удаление не делает. Источник правды = живой сайт (GH API/curl), не локальные файлы.
