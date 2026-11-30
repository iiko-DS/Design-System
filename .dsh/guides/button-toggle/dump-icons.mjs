import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/figma-deep.json","utf8"));
const ex = d.targets.examples;
// найти инстансы Button icon внутри UX-кадров и вывести имена вложенных узлов
const seen = new Set();
for (const n of ex.nodes) {
  if (n.type !== "INSTANCE" || n.name !== "Button icon") continue;
  if (n.level < 4) continue;
  const start = ex.nodes.indexOf(n);
  let end = start+1;
  while (end < ex.nodes.length && ex.nodes[end].level > n.level) end++;
  const inner = ex.nodes.slice(start+1, end).map(x => x.type + " " + x.name).filter(s => !seen.has(s));
  inner.forEach(s => seen.add(s));
  const label = n.path.split(" / ").slice(-2)[0];
  console.log(label + " :: " + ex.nodes.slice(start+1,end).map(x => x.name).join(" > "));
}
console.log("\nуникальные имена внутри Button icon: " + Array.from(seen).join(" | "));
