# Замена хардкода страницы на токены: hex — ОСНОВНОЙ или FALLBACK (диагностика)

Класс задачи: юзер просит «замени жёсткие данные на значения из файлов» по компонентной странице
(`button.html`, `badge.html`, `radio.html`, `checkbox.html`, `input.html`). Данные берутся из уже
вытащенных файлов (`tokens.css`, `ds-full.json`, `figma_catalog.json`, `/tmp/ds-kit/trees/<id>.json`),
НЕ из Figma.

## Главное правило: НЕ гонись за «заменить все hex». Сначала определи роль каждого hex.

Один и тот же hex может быть либо ОСНОВНЫМ значением, либо FALLBACK. От этого зависит, чинить ли.

### A. hex как fallback → УЖЕ на токенах, НЕ конвертировать
Код вида:
```js
background: var('--ds-color-badge-' + style + '-background', '#448AFF')
color: var(--ds-color-radio-button-label-text-color, '#333333')
```
Токен — основной, второй аргумент `var()` — запас на случай отсутствия токена.
Это правильное состояние (как у кнопки ПОСЛЕ конверсии). Менять нечего.

### B. hex как основное значение → на хардкоде, конвертировать
Код вида:
```js
'background: ' + colors.bg + ';'
'color: ' + colors.icon + ';'
```
hex вставляется напрямую, без `var()` и токена. Вот это и есть «жёсткие данные из Figma».

## Один компонент может быть смешанным — проверяй КАЖДОГО потребителя отдельно
`radio.html`: код-панель (`rdCssLines`) строит `var(--ds-color-radio-button-*, hex)` — уже на токенах.
А матрица (`matrixRadio`) вставляет `colors.bg`/`colors.icon` напрямую hex. Только матрицу чинить.

## Реальные кейсы (2026-09-02)
- `button.html` — `BTN.colors[style][type][state]` → `{bg,border,label}` были ОСНОВНЫМИ (B):
  конвертированы в `var(--ds-color-button-*)`. 168 токенов, 0 hex в блоке, 162 кнопки матрицы.
- `badge.html` — `BADGE.colors`/`BADGE.text` использовались ТОЛЬКО как fallback (A): уже на токенах,
  конверсия НЕ нужна. Рендер-цвета заданы токенами в `components/badge.css`.
- `checkbox.html`, `input.html` — конвертированы (много `var(--ds-)`, мало hex).

## Внутри-страничный шаблон проверки (как быстро определить A vs B)
1. Найди объект данных (у кого-то своё имя): grep `(var|let|const) X = {`.
   `button→BTN`, `badge→BADGE`, `checkbox→CB`, `radio→RD`, `input→INP`.
2. Найди, где вставляются цвета: `grep -n "colors\.\|\.bg\|\.icon\|\.text" file.html`.
3. Смотри, есть ли перед вставкой `var(` с токеном:
   - есть `var(токен, hex)` → A (fallback, не трогать)
   - чистый `'background: '+colors.bg` → B (конвертировать)

## Маппинг токенов (не переноси кнопочные имена на другие компоненты)
- Badge: `--ds-color-badge-{style}-background`, `--ds-color-badge-text-color`
- Radio: `--ds-color-radio-button-<variant>-<type>-<state>-{background|icon-color}` и пр.
- Проверяй имена в `tokens.css` (`grep -oE -- '--ds-color-[a-z-]+'` ) + `ds-full.json`
  (переменные `Badge/Accent/Background`, `Radio button/...`).

## ⚠️ После любой правки JS-объекта обязателен `node --check` инлайн-скрипта
Синтаксическая ошибка (напр. съеденная запятая ПОСЛЕ объекта перед следующим ключом) глушит весь
`<script>` → страница не инициализируется: интерактив/варианты/код пустые. Выглядит как «данные
пропали», хотя файл цел. Проверка:
```python
import re, subprocess, tempfile, os
for i,sc in enumerate(re.findall(r'<script(?![^>]*src)[^>]*>(.*?)</script>', open("file.html",encoding="utf-8").read(), re.S)):
    p=tempfile.NamedTemporaryFile(mode="w",suffix=".js",delete=False,encoding="utf-8"); p.write(sc); p.close()
    r=subprocess.run(["node","--check",p.name],capture_output=True,text=True); print(i, "OK" if r.returncode==0 else "SINTAX"); os.unlink(p.name)
```
Плюс сверка computed-цветов по ПОЛНОЙ палитре (неполный список даёт ложные расхождения —
включать `rgba(255,255,255,0)` transparent и lite-цвета hover/press). Публикация — `publish_ds_web.py`
(всегда автоматом, GH Pages кэш ~10-15 с, проверять sha/размер).
