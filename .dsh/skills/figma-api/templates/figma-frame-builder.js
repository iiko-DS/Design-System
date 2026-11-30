/* Figma frame-builder skeleton: auto-layout frame with text + hyperlinks.
   Two bugs fixed vs naive version:
     1) primaryAxisSizingMode="AUTO" (height grows), counterAxisSizingMode="FIXED", children layoutAlign="STRETCH",
        text textAutoResize="WIDTH_AND_HEIGHT". Do NOT resize(w,10); resize(w,0).
     2) await figma.loadFontAsync per weight BEFORE assigning fontName, with fallback (Inter -> Roboto/default).
   Copy, edit CONTENT, run in Figma. Verify with: node --check code.js
*/
const W = 900;
const FONT = "Inter";
const FONT_FALLBACK = { family: "Roboto", style: "Regular" };

const C = {
  frameBg:   { r: 250/255, g: 247/255, b: 255/255 }, // #FAF7FF
  headerBg:  { r: 143/255, g: 92/255,  b: 237/255 }, // #8F5CED
  white:     { r: 1, g: 1, b: 1 },
  white70:   { r: 1, g: 1, b: 1, a: 0.7 },
  secBg:     { r: 1, g: 1, b: 1 },
  secStroke: { r: 230/255, g: 230/255, b: 230/255 }, // #E6E6E6
  probBg:    { r: 255/255, g: 242/255, b: 230/255 }, // #FFF2E6
  probStroke:{ r: 237/255, g: 154/255, b: 96/255 },  // #ED9A3B
  sumBg:     { r: 235/255, g: 250/255, b: 237/255 }, // #EBFAED
  blue:      { r: 68/255,  g: 138/255, b: 255/255 }, // #448AFF
  gray:      { r: 158/255, g: 158/255, b: 158/255 }, // #9E9E9E
  dark:      { r: 51/255,  g: 51/255,  b: 51/255 },   // #333
};
let FONTS = {}; // {weight: {family,style}}
async function loadFonts() {
  const want = {
    "700": { family: FONT, style: "Bold" },
    "600": { family: FONT, style: "Semi Bold" },
    "500": { family: FONT, style: "Medium" },
    "400": { family: FONT, style: "Regular" },
  };
  const fb = {
    "700": { family: FONT_FALLBACK.family, style: "Bold" },
    "600": { family: FONT_FALLBACK.family, style: "Medium" },
    "500": { family: FONT_FALLBACK.family, style: "Medium" },
    "400": { family: FONT_FALLBACK.family, style: "Regular" },
  };
  for (const k of Object.keys(want)) {
    try { await figma.loadFontAsync(want[k]); FONTS[k] = want[k]; }
    catch (e) { try { await figma.loadFontAsync(fb[k]); FONTS[k] = fb[k]; } catch (e2) { FONTS[k] = { family: "Inter", style: "Regular" }; } }
  }
}

function vertFrame(name, w, pad, spacing, radius, bg, stroke) {
  const f = figma.createFrame();
  f.name = name; f.layoutMode = "VERTICAL"; f.itemSpacing = spacing;
  f.paddingLeft = pad[0]; f.paddingRight = pad[1]; f.paddingTop = pad[2]; f.paddingBottom = pad[3];
  f.fills = bg ? [{ type: "SOLID", color: bg }] : [];
  if (stroke) { f.strokes = [{ type: "SOLID", color: stroke }]; f.strokeWeight = 1; } else { f.strokes = []; f.strokeWeight = 0; }
  f.cornerRadius = radius; f.clipsContent = false;
  f.resize(w, 0);
  f.primaryAxisSizingMode = "AUTO";   // <<< height grows (BUG if omitted)
  f.counterAxisSizingMode = "FIXED";  // width fixed = w
  f.layoutAlign = "STRETCH";
  return f;
}
function mkText(text, size, weight, color, opts = {}) {
  const t = figma.createText();
  t.characters = text; t.fontSize = size;
  t.fontName = FONTS[weight] || { family: "Inter", style: "Regular" }; // font MUST be loaded first
  t.fills = [{ type: "SOLID", color: color }];
  if (opts.lineHeightPx) t.lineHeight = { unit: "PIXELS", value: opts.lineHeightPx };
  t.textAutoResize = "WIDTH_AND_HEIGHT"; t.layoutAlign = "STRETCH";
  return t;
}

async function main() {
  await loadFonts();
  const page = figma.root.children.find(p => (p.name || "").trim().toLowerCase() === "your_page") || figma.currentPage;

  const frame = vertFrame("Title", W, [0,0,0,0], 14, 16, C.frameBg, null);
  // header
  const h = vertFrame("Header", W, [24,24,20,20], 6, 16, C.headerBg, null);
  h.appendChild(mkText("📱 Title", 26, "700", C.white));
  h.appendChild(mkText("Subtitle", 15, "400", C.white70));
  const src = mkText("", 12, "400", C.white70);
  let prefix = "Источники:  "; src.characters = prefix; let pos = prefix.length;
  for (const s of [{text:"Apple HIG",url:"https://..."}]) {
    src.characters += s.text + "  ·  ";
    const start = pos, end = pos + s.text.length;
    if (FONTS["600"]) src.setRangeFontName(start, end, FONTS["600"]);
    src.setRangeTextDecoration(start, end, "UNDERLINE");
    src.setRangeHyperlink(start, end, { type: "URL", value: s.url });
    src.setRangeFills(start, end, [{ type: "SOLID", color: C.white }]);
    pos = end + "  ·  ".length;
  }
  h.appendChild(src); frame.appendChild(h);
  // section card
  const sec = vertFrame("Section", W-36, [18,18,16,16], 10, 12, C.secBg, C.secStroke);
  sec.appendChild(mkText("Title", 16, "600", C.dark));
  const row = vertFrame("row", W-72, [0,0,0,0], 3, 0, null, null);
  row.appendChild(mkText("• param", 14, "500", C.dark));
  row.appendChild(mkText("    •  Desktop → Mobile", 13, "500", C.blue));
  row.appendChild(mkText("        reason", 13, "400", C.gray, { lineHeightPx: 18 }));
  sec.appendChild(row); frame.appendChild(sec);
  // summary
  const sum = vertFrame("Summary", W-36, [18,18,16,16], 8, 12, C.sumBg, null);
  sum.appendChild(mkText("✅ Итого", 16, "600", C.dark));
  sum.appendChild(mkText("• cat: items", 13, "400", C.dark, { lineHeightPx: 19 }));
  frame.appendChild(sum);

  // place below existing content on page
  let maxY = 0, minX = Infinity;
  for (const ch of page.children) { const b = ch.absoluteBoundingBox;
    if (b) { if (b.y + b.height > maxY) maxY = b.y + b.height; if (b.x < minX) minX = b.x; } }
  frame.x = Math.min(minX === Infinity ? 0 : minX, 0);
  frame.y = maxY > 0 ? maxY + 60 : 60;
  if (page !== figma.currentPage) figma.currentPage = page;
  figma.viewport.scrollAndZoomIntoView([frame]);
  figma.closePlugin("Done");
}
main().catch(e => { console.error(e); figma.closePlugin("Ошибка: " + e.message); });
