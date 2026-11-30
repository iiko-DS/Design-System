---
name: ds-hardcode-to-tokens
description: "Use when swapping iiko DS hardcoded data for tokens."
---
> ⚠️ Прежняя раскладка: пути `C:\Users\asukharev\GitHub\DS`, `iiko-ds-web`, `iiko-ds-mobile`, `iiko-ds-prototypes` и `/opt/data/*` относятся к другой машине и другой структуре. Актуальные пути и git-политика — в скилле `iiko-local-environment`; перед использованием любого пути проверять, что он существует.


# Замена хардкода компонента на токены из файлов (iiko DS)

## Overview

Компонентные страницы `iiko-ds-web/*.html` (напр. `button.html`) хранят данные частей
(цвета/размеры/состояния) **жёстко** в JS-объектах (напр. `BTN`), а не в токенах. Задача —
заменить жёсткие значения на `var(--ds-*)` из уже вытащенных файлов, чтобы данные шли из файлов,
а не из Figma. Данные при этом НЕ придумываются — берутся из файлов.

Главный риск: **правка JS-объекта ломает синтаксис всего `<script>`** → страница перестаёт
инициализироваться целиком (интерактив/варианты/код пустые). Это выглядит как «пропали данные»,
но на деле — JS-ошибка. Этот скилл фиксирует безопасный порядок.

## When to Use

- Замена жёстких `#hex`/px в объекте данных компонентной страницы на `var(--ds-color-*)`.
- Юзер: «замени данные на значения из файлов» / «чтобы не лезть в Figma» / «ориентируемся по файлам».
- Не для сборки прототипа с нуля и не для ручного CSS (`components/*.css` — их не трогать автогеном).

## Файлы-источники (данные уже вытащены, НЕ идти в Figma)

- `figma_catalog.json` — каталог 106 компонентов (node_id, props, варианты).
- `/tmp/ds-kit/trees/<node_id>.json` — конкретный узел: точные значения + `boundVariables`.
- `ds-full.json` / `ds-variables.json` — переменные Figma (цепочки алиасов).
- `tokens.css` — готовые `--ds-*` токены (палитра + кнопочные `--ds-color-button-*`).
- `iiko-ds-spec.md` — собранная база.

## Порядок (безопасный)

### 1. Найди, чем питается цель
Прочитай страницу: какие объекты/функции строят нужные табы. Для Button это
`BTN.colors[style][type][state]` → `{bg, border, label}` (потребляют `renderStage`/`matrixBtn`/`buildMatrix`).
НЕ меняй функции и разметку — только данные.

### 2. Построй ТОЧНУЮ карту замены с контекстом
Каждую комбинацию `(style,type,state)` → токен. Правила (для Button):
- `bg` → `--ds-color-button-<style>-<type>-<state>-background`
- `border` → (только `<type>=outlined`) `--ds-color-button-<style>-<type>-<state>-border-color`; иначе `transparent`
- `label`(text) → `--ds-color-button-<style>-<type>-<state>-text-color`
- `state='disable'` **или** `style='disable'` → единые disable-токены (по `type` для bg):
  `--ds-color-button-disable-background-<type>`, `--ds-color-button-disable-border-color`, `--ds-color-button-disable-text-color`
- Истончение: у `outlined`/`text` в `default` токен bg резолвится в `rgba(255,255,255,0)` (=transparent),
  а старый хардкод был `#FFFFFF`. Это НОРМА ДС, не баг — на белом фоне неотличимо. Отметить юзеру.

Сначала сделай СВЕРКУ значений (не вслепую): резолвни каждый токен до hex по `tokens.css`
(цепочки `var()` + палитра) и убедись, что `resolved == старый hex`. Где не совпадает —
осознанное расхождение (напр. transparent), зафиксируй его.

### 3. Замени ТОЛЬКО блок данных, сохранив структуру JS
Сгенерируй новый блок и подставь его на место старого. **Критично:** сохрани **запятую** после
заменяемого объекта, если после него идёт следующий ключ/комментарий. Пример:
`  colors: { ... },\n  // CSS-переменные\n  vars: function(...)` — запятая обязательна.

**Перед заменой сделай бэкап:** `cp file.html file.html.bak-<что>`. Храни его.

### 4. ⚠️ ОБЯЗАТЕЛЬНО проверь JS-синтаксис СРАЗУ
Извлеки инлайн-`<script>` и прогони `node --check`:
```python
import re, subprocess, tempfile, os
t=open("button.html",encoding="utf-8").read()
for i,sc in enumerate(re.findall(r'<script(?![^>]*src)[^>]*>(.*?)</script>', t, re.S)):
    p=tempfile.NamedTemporaryFile(mode="w",suffix=".js",delete=False,encoding="utf-8"); p.write(sc); p.close()
    r=subprocess.run(["node","--check",p.name],capture_output=True,text=True)
    print(f"script {i}:", "OK" if r.returncode==0 else "SINTAX ERROR"); print(r.stderr[:600]); os.unlink(p.name)
```
Если ошибка — **чини до рендера**. Синтаксическая ошибка = вся страница мёртвая.

### 5. Проверь рендер + computed-цвета по ПОЛНОЙ палитре
Подними локальный сервер (`python3 -m http.server <port>`, background=true), открой страницу.
Проверь, что инициализировалось: интерактивный элемент, код-панель, матрица вариантов.
Сверь computed-цвета (`getComputedStyle`) кнопок с **ПОЛНЫМ** списком палитры.

**⚠️ Питфолл сверки:** включай в список `rgba(255,255,255,0)` (transparent) и ВСЕ lite-цвета
(hover/press: `#F5F9FF`,`#E8F0FF`,`#FFE5E5`,`#F3FCF7`,`#E0F8EA`,`#FFF8F8`,`#FFFCF8`,`#FFF4E5`...).
Неполный список даёт ЛОЖНЫЕ «96 расхождений», хотя вид цел. Это норма, не дефект.

### 6. Опубликуй (правило 4 — всегда автоматом)
`python3 scripts/publish_ds_web.py <file>` → GH Pages. Проверь HTTP 200 И новую версию
(sha256 совпадает с локальной; GH Pages кэш — подожди ~10-15 с, смотри размер).

## Common Pitfalls

1. **Съел запятую после объекта → весь `<script>` мёртв → «данные пропали».** Это была реальная
   поломка. Файл выглядит целым, но ни один таб не инициализируется. ВСЕГДА `node --check` после замены.
2. **Сверить токены вслепую без резолва** — нет: резолвни цепочку `var()` до hex, иначе не поймёшь
   эквивалентность (напр. `--ds-color-button-accent-filled-default-background` → алиас → `Accent/500`).
3. **Неполная палитра в проверке** — даёт ложные расхождения. Включай transparent + lite-цвета.
4. **Трогать функции/разметку** — нельзя. Только значения данных. `buildMatrix`/`renderStage`/`matrixBtn`
   остаются как были.
5. **Забыть бэкап** — всегда `cp` перед правкой.
6. **`outlined`/`text` `default` bg = transparent** — не воспринимать как потерю `#FFFFFF`.

## Verification Checklist

- [ ] Блок данных заменён, 0 жёстких hex в нём.
- [ ] `node --check` инлайн-скрипта: OK (без ошибок).
- [ ] Страница инициализируется: интерактив + код-панель + матрица видны.
- [ ] Computed-цвета всех кнопок в полной палитре: 0 расхождений.
- [ ] Всё, кроме блока данных, бит-в-бит как в бэкапе (диф по `strip` блока).
- [ ] Опубликовано на GH Pages, версия новая (sha256 совпадает).
- [ ] Бэкап `*.bak-<что>` лежит рядом.

## One-Shot Recipe

Замена `BTN.colors` в `button.html`: см. готовый генератор `scripts/apply_btn_colors_tokens.py`
(маппинг `(style,type,state)` → `--ds-color-button-*`, сохраняет transparent, валидирует JS).
Результат: 168 `var(--ds-*)`, 0 hex, 162 кнопки матрицы в полной палитре.

## То же самое в других компонентах

Для badge / checkbox / radio / input и т.д. — смотри `references/other-components-template.md`:
там пошагово, как найти СВОЙ объект данных (BADGE / CB / RD / INP, не BTN), снять факты о
жёстких hex, найти ТОЧНЫЙ токен (`--ds-color-badge-*`, `--ds-color-checkbox-*`, …) и тем же
порядком заменить + проверить. Плюс чек-лист.
