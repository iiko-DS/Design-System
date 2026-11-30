/* Data-driven Figma frame runner.
   One-time install. Receives a recommendations JSON from the plugin UI (ui.html)
   via postMessage and renders it as a frame on the target page.
   Content edits = paste new JSON — NO reinstall needed. */

const FONT_FALLBACK = "Inter";
const FONT_DEFAULT  = { family: "Roboto", style: "Regular" };
let FONTS = {};

const PALETTE = {
  frameBg:"#FAF7FF", headerBg:"#8F5CED", secBg:"#FFFFFF", secStroke:"#E6E6E6",
  probBg:"#FFF2E6", probStroke:"#ED9A3B", sumBg:"#EBFAED",
  blue:"#448AFF", gray:"#9E9E9E", dark:"#333333", white:"#FFFFFF",
};

function hx(h){ const v=h.replace('#',''); return {r:parseInt(v.substr(0,2),16)/255, g:parseInt(v.substr(2,2),16)/255, b:parseInt(v.substr(4,2),16)/255}; }
function color(hex){ return { type:"SOLID", color:hx(hex) }; }

async function loadFonts() {
  const wanted = { "700":{family:FONT_FALLBACK,style:"Bold"}, "600":{family:FONT_FALLBACK,style:"Semi Bold"},
                   "500":{family:FONT_FALLBACK,style:"Medium"}, "400":{family:FONT_FALLBACK,style:"Regular"} };
  const fallback = { "700":{family:FONT_DEFAULT.family,style:"Bold"}, "600":{family:FONT_DEFAULT.family,style:"Medium"},
                     "500":{family:FONT_DEFAULT.family,style:"Medium"}, "400":{family:FONT_DEFAULT.family,style:"Regular"} };
  for (const key of Object.keys(wanted)) {
    try { await figma.loadFontAsync(wanted[key]); FONTS[key]=wanted[key]; }
    catch(e) { try { await figma.loadFontAsync(fallback[key]); FONTS[key]=fallback[key]; }
               catch(e2){ FONTS[key]={family:"Inter",style:"Regular"}; } }
  }
}

// VERTICAL auto-layout frame: height AUTO (grows), width FIXED. NEVER resize(w,10) after.
function vertFrame(name, w, pad, spacing, radius, bgHex, strokeHex) {
  const f = figma.createFrame();
  f.name = name; f.layoutMode = "VERTICAL"; f.itemSpacing = spacing;
  f.paddingLeft=pad[0]; f.paddingRight=pad[1]; f.paddingTop=pad[2]; f.paddingBottom=pad[3];
  f.fills = bgHex ? [color(bgHex)] : [];
  if (strokeHex) { f.strokes=[color(strokeHex)]; f.strokeWeight=1; } else { f.strokes=[]; f.strokeWeight=0; }
  f.cornerRadius = radius; f.clipsContent = false;
  f.resize(w, 0);
  f.primaryAxisSizingMode = "AUTO";   // height grows with content
  f.counterAxisSizingMode = "FIXED";  // width fixed = w
  f.layoutAlign = "STRETCH";
  return f;
}

function mkText(text, size, weight, hexColor, opts={}) {
  const t = figma.createText();
  t.characters = text; t.fontSize = size;
  t.fontName = FONTS[weight] || { family:"Inter", style:"Regular" };  // MUST load font first (loadFonts)
  t.fills = [color(hexColor)];
  if (opts.lineHeightPx) t.lineHeight = { unit:"PIXELS", value: opts.lineHeightPx };
  t.textAutoResize = "WIDTH_AND_HEIGHT";   // prevents text overlap
  t.layoutAlign = "STRETCH";
  return t;
}

function mkHeader(d) {
  const h = vertFrame("Header", 900, [24,24,20,20], 6, 16, PALETTE.headerBg, null);
  h.appendChild(mkText(d.title, 26, "700", PALETTE.white));
  if (d.subtitle) h.appendChild(mkText(d.subtitle, 15, "400", "#FFFFFF", { lineHeightPx:20 }));
  if (d.sources && d.sources.length) {
    const src = mkText("", 12, "400", "#FFFFFF");
    const prefix = "Источники:  "; src.characters = prefix; let pos = prefix.length;
    for (const s of d.sources) {
      src.characters += s.text + "  ·  ";
      const start = pos, end = pos + s.text.length;
      if (FONTS["600"]) src.setRangeFontName(start, end, FONTS["600"]);
      src.setRangeTextDecoration(start, end, "UNDERLINE");
      src.setRangeHyperlink(start, end, { type:"URL", value: s.url });
      src.setRangeFills(start, end, [color(PALETTE.white)]);
      pos = end + "  ·  ".length;
    }
    h.appendChild(src);
  }
  return h;
}

function mkSection(title, items) {
  const c = vertFrame("Section", 900-36, [18,18,16,16], 10, 12, PALETTE.secBg, PALETTE.secStroke);
  c.appendChild(mkText(title, 16, "600", PALETTE.dark));
  for (const it of items) {
    const row = vertFrame(it.p||"item", 900-36-36, [0,0,0,0], 3, 0, null, null);
    if (it.p) row.appendChild(mkText("• "+it.p, 14, "500", PALETTE.dark));
    if (it.v) row.appendChild(mkText("    •  "+it.v, 13, "500", PALETTE.blue));
    if (it.j) row.appendChild(mkText("        "+it.j, 13, "400", PALETTE.gray, { lineHeightPx:18 }));
    c.appendChild(row);
  }
  return c;
}

function mkBlockCard(name, title, paragraphs, bgHex, strokeHex) {
  const c = vertFrame(name, 900-36, [18,18,16,16], 8, 12, bgHex, strokeHex);
  c.appendChild(mkText(title, 16, "600", PALETTE.dark));
  for (const para of paragraphs) c.appendChild(mkText(para, 14, "400", PALETTE.dark, { lineHeightPx:20 }));
  return c;
}

function mkSummary(title, items) {
  const c = vertFrame("Summary", 900-36, [18,18,16,16], 8, 12, PALETTE.sumBg, null);
  c.appendChild(mkText(title, 16, "600", PALETTE.dark));
  for (const it of items) c.appendChild(mkText(it.cat ? ("• "+it.cat+": "+it.items) : ("• "+it.items), 13, "400", PALETTE.dark, { lineHeightPx:19 }));
  return c;
}

function build(d) {
  const frame = vertFrame(d.frameName||"Mobile Recommendations", 900, [0,0,0,0], 14, 16, d.backgroundColor||PALETTE.frameBg, null);
  const page = figma.root.children.find(p => (p.name||"").trim().toLowerCase() === String(d.page||"").trim().toLowerCase()) || figma.currentPage;
  frame.appendChild(mkHeader(d));
  for (const card of (d.cards||[])) {
    if (card.kind === "summary") frame.appendChild(mkSummary(card.title||"✅ Итого", card.items||[]));
    else if (card.kind === "section") frame.appendChild(mkSection(card.title, card.items||[]));
    else frame.appendChild(mkBlockCard("Card", card.title||"", card.paragraphs||[], card.background||PALETTE.probBg, card.stroke||PALETTE.probStroke));
  }
  let maxY=0, minX=Infinity;
  for (const ch of page.children) { const b = ch.absoluteBoundingBox;
    if (b) { if (b.y+b.height>maxY) maxY=b.y+b.height; if (b.x<minX) minX=b.x; } }
  frame.x = Math.min(minX===Infinity?0:minX, 0);
  frame.y = maxY>0 ? maxY+60 : 60;
  if (page !== figma.currentPage) figma.currentPage = page;
  figma.viewport.scrollAndZoomIntoView([frame]);
  return frame;
}

async function init() {
  await loadFonts();
  figma.showUI(__html__, { width: 480, height: 460, themeColors: false });
  figma.ui.onmessage = async (msg) => {
    if (msg.type === 'build') {
      try { const f = build(msg.data); figma.ui.postMessage({ type:'done', text:"✅ Готово: "+f.name+" (на стр. "+f.parent.name+")" }); }
      catch(e) { figma.ui.postMessage({ type:'error', text:"Ошибка: "+e.message }); }
    }
  };
}
init().catch(e => figma.closePlugin("Ошибка: "+e.message));
