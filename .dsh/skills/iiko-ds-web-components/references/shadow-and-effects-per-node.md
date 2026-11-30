# Тень/эффект — свойство УЗЛА компонента, НЕ общий список эффектов

Повторённое нарушение (кейс Chips, 2026-09-03): при сборке `chips.html` я взял тень из
`/opt/data/ds-full.json` → секция `effectStyles` → `Shadows/01 dp Sl` и наложил её на чип.
**НЕВЕРНО.** Это тень узлов dialog/menu/snackbar из общего списка эффектов, у чипа её нет.
Юзер: «Откуда тень у чипса? Где она в оригинале?» — возврат.

## Правило
- **Тень/эффект — свойство КОНКРЕТНОГО узла-компонента** (в Figma-рендере у самого чипа/кнопки/карточки),
  а не глобального списка стилей `effectStyles`.
- `effectStyles` в `ds-full.json` — общий реестр стилей (dialog, menu, snackbar, hint, select…). Никакой из них
  по умолчанию не принадлежит твоему компоненту. Приписывать какой-то из них своему узлу = гадание (запрещено §8).
- **Как проверить до правки:** открыть карточку компонента в `iiko-ds-spec.md` (или полный блок класса в
  `components/components.css` — `.ds-..., { }`). Если в блоке класса НЕТ `box-shadow` → у компонента тени НЕТ.
  Не добавлять её, даже если «в Figma вроде была» — только из блока класса/карточки.

## Факт по чипам (сверено, источники ниже)
- В `.ds-chips { ... }` из карточки «Chips» в `iiko-ds-spec.md` и в `components.css` **box-shadow отсутствует**.
  Тени у чипа нет. (У кнопки тень есть — `0 0 4px rgba(33,33,33,.12) + 0 2px 2px rgba(33,33,33,.04)`,
  и это тоже свойство узла кнопки, не эффект dialog.)
- Иконка чипа — **SVG-вектор из Figma/спеки** (`.ds-chips__icon` содержит `<!-- SVG-иконка ДС -->`),
  НЕ символ и НЕ шрифт material-icons. Размер: M=`--ds-size-5x` (20px), S=`--ds-size-4x` (16px).
  Цвет `--ds-color-chips-icon-color` (#616161).
- Разметка чипа из карточки спеки:
  ```
  <div class="ds-chips ...">
    <div class="ds-chips__add"></div>          <!-- элемент слева, фон #ffffff -->
    <div class="ds-chips__chip-container"></div>
    <div class="ds-chips__chip-text"></div>
    <div class="ds-chips__close"></div>         <!-- элемент справа = крестик, фон #ffffff -->
    <span class="ds-chips__icon"><!-- SVG-иконка ДС --></span>
    <div class="ds-chips__icon-size"></div>
    <span class="ds-chips__label">Текст</span>
  </div>
  ```

## Проверка типа «а есть ли тень» (детерминированная)
Python-ом найти блок класса в `components/components.css` и протестить наличие `box-shadow`:
```python
import re
css=open('/opt/data/iiko-ds-web/components/components.css',encoding='utf-8').read()
i=css.find('.ds-chips {'); e=css.find('}',i)
print('box-shadow' in css[i:e])   # False для чипа
```
Не добавлять тень, пока этот тест не станет True в источнике.
