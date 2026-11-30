import fs from "node:fs";
const token = fs.readFileSync("C:/Users/asukharev/figma-token.txt","utf8").trim();
const ids = ["17022:62709","17022:62707"];
const r = await fetch("https://api.figma.com/v1/files/CJBjyS1OnRXqiOqaXYVCVd/nodes?ids=" + encodeURIComponent(ids.join(",")) + "&depth=1", {headers:{"X-Figma-Token":token}});
const j = await r.json();
for (const id of ids){ const doc = j.nodes[id].document; console.log("\n" + id + " " + doc.name + " effects: " + JSON.stringify(doc.effects)); console.log("fills: " + JSON.stringify(doc.fills)); console.log("strokes: " + JSON.stringify(doc.strokes) + " weight " + doc.strokeWeight + " align " + doc.strokeAlign); }
