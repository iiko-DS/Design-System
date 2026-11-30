# Паттерны реализации интерактивного HTML-прототипа (проверено, работает)

Все паттерны проверены вживую в браузере. Архитектура: однофайловый HTML, состояние в глобальном объекте `state`, полный ре-рендер через innerHTML, восстановление фокуса после ре-рендера.

## Undo/redo на JSON-снапшотах

```js
let history = [], future = [];
function pushHistory(){ history.push(JSON.stringify(state)); if (history.length > 60) history.shift(); future = []; }
function mutate(fn){           // ВСЕ изменения состояния идут через mutate
  pushHistory(); fn(); dirty = true; renderAll(); scheduleAutosave();
}
function undo(){ if (!history.length) return; future.push(JSON.stringify(state)); state = JSON.parse(history.pop()); dirty = true; renderAll(); }
function redo(){ if (!future.length) return; history.push(JSON.stringify(state)); state = JSON.parse(future.pop()); renderAll(); }
```

Перед первым рендером: `history.push(JSON.stringify(state))` — чтобы undo возвращал к исходнику. Кап ~60 снапшотов.

## Восстановление фокуса после innerHTML-ре-рендера (критично для полей ввода)

```js
let focusInfo = null;
document.addEventListener('focusin', e => {
  const ed = e.target.closest?.('.el-editor');
  if (!ed) return;
  focusInfo = { ri: +ed.dataset.row, ei: +ed.dataset.idx, caret: e.target.selectionStart ?? null };
});
// в конце renderRows (после innerHTML):
requestAnimationFrame(() => {
  if (!focusInfo) return;
  const ed = document.querySelector(`.el-editor[data-row="${focusInfo.ri}"][data-idx="${focusInfo.ei}"]`);
  const t = ed?.querySelector('input[type=range]'); // или нужный инпут по kind
  if (t){ t.focus(); }
});
```

Без этого каждое нажатие клавиши в label-инпуте теряет фокус (ре-рендер пересоздаёт DOM).

## Автобалансировка ширины элементов (сумма = 100%)

```js
function setElWidth(row, idx, w){
  const els = row.elements, n = els.length;
  w = clamp(Math.round(w), 5, 100);
  if (n === 1){ els[0].width = 100; return; }
  const ww = Math.min(w, 100 - 5*(n-1));      // соседям минимум 5%
  els[idx].width = ww;
  const rem = 100 - ww, share = Math.floor(rem/(n-1));
  let used = 0;
  els.forEach((e,i) => { if (i!==idx){ e.width = share; used += share; } });
  for (let i=0;i<n;i++){ if (i!==idx){ els[i].width += rem - used; break; } } // остаток первому соседу
}
```

При добавлении элемента: `push({width:0})` затем распределить поровну (share = floor(100/n), остаток первому).

## Автосохранение черновика + dirty-state + beforeunload

```js
let autosaveTimer = null;
function scheduleAutosave(){
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => localStorage.setItem(KEY, JSON.stringify({state, ts: Date.now()})), 700);
}
// при init:
const raw = localStorage.getItem(KEY);
if (raw){ const d = JSON.parse(raw); if (d?.state?.rows) { state = d.state; toast('Восстановлен черновик'); } }
window.addEventListener('beforeunload', e => { if (dirty){ e.preventDefault(); e.returnValue = ''; } });
```

## Модалка-подтверждение и тосты

Модалка: overlay div + `.modal`, кнопки `[data-m="cancel"]`/`[data-m="ok"]`, закрытие по Esc и клику на overlay, автофокус на OK. Использовать для: сброс всего, смена типа с перечнем пострадавших полей, сохранение с нарушениями валидации (danger-стиль).

Тост: фиксированный контейнер `#toast-root` (bottom center), авто-удаление через 2.5с с fade-out классом.

## CSS-тултипы без JS (data-tip)

```css
[data-tip]{position:relative}
[data-tip]::after{content:attr(data-tip); position:absolute; bottom:calc(100% + 8px); left:50%; transform:translateX(-50%);
  background:#202124; color:#fff; padding:6px 10px; border-radius:6px; font-size:12px; white-space:nowrap;
  z-index:80; opacity:0; pointer-events:none; transition:opacity .12s;}
[data-tip]:hover::after,[data-tip]:focus-visible::after{opacity:1}
```

Для многострочных подсказок (info-иконки): `content:attr(data-desc)`, `white-space:normal; width:240px`.

## DnD: палитра → строка, реордер внутри строки

- Элементы палитры: `draggable="true"`, `dragstart` → `e.dataTransfer.setData('text/field', fid)`.
- Drop-зоны строк: `dragover` (preventDefault + подсветка класса), `drop` → addElement.
- Реордер: элемент-редактор тоже draggable, `setData('text/move', JSON.stringify({ri, ei}))`; при drop на другой редактор — splice/insert.
- Тест синтетикой: см. `prototype-inspection-js.md` п.6.

## Доступность (закладывать сразу)

- Тач-цели: `.btn-icon{width:36px;height:36px;min-width:36px}`.
- Контраст: основной текст `#202124`, вторичный `#5F6368`, подсказки `#757575` (все ≥4.5:1 на белом); акцент `#1A73E8` (не `#448AFF` — он слабее).
- `:focus-visible{outline:2px solid var(--focus); outline-offset:2px}`.
- aria-label на каждой иконке-кнопке, role/aria на сегмент-контролах.
- Клавиатура: Ctrl+Z / Ctrl+Shift+Z (undo/redo), Esc (модалки), Enter/Space (элементы меню).

## Проверка перед сдачей

```bash
# 1. синтаксис JS (извлечь <script> из HTML)
python3 - <<'PY'
import re
html = open('proto.html', encoding='utf-8').read()
js = re.search(r'<script>\n(.*?)</script>', html, re.S).group(1)
open('/tmp/check.js','w',encoding='utf-8').write(js)
PY
node --check /tmp/check.js

# 2. локальный сервер + браузер (браузер локальный, localhost доступен)
python3 -m http.server 8899   # background=true
# browser_navigate -> http://localhost:8899/proto.html
# browser_console: прогнать сценарии (add/remove, width, undo, save-warning, template, DnD), проверить js_errors
```

Хитрость: JS-функции состояния остаются глобальными — сценарии можно гонять напрямую (`setElWidth(0,0,80); undo(); save()`) и проверять `state` + DOM.

## Типовые баги, которые ловятся именно так

- `ReferenceError: X is not defined` в render — переменная используется в template-literal вне scope (определена во внутреннем цикле, а интерполируется в строке внешнего). Переменные строки определять на уровне цикла строк.
- «Старые» ошибки в js_errors после clear — исторический шум CDP; проверять window 'error' коллектором.
