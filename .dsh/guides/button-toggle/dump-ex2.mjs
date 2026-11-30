import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/figma-deep.json","utf8"));
const ex = d.targets.examples;
const want = ["Group 11","Group 14","Group 17","Group 19","Group 16","Group 12","Group 15","Group 13","Group 18"];
for (const n of ex.nodes) {
  if (n.level !== 1) continue;
  const base = n.name;
  if (!want.some(w => n.path.includes(w))) continue;
  console.log("\n## " + n.path.replace("Button toggle (Examples) / ","") + "  [" + n.id + "] " + (n.box ? n.box.w+"x"+n.box.h : ""));
  const start = ex.nodes.indexOf(n);
  let end = start + 1;
  while (end < ex.nodes.length && (ex.nodes[end].level > 1 || (ex.nodes[end].level === 1 && ex.nodes[end] === n))) end++;
  for (const c of ex.nodes.slice(start + 1, end)) {
    if (c.level > 4) continue;
    const ind = "  ".repeat(c.level - 1);
    let info = "";
    if (c.type === "INSTANCE") {
      const comp = c.componentId ? d.components[c.componentId] : null;
      info = " ← " + (comp ? comp.name : c.componentId);
    }
    if (c.chars) info += ' «' + c.chars.replace(/\s+/g," ").slice(0,120) + '»';
    const lay = [];
    if (c.pad && c.pad.some(v => v)) lay.push("pad " + c.pad.join("/"));
    if (c.gap !== undefined) lay.push("gap " + c.gap);
    if (c.radius) lay.push("r " + c.radius);
    if (c.fills && c.fills.length) lay.push("fill " + c.fills.map(f => f.color).join(","));
    if (c.stroke) lay.push("stroke " + c.stroke.paints.map(p=>p.color).join(",") + " " + c.stroke.weight + " " + c.stroke.align);
    if (lay.length) info += " [" + lay.join("; ") + "]";
    console.log(ind + c.type + " " + c.name + " " + (c.box ? c.box.w+"x"+c.box.h : "") + info);
  }
}
