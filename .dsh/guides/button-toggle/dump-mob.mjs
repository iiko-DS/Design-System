import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/figma-deep.json","utf8"));
const m = d.targets.mob;
console.log("MOB", m.id, m.name, m.box, JSON.stringify(m.style));
for (const n of m.nodes) {
  if (n.level > 3) continue;
  const c = n.componentId ? d.components[n.componentId] : null;
  const lay = [];
  if (n.pad && n.pad.some(v=>v)) lay.push("pad " + n.pad.join("/"));
  if (n.gap !== undefined) lay.push("gap " + n.gap);
  if (n.radius) lay.push("r " + n.radius);
  if (n.fills && n.fills.length) lay.push("fill " + n.fills.map(f=>f.color).join(","));
  if (n.stroke) lay.push("stroke " + n.stroke.paints.map(p=>p.color).join(",") + " " + n.stroke.weight + " " + n.stroke.align);
  console.log("  ".repeat(n.level) + n.type + " " + n.name + " [" + n.id + "] " + (n.box ? n.box.w+"x"+n.box.h : "") + (c ? "  ← " + c.name : "") + (n.chars ? ' «' + n.chars.replace(/\s+/g," ").slice(0,80) + '»' : "") + (lay.length ? " ["+lay.join("; ")+"]" : ""));
}
console.log("\n=== COMPARE texts ===");
const cp = d.targets.compare;
for (const n of cp.nodes) {
  if (n.type === "TEXT" && n.chars) console.log("- " + n.chars.replace(/\s+/g," ").slice(0,200));
}
