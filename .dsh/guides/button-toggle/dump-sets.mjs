import fs from "node:fs";
const token = fs.readFileSync("C:/Users/asukharev/figma-token.txt","utf8").trim();
const d = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/figma-deep.json","utf8"));
const ids = Object.keys(d.components);
const out = [];
for (let i=0;i<ids.length;i+=40){
  const batch = ids.slice(i,i+40);
  const r = await fetch(`https://api.figma.com/v1/files/CJBjyS1OnRXqiOqaXYVCVd/nodes?ids=${encodeURIComponent(batch.join(","))}&depth=2`, {headers:{"X-Figma-Token":token}});
  const j = await r.json();
  for (const id of batch){
    const doc = (j.nodes[id]||{}).document;
    if(!doc) continue;
    out.push({id, name: doc.name, type: doc.type, setName: doc.componentSetId || doc.componentId || null});
  }
}
const sets = {};
for (const c of out){ if(c.setName) (sets[c.setName] ||= []).push(c.name); }
for (const [sid, names] of Object.entries(sets)) console.log(sid + "  ←  " + names.length + " вариантов: " + Array.from(new Set(names)).slice(0,4).join(" | "));
