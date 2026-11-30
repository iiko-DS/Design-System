import fs from "node:fs";
const token = fs.readFileSync("C:/Users/asukharev/figma-token.txt","utf8").trim();
const id = "17123:81396"; // Size=M, Style=Accent, Type=Filled (Button icon)
const r = await fetch(`https://api.figma.com/v1/files/CJBjyS1OnRXqiOqaXYVCVd/nodes?ids=${encodeURIComponent(id)}&depth=1`, {headers:{"X-Figma-Token":token}});
const j = await r.json();
const doc = j.nodes[id].document;
console.log(Object.keys(doc).join(", "));
console.log(JSON.stringify({id:doc.id,name:doc.name,type:doc.type,setId:doc.componentSetId,box:doc.absoluteBoundingBox}, null, 2));
