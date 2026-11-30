# Задел к компоненту Badge — собрано в общем чате

Чат компонента: «Badge — страница компонента». Здесь только материал, чтобы не собирать заново.
Работать по: `.ai/skills/01-collect-and-tz/SKILL.md` → `.ai/approved/badge-page.md` →
`.ai/skills/02-build-page/SKILL.md`.

## Компонент (из ДС, проверено по узлам)

Figma «Iiko Web DS (New)», канва `Badge_DS` `54474:1072`, набор `Badge` `54428:187` — **8 вариантов**:

```
Style = Accent / Positive / Warning / Negative
Type  = Counter (19 × 18) / Point (8 × 8)
```

CSS `Badge_DS/badge.css`:
```
.ds-badge--counter  height 18, min-width 19, padding 1 / 6, border-radius 9999, текст 12 / 16
.ds-badge--point    8 × 8, border-radius 9999
цвета: Accent #448AFF · Positive #14B456 · Warning #FFAB40 · Negative #FF5252
```

## Места, подтверждённые канвой «Badge examples» (`58335:20773`)

1. Пункт списка/текстовая строка со счётчиком — фрейм `Group 1` 81 × 29, значение «7».
2. Кнопка с бейджем — `Group 3` 107 × 46, значение «7».
3. Иконка-кнопка с бейджем в углу — `Group 4 / 8 / 9` 45 × 45, значение «7».
4. Маленькие иконки с point-бейджем — `Group 5` 40 × 40, `Group 6` 28 × 28.
5. Пункт бокового меню со счётчиком — `Sidenav item` 187 × 44, значение «17»; второй вариант `Sidenav item` 260 × 41.

## Что проверено в продуктовых макетах

Скан `.ai/scripts/figma_places_sweep.py badge` по 17 страницам реестра: находки есть в
«Web KDS Экраны» (PB-7765, PB-6653, PB-6201, DSGN-509), «Кассовые смены», «Расписание сотрудников».

⚠ Найденное на кухонных экранах — это бейдж, нарисованный **внутри иконок** (`Icons > KDS_access_time > Subtract`),
а не инстанс компонента `Badge`: 818 совпадений по имени слоя, текстов рядом нет. Прежде чем брать эти места
в примеры, открыть страницу и убедиться, что это действительно компонент, а не слой иконки. Если не компонент —
в примеры не брать, места добирать из канвы «Badge examples» и демостенда.

## Что осталось сделать в чате Badge

1. Проверить KDS-находки на принадлежность компоненту (см. выше) — 1 прогон по узлам.
2. Если мест меньше нужного — демостенд: `python .ai/scripts/demka.py steps.txt`, искать счётчики в пунктах меню и на иконках.
3. Собрать ТЗ по шаблону `.ai/templates/component-examples-tz.md` → `.ai/approved/badge-page.md`.
4. Затем сборка и приёмка: `python .ai/accept-page.py components-web/components/Badge_DS/preview.html --stem Бейдж`.
