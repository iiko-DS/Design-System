import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/figma-deep.json","utf8"));
const set = d.targets.set;
console.log("SEG effects в наборе:");
for (const n of set.nodes) if (n.level === 3 && n.effects) console.log("  " + n.name + " " + n.id + " " + JSON.stringify(n.effects));
console.log("VARIANT effects:");
for (const n of set.nodes) if (n.level === 1 && n.effects) console.log("  " + n.name + " " + JSON.stringify(n.effects));
