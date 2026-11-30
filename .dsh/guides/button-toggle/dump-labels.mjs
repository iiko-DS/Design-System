import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/figma-deep.json","utf8"));
const ex = d.targets.examples;
// собрать для каждого инстанса Button toggle набор текстов его сегментов
for (const n of ex.nodes) {
  if (n.type !== "INSTANCE" || n.name !== "Button toggle") continue;
  const base = n.path;
  const texts = ex.nodes.filter(x => x.type === "TEXT" && x.path.startsWith(base + " / ")).map(x => x.chars.replace(/\s+/g," ").trim());
  if (!texts.length) continue;
  const parent = base.split(" / ").slice(-2)[0];
  console.log(parent + "  →  [" + texts.join(" | ") + "]");
}
