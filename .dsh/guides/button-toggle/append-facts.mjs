import fs from "node:fs";
const j = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/probe.json","utf8")).metrics;
const p = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/probe-pseudo.json","utf8"));
const i = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/probe-interact.json","utf8"));
const rows = j.matrix.map(m => `| ${m.label} | ${m.root.w}×${m.root.h} | ${m.pad} | ${m.gap} | ${m.border} | ${m.segs.map(s=>s.w+"×"+s.h).join(" · ")} |`).join("\n");
const md = `
## 13. Замеры страницы (headless Chrome, 26.11.2026, \`probe.mjs\`)

Скриншоты зон — \`.dsh/guides/button-toggle/shots/\` (1440 и 375), полные — \`preview-1440.png\`, \`preview-375.png\`.

**Контейнеры матрицы** (подписи «Список / Сетка / Карта»; ширина HUG, поэтому Text-контейнеры 221,33 / 197,33 / 167,42
против 223 / 199 / 169 в макете с подписью «Button», а Icon-контейнеры совпадают с макетом: 124 / 100 / 88):

| Вариант | Габарит | Паддинг | Зазор | Рамка | Сегменты |
|---|---|---|---|---|---|
${rows}

**Сегменты** (\`.ds-btn\` / \`.ds-btn-icon\`): Text M 36, паддинг 8/12, кегль 14/20; S 28, 4/8, 14/20; XS 24, 4/6, 12/16;
Icon M/S/XS 36×36 / 28×28 / 24×24, паддинг 8 / 4 / 4, иконка 20 / 20 / 16, цвет иконки \`#616161\`.
Выбранный Accent Filled — фон \`#448AFF\`, подпись \`#FFFFFF\`, тень «01 dp Sl» (2 слоя); Accent Outlined — фон прозрачный,
подпись и рамка \`#448AFF\`, паддинг 7/11 (рамка 1 px внутри габарита).

**Состояния (настоящая мышь через CDP):** невыбранный сегмент: фон прозрачный → hover \`#FAFAFA\` → press \`#EBEBEB\`;
выбранный Accent Filled: \`#448AFF\` → hover \`#3969D5\`; disable: подпись \`#9E9E9E\`, фон прозрачный, \`pointer-events: none\`,
из табуляции выпадает. Фокус с клавиатуры у сегмента — \`2px solid #A8C9FF\`, offset 2.

**Клики:** single — выбор переезжает, повторный клик по выбранному ничего не меняет; multiple — ставится/снимается
независимо; \`data-allow-none\` — клик по выбранному снимает выбор (кадр «Не выбрано»); disable — клик игнорируется,
\`aria-pressed\` не появляется.

**Мобильный блок** (\`[data-mode="mobile"]\`, рамка 320 px): сегмент M Text 44, M Icon 40×40, тач-слой 48 px;
корень \`clientWidth 300\`, \`scrollWidth 486\` при шести сегментах — прокручивается внутри себя, \`overflow-x: auto\`.
Мобильный слой по размерам совпадает с дескрипшном §9: поднимается только M.

**Проверка \`check-preview.mjs --map button-toggle\`:** 0 ошибок и 0 предупреждений на 1440 (высота 12 483 px) и 375
(22 476 px), горизонтального переполнения нет; все 23 иконки — маски из \`icons/icons.css\`; шрифт Roboto загружен.
`;
fs.appendFileSync(".dsh/guides/button-toggle/facts.md", md, "utf8");
console.log("facts дополнены");
