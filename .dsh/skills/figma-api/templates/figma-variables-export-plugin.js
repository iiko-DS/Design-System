// Figma plugin: export ALL local Variables WITH their ids.
// Зачем: REST не отдаёт id→имя переменной (/variables/local = 403 без Enterprise),
// а узлы ссылаются на переменные ТОЛЬКО идентификатором (boundVariables → VariableID:...).
// Этот плагин закрывает разрыв: даёт id + name + values + aliasName + scopes + codeSyntax.
// Проверено на ДС iiko 2026-09-01: 1743 переменные, 10 коллекций, сопоставление 1743/1743.
//
// Использование: manifest.json (см. templates/figma-plugin-manifest.json, main: code.js, ui: ui.html)
// → Figma → Plugins → Development → Import plugin from manifest… → кнопка «Выгрузить» → «Скачать JSON».

figma.showUI(__html__, { width: 460, height: 460 });

function rgbaToHex(c) {
  const to = (v) => Math.round(v * 255).toString(16).padStart(2, "0");
  const a = c.a === undefined ? 1 : c.a;
  if (a < 1) {
    return `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, ${Number(a.toFixed(3))})`;
  }
  return `#${to(c.r)}${to(c.g)}${to(c.b)}`;
}

function serializeValue(val) {
  if (val && typeof val === "object" && val.type === "VARIABLE_ALIAS") return { alias: val.id };
  if (val && typeof val === "object" && "r" in val) return { color: rgbaToHex(val) };
  return { value: val };
}

async function collectAll() {
  // ВАЖНО: только *Async-варианты — синхронные getLocalVariables() депрекейтнуты
  // и падают при documentAccess: dynamic-page.
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const variables = await figma.variables.getLocalVariablesAsync();

  const nameById = {};
  variables.forEach((v) => { nameById[v.id] = v.name; });

  return {
    file: figma.root.name,
    exportedAt: new Date().toISOString(),
    collections: collections.map((c) => ({
      id: c.id,
      name: c.name,
      modes: c.modes.map((m) => ({ modeId: m.modeId, name: m.name })),
      defaultModeId: c.defaultModeId,
      variableIds: c.variableIds
    })),
    variables: variables.map((v) => {
      const collection = collections.find((c) => c.id === v.variableCollectionId);
      const values = {};
      for (const modeId of Object.keys(v.valuesByMode)) {
        const mode = collection && collection.modes.find((m) => m.modeId === modeId);
        const raw = serializeValue(v.valuesByMode[modeId]);
        if (raw.alias) raw.aliasName = nameById[raw.alias] || null;   // расшифровка алиаса
        values[(mode && mode.name) || modeId] = raw;
      }
      return {
        id: v.id,                       // ← VariableID:16750:115 — ГЛАВНОЕ ПОЛЕ, его нет в REST
        name: v.name,                   // ← Radius/3x
        type: v.resolvedType,           // COLOR / FLOAT / STRING / BOOLEAN
        collection: collection ? collection.name : null,
        collectionId: v.variableCollectionId,
        scopes: v.scopes,               // где переменную можно применять (CORNER_RADIUS, TEXT_FILL…)
        codeSyntax: v.codeSyntax,       // если в Figma заданы имена для WEB — брать их как имена токенов
        description: v.description,
        values: values
      };
    })
  };
}

figma.ui.onmessage = async (msg) => {
  if (msg.type === "export") {
    try {
      const data = await collectAll();
      figma.ui.postMessage({
        type: "result",
        json: JSON.stringify(data, null, 2),
        stats: { collections: data.collections.length, variables: data.variables.length }
      });
    } catch (e) {
      figma.ui.postMessage({ type: "error", message: String(e) });
    }
  }
  if (msg.type === "close") figma.closePlugin();
};
