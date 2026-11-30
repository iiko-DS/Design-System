// Плагин выгрузки ДС v2: Variables + СТИЛИ (text / effect / paint / grid).
// Ставится рядом с templates/figma-plugin-manifest.json (main: "code.js", ui: "ui.html").
// v1 (только переменные) — templates/figma-variables-export-plugin.js.
// Отдаёт JSON, где у КАЖДОГО стиля есть `key`, совпадающий со ссылками узлов
// (nodes API: tree.styles[styleId].key) — см. references/styles-export-plugin.md.

function rgba(c) {
  if (!c) return null;
  const to = (v) => Math.round(v * 255);
  const a = c.a === undefined ? 1 : c.a;
  return a >= 1
    ? '#' + [c.r, c.g, c.b].map((v) => to(v).toString(16).padStart(2, '0')).join('')
    : `rgba(${to(c.r)}, ${to(c.g)}, ${to(c.b)}, ${Math.round(a * 100) / 100})`;
}

function num(v) {                        // lineHeight/letterSpacing приходят объектом
  if (v === undefined || v === null) return null;
  if (typeof v === 'number') return v;
  if (v.unit === 'AUTO') return 'normal';
  if (v.unit === 'PERCENT') return v.value + '%';
  return v.value;                        // PIXELS
}

async function collectStyles() {
  const [texts, effects, paints, grids] = await Promise.all([
    figma.getLocalTextStylesAsync(),
    figma.getLocalEffectStylesAsync(),
    figma.getLocalPaintStylesAsync(),
    figma.getLocalGridStylesAsync(),
  ]);

  const textStyles = texts.map((s) => ({
    id: s.id, key: s.key, name: s.name, description: s.description,
    fontFamily: s.fontName.family, fontStyle: s.fontName.style,
    fontSize: s.fontSize, lineHeight: num(s.lineHeight),
    letterSpacing: num(s.letterSpacing),
    paragraphSpacing: s.paragraphSpacing, paragraphIndent: s.paragraphIndent,
    textCase: s.textCase, textDecoration: s.textDecoration,
    boundVariables: s.boundVariables || {},   // связь стиля с переменными
  }));

  const effectStyles = effects.map((s) => ({
    id: s.id, key: s.key, name: s.name, description: s.description,
    effects: s.effects.map((e) => ({
      type: e.type, color: rgba(e.color), offset: e.offset,
      radius: e.radius, spread: e.spread, visible: e.visible, blendMode: e.blendMode,
    })),
    boundVariables: s.boundVariables || {},
  }));

  const paintStyles = paints.map((s) => ({
    id: s.id, key: s.key, name: s.name, description: s.description,
    paints: s.paints.map((p) => ({
      type: p.type, opacity: p.opacity, visible: p.visible,
      color: p.color ? rgba(Object.assign({}, p.color, { a: p.opacity })) : undefined,
      gradientStops: p.gradientStops
        ? p.gradientStops.map((g) => ({ position: g.position, color: rgba(g.color) }))
        : undefined,
    })),
    boundVariables: s.boundVariables || {},
  }));

  const gridStyles = grids.map((s) => ({
    id: s.id, key: s.key, name: s.name,
    layoutGrids: s.layoutGrids,
  }));

  return { textStyles, effectStyles, paintStyles, gridStyles };
}

// ⚠️ ЛОВУШКА: getLocal*StylesAsync отдаёт ТОЛЬКО стили текущего файла.
// Ссылки на подключённые библиотеки (в nodes API: styles[id].remote === true) сюда не попадут —
// для них нужен figma.importStyleByKeyAsync(key), иначе останется фолбэк на значения узла.
