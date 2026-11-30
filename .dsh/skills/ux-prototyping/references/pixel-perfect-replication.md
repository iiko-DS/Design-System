# Пиксель-точное повторение внешнего вида прототипа (design-spec extraction)

Когда пользователь говорит «превью / внешний вид повторить в точности как тут» — не перерисовывать по памяти, а **замерить оригинал** через browser_console. figma.site-прототипы — живые React-приложения, поэтому все токены доступны через computed styles.

## Техника замера (browser_console, JS-выражения)

1. Найти контейнер-карточку по тексту-якорю, подняться по родителям до нужной ширины:
```js
const cands = Array.from(document.querySelectorAll('div')).filter(el => /Состав заказа/.test(el.textContent||''));
cands.sort((a,b) => a.children.length - b.children.length);
let card = cands[0];
for (let i=0;i<8;i++){ const p = card.parentElement; if (!p) break;
  const r = p.getBoundingClientRect();
  if (r.width > 340 && r.width < 360){ card = p; break; } card = p; }
```
2. Обход поддерева с computed styles (листья — элементы без детей с тем же текстом):
```js
const walk = (el, depth) => {
  const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const txt = (el.textContent||'').trim().slice(0,40);
  if (el.children.length && Array.from(el.children).some(c => (c.textContent||'').trim() === txt)) return; // контейнер-эхо
  console.log(`${'  '.repeat(depth)}<${el.tagName}> "${txt}" fs=${cs.fontSize} wght=${cs.fontWeight} col=${cs.color} bg=${cs.backgroundColor} disp=${cs.display} pad=${cs.padding} mar=${cs.margin} rad=${cs.borderRadius} gap=${cs.gap} grid=${cs.gridTemplateColumns} bdTop=${cs.borderTopStyle}/${cs.borderTopColor} shadow=${cs.boxShadow}`);
  Array.from(el.children).forEach(k => walk(k, depth+1));
};
```
3. Зонный фильтр (например, правая панель x>900): отсечь чужие элементы по `getBoundingClientRect().x`.
4. **Тёмная тема**: цвета перечитывать ПОСЛЕ перехода — первый замер сразу после клика может поймать предпереходное состояние. Проверять, что именно переключается (в KDS-оригинале — только карточка, панель остаётся светлой).
5. **Пустые состояния**: перезагрузить страницу (чистый стейт) и замерить отдельно — в KDS-оригинале при пустой шапке карточка не рисуется вовсе, только текст-подсказка.
6. **Производные правила** проверять экспериментом на оригинале: изменить шрифт строки в конструкторе → замерить, как меняется значение в превью (KDS: номер заказа = fs строки ×1.1, bold 700; 16→17.6, 20→22).

## Рабочий пример: карточка заказа KDS (lab-define-55285843.figma.site)

Замеренные токены (light):
- **Панель превью**: 380px; header pad `10px 16px`, border-bottom #E0E0E0; «ПРЕВЬЮ» 13px/500 uppercase, ls .5px, #333; под ним тип заказа 11px #616161; кнопка темы 12px #616161, border 1px #E0E0E0, radius 4px, pad `4px 10px`, h 30.
- **Карточка**: radius 12px, pad 12px, shadow `0 2px 8px rgba(0,0,0,.08), 0 1px 2px rgba(0,0,0,.04)`, текст #333; без border.
- **Строки**: flex, gap 6px, align-items center, margin-bottom 6px.
- **Значения**: номер заказа fs×1.1, 700, #333; остальные поля — fs строки, 400, #333.
- **Кнопка статуса**: width 100%, h 48, bg #448AFF, белый 16px/600, uppercase, ls .5px, radius 12, pad `12px 16px`, текст «ОЖИДАЕТ →».
- **Состав заказа**: border-top 1px dashed #E0E0E0, margin-top 12, padding-top 12, flex column gap 4; заголовок 11px #616161 uppercase ls .5px по центру, mb 4; позиция = grid `1fr auto`, gap 8, align center, pad `8px 14px`, bg #F5F5F5, radius 12; гость 11px #616161 (mb 2) + блюдо 15px #333 слева; количество 16px/600 #616161 справа (без «×»).
- **Пустое состояние**: карточка не рисуется; текст «Добавьте элементы в строки конструктора» 13px #616161 по центру, pad `24px 0`.
- **Тёмная тема** (переключается ТОЛЬКО карточка): карточка #121212, плитки позиций #212121, основной текст #FFFFFF, второстепенный #9E9E9E, разделитель #444; кнопка статуса не меняется.

## Важно
- Токены превью оригинала (#448AFF, #333, #616161) могут конфликтовать с токенами собственного приложения (#1A73E8, #202124, #5F6368). Карточка превью реплицируется токенами оригинала; остальной интерфейс живёт на своих токенах. Это осознанный компромисс «в точности как тут» vs доступность приложения.
- Дополнительные фичи (валидация, переключатели) размещать ВОКРУГ карточки, не внутри неё — иначе нарушается пиксельная точность.
