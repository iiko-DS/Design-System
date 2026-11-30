import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/figma-deep.json","utf8"));
console.log("=== COMPARE (all texts, in order) ===");
for (const n of d.targets.compare.nodes) if (n.type==="TEXT" && n.chars) console.log("- " + n.chars.replace(/\s+/g," ").trim());
console.log("\n=== MOBILE RECOMMENDATIONS (texts) ===");
for (const n of d.targets["mobile-rec"].nodes) if (n.type==="TEXT" && n.chars) console.log("- " + n.chars.replace(/\s+/g," ").trim());
