import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(".dsh/guides/button-toggle/figma-deep.json","utf8"));
const ex = d.targets.examples;
const show = ["FRAME Default","FRAME Hover","FRAME Нажатие (переключение)","FRAME Не выбрано","FRAME Положительный ответ","FRAME Отрицательный ответ","FRAME Низкий приоритет","FRAME Средний приоритет","FRAME Высокий приоритет","FRAME Один вариант заблокирован","FRAME Hover на заблокированном","FRAME Полностью заблокирован","FRAME Все элементы","FRAME Два выбраны","FRAME Один выбран"];
for (const n of ex.nodes){
  if (n.level !== 1) continue;
  if (!show.includes(n.type + " " + n.name)) continue;
  console.log("\n## " + n.type + " " + n.name + " [" + n.id + "] " + (n.box?n.box.w+"x"+n.box.h:""));
  const start = ex.nodes.indexOf(n);
  let end = start+1;
  while (end < ex.nodes.length && ex.nodes[end].level > 1) end++;
  for (const c of ex.nodes.slice(start+1,end)){
    if (c.level > 4) continue;
    const comp = c.componentId ? d.components[c.componentId] : null;
    const lay=[];
    if (c.pad && c.pad.some(v=>v)) lay.push("pad " + c.pad.join("/"));
    if (c.gap !== undefined) lay.push("gap " + c.gap);
    if (c.fills && c.fills.length) lay.push("fill " + c.fills.map(f=>f.color).join(","));
    if (c.stroke) lay.push("stroke " + c.stroke.paints.map(p=>p.color).join(",") + " " + c.stroke.weight + " " + c.stroke.align);
    console.log("  ".repeat(c.level-1) + c.type + " " + c.name + " " + (c.box?c.box.w+"x"+c.box.h:"") + (comp?"  ← "+comp.name:"") + (c.chars?' «'+c.chars.replace(/\s+/g," ").slice(0,60)+'»':"") + (lay.length?" ["+lay.join("; ")+"]":""));
  }
}
