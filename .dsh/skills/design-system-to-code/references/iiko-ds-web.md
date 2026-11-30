# Прослойка ДС iiko — реализация v0.1 (2026-08)

## Артефакты

- Репо: `Anders7Rusk/iiko-ds-web` (публичный) → https://anders7rusk.github.io/iiko-ds-web/
- Локально: `/opt/data/iiko-ds-web/`
  - `tokens.css` — 1081 переменная, генерируется из DS.json
  - `components/button.css`, `components/input.css`, `components/selection.css` (Checkbox+Radio), `components/badge.css`
  - `index.html` — витрина (секции + блоки «Копировать»), `guides/guide-components.md`, `guides/guide-prototyping.md`
- Данные Figma: `/opt/data/ds_components_raw.json` (страницы, depth=3), `/opt/data/ds_components_full.json` (259 нод вариантов, depth=6), `/opt/data/figma_refs/` (18 рендер-эталонов PNG)
- Скрипты `/opt/data/scripts/`: `ds_tokens.py`, `check_tokens.py`, `publish_ds_web.py`, `collect_full.py`, `figma_dump.py`, `figma_detail.py`, `analyze.py`, `btn_summary.py`, `input_summary.py`, `sel_summary.py`, `figma_refs.py`

## Обновление после изменения ДС в Figma

> ⚠ Деплой нужен после **ЛЮБОЙ** правки файлов, не только после перевыгрузки Figma: юзер
> смотрит GitHub Pages, а не `/opt/data/iiko-ds-web/`. Пропустил `publish_ds_web.py` →
> «не вижу что иконка перенеслась» при корректном локальном файле. После каждого изменения:
> `python3 /opt/data/scripts/publish_ds_web.py` → curl-проверка прода (grep нового маркера) →
> ссылка юзеру с `?v=N+1`.

1. Перевыгрузить `DS.json` (Figma API, токен `/opt/data/.figma-token`, файл CJBjyS1OnRXqiOqaXYVCVd) → `.hermes/desktop-attachments/DS.json`
2. `python3 /opt/data/scripts/ds_tokens.py` — перегенерация tokens.css
3. Поправить затронутые компоненты (только var(--ds-*))
4. `python3 /opt/data/scripts/check_tokens.py` — все переменные существуют, хардкодов нет
5. `python3 /opt/data/scripts/publish_ds_web.py` — заливка только изменённых файлов (sha256-стейт `/opt/data/.ds-web-sync-state`), Pages уже включён
6. Локальный предпросмотр: `cd /opt/data/iiko-ds-web && python3 -m http.server 8456` (или симлинк в /var/www на hermes.iiko.ru:8300)

## Компоненты v0.1 (все со страниц «🔵Готово 🧾»)

- **Button**: 153 варианта (XS 91×24 / S 109×28 / M 125×36, rad 8, pad 6-8-12, text 12/14px 500)
  Стили × типы × состояния; Warning Outlined/Text текст = #EA7806; Disable = #EBEBEB/#9E9E9E; Loading — вне скоупа (spinner Angular).
- **Input**: M 250×48 rad 12 (лейбл 12px #616161 + поле 16px #333), S 250×36, XS 250×28 pad 8 (без лейбла).
  Default #F8F9FC/#E0E0E0 → Hover #F5F5F5/#9E9E9E → Focus #448AFF → Error #FF5252 → Disable #F5F5F5/#EBEBEB. Placeholder #D6D6D6. Support text 12px.
- **Checkbox/Radio**: иконки Material 20px через `::before` (check_box / check_box_outline_blank / indeterminate_check_box / radio_button_checked / radio_button_unchecked). Normal #616161→#448AFF, Error #FF5252, Disable #9E9E9E. Label 14px #333, support 12px с отступом 28px.
- **Badge**: Counter 19×18 rad 9999 (текст 12px/500 #FFF, pad 0 4px), Point 8×8. Стили: Accent #448AFF, Positive #14B456, Warning #FFAB40, Negative #FF5252.

## Сверка (что проверялось)

- computed styles в браузере против Figma: размеры/цвета/радиусы/шрифты всех ключевых вариантов — совпали.
- Специфичность: `checked+error/disabled` требовал селекторы `.error input:checked + .box` (0,4,0).
- Пиксели эталонов: края фигур (центр — прозрачные вырезы/белые цифры).
- Консоль браузера без ошибок; `indeterminate` выставляется `input.indeterminate = true` (JS).
