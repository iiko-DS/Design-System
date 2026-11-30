import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/figma-deep.json","utf8"));
const ex = d.targets.examples;
// верхний уровень
for (const n of ex.nodes) {
  if (n.level !== 1) continue;
  console.log("\n### " + n.type + " " + n.name + " [" + n.id + "] " + (n.box ? n.box.w + "x" + n.box.h : ""));
  if (n.chars) console.log("   text: " + n.chars.replace(/\s+/g," "));
}
console.log("\n=== группы примеров: инстансы и их сегменты ===");
for (const n of ex.nodes) {
  if (n.level === 2 && n.type === "INSTANCE") {
    const c = n.componentId ? d.components[n.componentId] : null;
    const segs = ex.nodes.filter(x => x.level === 4 && x.type === "INSTANCE" && x.path.startsWith(n.path + " / "));
    console.log(n.path.replace(ex.name + " / ","") + "  →  " + (c ? c.name : n.componentId) + "  segs: " + segs.length);
  }
}
