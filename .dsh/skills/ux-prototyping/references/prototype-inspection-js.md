# Инвентаризация интерактивного прототипа через browser_console

Проверено на figma.site (Figma «Make») — это живые React-приложения, DOM-инспекция работает полностью. Выражения ниже — готовые сниппеты, копировать в `browser_console(expression=...)`.

## 1. Контролы: tag + текст + aria/title/placeholder + class

```js
(() => {
  const out = [];
  document.querySelectorAll('input, button, [role="slider"], [role="button"], select, [aria-label]').forEach(el => {
    const tag = el.tagName.toLowerCase();
    const txt = (el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('placeholder') || el.textContent || '').trim().slice(0, 60);
    const cls = (el.className || '').toString().slice(0, 80);
    out.push(`${tag} | txt="${txt}" | class=${cls}`);
  });
  return out.join('\n');
})()
```

Этот дамп часто раскрывает СМЫСЛ иконок-кнопок (aria-label/title), которые в snapshot не видны.

## 2. Визуальный дизайн-токен: шрифты/цвета всех текстов

```js
(() => {
  const out = [], seen = new Set();
  document.querySelectorAll('body *').forEach(el => {
    const txt = (el.textContent || '').trim();
    if (txt.length < 2) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const kids = Array.from(el.children).filter(c => (c.textContent||'').trim() === txt);
    if (kids.length) return; // только «листовые» узлы
    const key = txt + '|' + cs.fontSize + '|' + cs.color;
    if (seen.has(key)) return;
    seen.add(key);
    const bg = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? ' bg:' + cs.backgroundColor : '';
    out.push(`[${cs.fontSize} ${cs.fontWeight} ${cs.color}${bg}] "${txt.slice(0,50)}"`);
  });
  return out.join('\n');
})()
```

Даёт полную палитру и типографику без скриншотов (удобно для аудита контраста: hex → контраст на белом).

## 3. Геометрия панелей (x/y/w/h)

```js
(() => {
  const out = [], seen = new Set();
  document.querySelectorAll('body *').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width < 50 || r.height < 30) return;
    const txt = (el.childElementCount === 0 ? (el.textContent || '') : '').trim().slice(0, 40);
    if (txt.length < 2) return;
    const key = txt + '|' + (el.className||'').toString().slice(0,50);
    if (seen.has(key)) return;
    seen.add(key);
    out.push(`x=${Math.round(r.x)} y=${Math.round(r.y)} w=${Math.round(r.width)} h=${Math.round(r.height)} | "${txt}"`);
  });
  return out.slice(0, 60).join('\n');
})()
```

## 4. Смена значения React-управляемого `<select>` (иначе React откатит)

```js
(() => {
  const select = document.querySelector('select');
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  setter.call(select, 'DELIVERY'); // внутреннее value опции, не текст!
  select.dispatchEvent(new Event('change', { bubbles: true }));
  return select.value;
})()
```

Сначала выведи `Array.from(select.options).map(o => ({text: o.text, value: o.value}))` — value часто внутренний enum (REGULAR/DELIVERY/PICKUP), а не русский текст.

## 5. Поиск элементов по точному тексту + геометрия (для проверки превью)

```js
(() => {
  const els = Array.from(document.querySelectorAll('div')).filter(n => (n.textContent||'').trim() === '1028');
  return els.map(n => { const r = n.getBoundingClientRect(); return `x=${Math.round(r.x)} w=${Math.round(r.width)} font=${getComputedStyle(n).fontSize}`; }).join('\n');
})()
```

## 6. Тест drag&drop-хендлеров синтетическим событием

```js
const zone = document.querySelector('[data-rowdrop="2"]');
const dt = new DataTransfer();
dt.setData('text/field', 'guests');
zone.dispatchEvent(new DragEvent('dragover', { bubbles:true, cancelable:true, dataTransfer:dt }));
zone.dispatchEvent(new DragEvent('drop', { bubbles:true, cancelable:true, dataTransfer:dt }));
```

## Советы

- После каждой навигации и значимого клика проверяй `browser_console` (js_errors).
- `browser_console(clear=true)` очищает буфер; если ошибки остаются «навсегда» с пустым message — это исторический шум сессии CDP, а не баг приложения. Проверка: поставить `window.addEventListener('error', ...)` коллектор и прогнать реальные клики — если коллектор пуст, приложение чистое.
- Для пересборки прототипа: JS-функции приложения (state, render) остаются глобальными — можно вызывать их напрямую из console для быстрых проверок сценариев (requestTypeChange('DELIVERY'), undo(), save()).
