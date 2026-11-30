# Вкладка «Токены» → «Figma»: иерархическая таблица переменных Button

Подвкладка «Figma» (рядом с «Варианты» и «Размеры» внутри «Токены») рендерит ВСЕ переменные
`Button/…` из DS.json как дерево `Button → Style → Type → State → Property`.
Колонки: **Переменная | Алиас | Значение | Пример** (**Алиас ДО Значения** — поправка юзера
«Колонка значение идёт после колонки алиасы»; тот же порядок, что в «Вариантах»). Строки-группы
(folder) — `tr.figma-group` (bold, colspan=3 + `<td class="tok-example">`), переменные —
`tr.figma-var` с отступом по глубине (`.figma-path` padding-left `depth*14 + 24`).

## Пример-кнопка: ОДНА на группу состояния, НЕ на каждую строку-свойство

Кнопка определяется `(Style, Type, State)`, а не свойством → дублировать её в Background/Text color/Icon color
одного состояния бессмысленно (юзер: «Зачем во все строчки вставлять одни и те же примеры. Подумай куда их вставить кнопки??»).
**Логика**: папка = «кнопочная», если ВСЕ её дети — листовые переменные (свойства) И `parseVar` даёт валидную группу.
Тогда одна кнопка кладётся на строку папки (`folder.btn`), строки свойств — пустой «Пример».
У размеров/радиуса/веса (`M size/Gap`, `Border radius`…) `parseVar` → null → кнопки нет.
`stateButton(style,type,state,group)` рендерит ПОЛНЫЙ реальный вид состояния (без изоляции, правило 7).
`parseVar`:
- len 5 = `Button/Style/Type/State/Property` → `{style, type, state, group: propGroup(prop)}` (`Background`→bg, `Border color`→border, `Text color`→label, `Icon color`→icon).
- len>=3 и parts[1]==='disable' → `{style:'disable', type:'filled', state:'disable', group: propGroup(parts[2])}`.
- иначе null.

## Сворачивание/разворачивание групп

Юзер: «должна быть возможность сворачивания и разворачивания строчек». У каждой строки-папки —
треугольник `.fold-tri` (вниз когда развёрнута, `.collapsed .fold-tri { transform: rotate(-90deg) }`),
папка несёт `data-count` = число строк её поддерева. Клик скрывает/показывает следующие `data-count` строк;
вложенные коллапсы учитываются (при сворачивании папки её потомки тоже сворачиваются). `data-count` известно
только после прохода дерева → сначала собрать флэт-массив строк (каждая с `index` и `count`), потом рендерить.

**ПО УМОЛЧАНИЮ ВСЁ РАЗВЁРНУТО** — значения свойств видны сразу, сворачивание только по клику.
Был вариант «свернуть кнопочные папки по умолчанию (`is-folded`)», но юзер его отклонил
(«Места полно в таблице, что у тебя не умещается???», «строчки разъезжаются»): при сжатых состояниях
кнопка оказывается на строке без значения и строки визуально разъезжаются. Логику `is-folded`
(скрытие потомков + `tri.classList.add('collapsed')`) НЕ добавлять.


## JS: buildFigmaTable() (аккуратная версия)

```js
function buildFigmaTable() {
  var host = document.getElementById('figma-table');
  if (!host) return;
  var keys = Object.keys(FIGMA).filter(function (k) { return k.indexOf('Button/') === 0; });
  // порядок НЕ алфавитный — по иерархии Figma
  var SO = { Accent:0, Negative:1, Neutral:2, Positive:3, Warning:4, Disable:5,
             'M size':6, 'S size':7, 'XS size':8, 'Border radius':9, 'Border size':10 };
  var TO = { Filled:0, Outlined:1, Text:2 };
  var STO = { Default:0, Hover:1, Press:2 };
  var PO = { 'Background':0, 'Border color':1, 'Text color':2, 'Icon color':3 };
  function segOrder(seg, idx) {
    if (idx === 0) return 0;
    if (idx === 1) return SO[seg] !== undefined ? SO[seg] : 99;
    if (idx === 2) return TO[seg] !== undefined ? TO[seg] : 99;
    if (idx === 3) return STO[seg] !== undefined ? STO[seg] : 99;
    if (idx === 4) return PO[seg] !== undefined ? PO[seg] : 99;
    return 99;
  }
  keys.sort(function (a, b) {
    var pa = a.split('/'), pb = b.split('/'); var n = Math.max(pa.length, pb.length);
    for (var i = 0; i < n; i++) { var oa = segOrder(pa[i], i), ob = segOrder(pb[i], i); if (oa !== ob) return oa - ob; }
    return 0;
  });
  function propGroup(p) {
    if (/^Background/.test(p)) return 'bg';
    if (/^Border/.test(p)) return 'border';
    if (/^Text color/.test(p)) return 'label';
    if (/^Icon color/.test(p)) return 'icon';
    return null;
  }
  function parseVar(parts) {
    if (parts.length === 5) return { style: parts[1].toLowerCase(), type: parts[2].toLowerCase(), state: parts[3].toLowerCase(), group: propGroup(parts[4]) };
    if (parts.length >= 3 && parts[1].toLowerCase() === 'disable') return { style: 'disable', type: 'filled', state: 'disable', group: propGroup(parts[2]) };
    return null;
  }
  var tree = {};
  keys.forEach(function (k) {
    var parts = k.split('/'), node = tree;
    for (var i = 0; i < parts.length; i++) { var seg = parts[i]; if (i === parts.length - 1) { node[seg] = { __v: FIGMA[k], __a: (FIGMA_ALIAS[k] || ''), __parts: parts }; } else { node[seg] = node[seg] || {}; node = node[seg]; } }
  });
  // флэт-массив строк в порядке дерева (папка → её потомки); известен data-count после прохода
  var flat = [];
  (function render(node, depth, prefix) {
    Object.keys(node).forEach(function (seg) {
      var path = prefix ? prefix + '/' + seg : seg; var child = node[seg];
      if (child.__v !== undefined) {
        flat.push({ type:'var', seg:seg, depth:depth, path:path, val:child.__v, alias:child.__a, ex:'' });
      } else {
        var folder = { type:'folder', seg:seg, depth:depth, path:path, index:flat.length, count:0, btn:'', val:'', alias:'' };
        var cseg = Object.keys(child);
        var leafSms = cseg.filter(function (k) { return child[k].__v !== undefined; });
        if (leafSms.length && leafSms.length === cseg.length) {
          var rr = parseVar(child[leafSms[0]].__parts);
          if (rr && rr.group) { try { folder.btn = stateButton(rr.style, rr.type, rr.state, rr.group); } catch (e) { folder.btn = ''; } }
          // ВАЖНО: кнопочная строка-состояние несёт своё значение (фон) и алиас, иначе она «пустая» и строки разъезжаются
          folder.val = child[leafSms[0]].__v; folder.alias = child[leafSms[0]].__a;
        }
        flat.push(folder); render(child, depth + 1, path);
        folder.count = flat.length - folder.index - 1;
      }
    });
  })(tree, 0, '');
  var html = '<table class="token-table figma-table"><thead><tr><th>Переменная</th><th>Алиас</th><th>Значение</th><th>Пример</th></tr></thead><tbody>';
  flat.forEach(function (r) {
    if (r.type === 'folder') {
      if (r.btn) {
        // кнопочная строка-состояние: 4 отдельные ячейки (имя/алиас/значение/кнопка) — НЕ colspan, чтобы значение было видно
        html += '<tr class="group-row figma-group" data-count="' + r.count + '"><td style="padding-left:' + (r.depth * 14 + 8) + 'px"><span class="fold-tri"></span>' + r.seg + '</td><td class="tok-alias">' + r.alias + '</td><td class="tok-val">' + r.val + '</td><td class="tok-example">' + r.btn + '</td></tr>';
      } else {
        html += '<tr class="group-row figma-group" data-count="' + r.count + '"><td style="padding-left:' + (r.depth * 14 + 8) + 'px" colspan="3"><span class="fold-tri"></span>' + r.seg + '</td><td class="tok-example"></td></tr>';
      }
    } else {
      html += '<tr class="figma-var"><td class="figma-path" style="padding-left:' + (r.depth * 14 + 24) + 'px">' + r.seg + '</td><td class="tok-alias">' + r.alias + '</td><td class="tok-val">' + r.val + '</td><td class="tok-example">' + r.ex + '</td></tr>';
    }
  });
  html += '</tbody></table>';
  host.innerHTML = html;
  // сворачивание/разворачивание (по умолчанию ВСЁ РАЗВЁРНУТО — default-collapse `is-folded` юзер отверг «строчки разъезжаются»)
  host.querySelectorAll('.figma-group .fold-tri').forEach(function (tri) {
    tri.addEventListener('click', function (e) {
      e.stopPropagation();
      var tr = tri.closest('tr'); var tbody = tr.parentElement;
      var rows = Array.prototype.slice.call(tbody.querySelectorAll('tr'));
      var idx = rows.indexOf(tr); var count = +tr.getAttribute('data-count');
      var collapse = !tr.classList.contains('collapsed');
      for (var j = idx + 1; j <= idx + count; j++) { if (!rows[j]) break; rows[j].style.display = collapse ? 'none' : ''; if (collapse) rows[j].classList.add('collapsed'); }
      tr.classList.toggle('collapsed', collapse);
    });
  });
}
buildFigmaTable();
```

## Ключевые моменты

- **Источник только `FIGMA` + `FIGMA_ALIAS`** (реальные значения/алиасы из DS.json). Ничего не подставлять/не изобретать — правило юзера (закон). Кнопки-примеры — через `stateButton` (полный вид состояния), алиас — из `var`, значение — из `FIGMA`.
- **Disable — отдельная форма**: `Button/Disable/Background filled|outlined|text`, `Border color`, `Icon color`, `Text color` (без уровня Type). В дереве сегмент `Disable` идёт последним среди стилей (SO=5). Кнопка на папке `Disable` = disabled-кнопка (тип filled).
- **Размеры в конце**: `Button/M size`, `Button/S size`, `Button/XS size` (Gap/Pad bottom/Pad top/Pad left/Pad right/Text size/Icon size/Text weight) + `Button/Border radius`, `Button/Border size`. У них кнопки нет (`parseVar`→null).
- **Не путать с «Варианты»**: «Варианты» ~ таблица групп (Background/Border/Label/Icon/Shadow), пример-кнопка в КАЖДОЙ строке значения; «Figma» ~ дерево всех переменных Button, кнопка одна на группу состояния, группы сворачиваются.
- **CSS (`showcase.css`)**: `.figma-table { table-layout: fixed; width: 100% }` — **ПОЛНАЯ ширина карточки, НЕ content-fit**. Ширины **26/30/18/26%** (Переменная/Алиас/Значение/Пример). Паддинги `6px 10px`. `th` 13px. `.fold-tri` (down/solid, collapsed rotate(-90deg)); `.figma-path`/`.tok-val` `white-space: nowrap` (+`.figma-path` ellipsis), `.tok-alias` `white-space: normal; overflow-wrap: break-word`. **Питфолл: `width: auto` (content-fit) сжимает таблицу до ~596px — НЕВЕРНО**, юзер требует полную ширину карточки («Места полно в таблице» = заполнять ширину, а не «сожми», «Какого хера ты полез сжимать кто просил?»). **Правило «всё помещается на экран» (без гор. скролла)**: пример-кнопка (~120px) обязана влезать в «Пример»; проверка `document.body.scrollWidth < window.innerWidth` + `кнопка.width ≤ колонка.Пример.width`.
- Вызов `buildFigmaTable()` — в конце основного скрипта; панель `<div class="comp-panel" id="tokens-figma">` внутри `#tab-tokens`, кнопка-подвкладка `data-panel="tokens-figma"` (рядом с `tokens-variants`/`tokens-sizes`).

## Методика подтверждения порядка «как в Figma»

Порядок по иерархии (Style→Type→State→Property) — это осмысленная группировка, но «точь в точь» как в панели переменных Figma означает именно её (не алфавит). Если юзер требует конкретный порядок — сверить с `/v1/files/{key}/variables/local` (порядок в списке) или с группой folders в DS.json.

## Правило «сначала предложи, потом делай»

Юзер жёстко подтвердил в конце: «сначала предлагай и потом делай. Вроде тоже было правило». Любую правку наполнения/структуры вкладки (добавить кнопки/колонку/группу, поменять порядок) — СНАЧАЛА кратко описать в чат и ждать «ок», потом править. Где и как показывать кнопки-примеры — предлагать/уточнять, а не ставить наугад.
