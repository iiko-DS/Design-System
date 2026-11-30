import fs from "node:fs";
const token = fs.readFileSync("C:/Users/asukharev/figma-token.txt","utf8").trim();
const ids = ["17022:62707","17022:62712","52545:9388","52545:9162","56754:10625","56754:10575","17123:81316","17123:81460","17123:81318"];
const r = await fetch("https://api.figma.com/v1/files/CJBjyS1OnRXqiOqaXYVCVd/nodes?ids=" + encodeURIComponent(ids.join(",")) + "&depth=2", {headers:{"X-Figma-Token":token}});
const j = await r.json();
for (const id of ids) {
  const doc = (j.nodes[id]||{}).document; if (!doc) { console.log(id + " — нет"); continue; }
  const ch = (doc.children||[]).find(c => c.type === "TEXT" || c.name.toLowerCase().includes("text") || c.name.toLowerCase().includes("button"));
  const bb = doc.absoluteBoundingBox;
  console.log(id + "  " + doc.name + "  " + Math.round(bb.width) + "x" + Math.round(bb.height) + "  pad " + [doc.paddingTop,doc.paddingRight,doc.paddingBottom,doc.paddingLeft].join("/") + "  gap " + doc.itemSpacing + "  r " + doc.cornerRadius + "  stroke " + (doc.strokes||[]).map(s=>s.color).length);
  const texts = [];
  (function walk(n){ if(n.type==="TEXT") texts.push({name:n.name, chars:n.characters, size:n.style && n.style.fontSize, lh: n.style && n.style.lineHeightPx, weight: n.style && n.style.fontWeight, ls: n.style && n.style.letterSpacing}); (n.children||[]).forEach(walk); })(doc);
  for (const t of texts) console.log("    TEXT " + t.name + " «" + (t.chars||"").replace(/\s+/g," ").slice(0,40) + "» size=" + t.size + " lh=" + t.lh + " w=" + t.weight + " ls=" + t.ls);
}
