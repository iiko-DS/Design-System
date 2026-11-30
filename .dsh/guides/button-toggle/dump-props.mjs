import fs from "node:fs";
const token = fs.readFileSync("C:/Users/asukharev/figma-token.txt","utf8").trim();
const r = await fetch("https://api.figma.com/v1/files/CJBjyS1OnRXqiOqaXYVCVd/nodes?ids=" + encodeURIComponent("17039:71554,62215:10843") + "&depth=1", {headers:{"X-Figma-Token":token}});
const j = await r.json();
for (const id of ["17039:71554","62215:10843"]) {
  const doc = j.nodes[id].document;
  console.log("\n" + id + " " + doc.name + " (" + doc.type + ")");
  const defs = doc.componentPropertyDefinitions || {};
  for (const [k,v] of Object.entries(defs)) {
    if (k === "count" || k === "length") continue;
    if (v.type === "VARIANT") console.log("  " + k + " = " + v.defaultValue + "  [" + (v.variantOptions||[]).join(", ") + "]");
    else console.log("  " + k + " (" + v.type + ") default=" + JSON.stringify(v.defaultValue));
  }
}
