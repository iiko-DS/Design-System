# Пробы browser_console для выверки значений оригинала (Radix Select / shadcn Switch / чип)

Проверенные сниппеты для снятия ТОЧНЫХ значений с figma.site-оригинала (и любой shadcn/Radix страницы) через browser_console. Вставлять как `expression` в browser_console после browser_navigate на оригинал. JSON-результат возвращается в `result`.

## 1. Триггер селекта (Radix Select)

```js
(() => {
  const cb = document.querySelector('[role="combobox"]');
  if (!cb) return 'no combobox';
  const cs = getComputedStyle(cb);
  const out = { height: cs.height, fontSize: cs.fontSize, bg: cs.backgroundColor,
    border: cs.border, radius: cs.borderRadius, padding: cs.padding, color: cs.color, lineHeight: cs.lineHeight };
  const chev = cb.querySelector('svg');
  if (chev) { const r = chev.getBoundingClientRect(); const ccs = getComputedStyle(chev);
    out.chevron = { visualW: r.width, visualH: r.height, attrW: chev.getAttribute('width'),
      color: ccs.color, opacity: ccs.opacity }; }
  return JSON.stringify(out, null, 1);
})()
```

⚠️ **SVG: атрибуты `width="24"` ВРУТ — CSS форсит 16px.** Реальный размер — только `getBoundingClientRect()`.

## 2. Панель меню + опции (открыть селект browser_click по ref, потом):

```js
(() => {
  const items = [...document.querySelectorAll('[role="option"]')];
  if (!items.length) return 'no options';
  const panel = items[0].closest('[role="listbox"]');
  const ps = getComputedStyle(panel);
  const first = items[0], fcs = getComputedStyle(first);
  const sel = items.find(i => i.getAttribute('data-state') === 'checked');
  const scs = getComputedStyle(sel);
  return JSON.stringify({
    panel: { bg: ps.backgroundColor, shadow: ps.boxShadow, radius: ps.borderRadius, padding: ps.padding, border: ps.border },
    firstItem: { padding: fcs.padding, radius: fcs.borderRadius, fontSize: fcs.fontSize },
    selected: { bg: scs.backgroundColor, fontWeight: scs.fontWeight, color: scs.color },
    items: items.map(i => i.textContent.trim())
  }, null, 1);
})()
```

- **Выбранная опция** — по `data-state="checked"` (не по классу!). В shadcn она подсвечена ФОНОМ (#E9EBEF), вес 400 — не жирная.
- **Галочка** выбранной: цвет `getComputedStyle(sel.querySelector('svg')).color` (#71717A).
- Радикс-меню рендерится в конце `<body>` (портал), не внутри триггера — искать по `[role="option"]` глобально.

## 3. Hover опции (Radix вешает data-highlighted — снять и убрать):

```js
(() => {
  const item = [...document.querySelectorAll('[role="option"]')].find(i => i.getAttribute('data-state') !== 'checked');
  item.setAttribute('data-highlighted', '');
  const out = getComputedStyle(item).backgroundColor;
  item.removeAttribute('data-highlighted');
  return out;
})()
```

## 4. Свитч (shadcn Switch) — трек красится CSS-переменной:

```js
(() => {
  const sw = [...document.querySelectorAll('[role="switch"]')].find(s => s.getAttribute('aria-checked') === 'false');
  const out = {};
  if (sw) {
    const cs = getComputedStyle(sw);
    out.btn = { w: cs.width, h: cs.height, radius: cs.borderRadius, cls: sw.className.slice(0, 120) };
    const spans = [...sw.querySelectorAll('span')].filter(s => s.children.length === 0);
    out.spans = spans.map(s => { const r = s.getBoundingClientRect(); const c = getComputedStyle(s);
      return { w: r.width, h: r.height, bg: c.backgroundColor, radius: c.borderRadius }; });
  }
  const root = getComputedStyle(document.documentElement);
  out.switchBgVar = root.getPropertyValue('--switch-background').trim();  // ← ТОЧНЫЙ цвет трека
  return JSON.stringify(out, null, 1);
})()
```

Классы-подсказки оригинала: `w-8` = 32px, `h-[1.15rem]` = 18.4px, `data-[state=unchecked]:bg-switch-background`. Значение переменной — из `getComputedStyle(document.documentElement).getPropertyValue('--switch-background')` (реально: `#CBCED4`).

## 5. Чип-пилюля (высота зависит от line-height!):

```js
(() => {
  const span = [...document.querySelectorAll('span')].find(el => el.textContent.trim().startsWith('Свойства компонента'));
  const chain = [];
  for (let i = 0, p = span; i < 3 && p; i++, p = p.parentElement) {
    const cs = getComputedStyle(p);
    chain.push({ tag: p.tagName, cls: (p.className||'').toString().slice(0,60), w: cs.width, h: cs.height,
      bg: cs.backgroundColor, radius: cs.borderRadius, shadow: cs.boxShadow.slice(0,90), padding: cs.padding, lh: cs.lineHeight });
  }
  return JSON.stringify(chain, null, 1);
})()
```

`text-sm` оригинала = 14px/20px: без явного `line-height: 20px` своя копия даёт 36px вместо 40px.

## 6. Правило

Значения из браузера ВСЕГДА побеждают заметки плана/памяти. Пример: план этапа говорил `#CBCAD4` для трека свитча, браузер отдал `--switch-background: #CBCED4` — брать фактическое, план поправить.
