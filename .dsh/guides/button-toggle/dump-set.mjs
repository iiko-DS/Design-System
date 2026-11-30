import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/figma-deep.json","utf8"));
const set = d.targets.set;
console.log("SET", set.id, set.box, JSON.stringify(set.style));
for (const n of set.nodes) {
  if (n.level === 1) console.log("\nVARIANT", n.name, n.id, n.box, JSON.stringify({pad:n.pad,gap:n.gap,radius:n.radius,fills:n.fills,stroke:n.stroke,hidden:n.hidden}));
  if (n.level === 2) console.log("   SLOT", n.id, n.box, JSON.stringify({pad:n.pad,gap:n.gap,radius:n.radius,fills:n.fills,stroke:n.stroke,hidden:n.hidden}));
  if (n.level === 3) {
    const c = n.componentId ? d.components[n.componentId] : null;
    console.log("      SEG", n.id, n.box, "comp:", n.componentId, c ? c.name : "?");
  }
}
