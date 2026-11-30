function lum(hex){
  const h = hex.replace("#","");
  const [r,g,b] = [0,2,4].map(i => parseInt(h.slice(i,i+2),16)/255).map(v => v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055,2.4));
  return 0.2126*r + 0.7152*g + 0.0722*b;
}
function ratio(a,b){ const [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m); return (x+0.05)/(y+0.05); }
const pairs = [
  ["#333333","#FFFFFF","Neutral Text: #333 на белом"],
  ["#448AFF","#FFFFFF","Accent текст/рамка на белом"],
  ["#FFFFFF","#448AFF","Белый на Accent Filled"],
  ["#448AFF","#F5F9FF","Accent текст на Accent Lite Hover"],
  ["#9E9E9E","#FFFFFF","Disable текст на белом"],
  ["#E0E0E0","#FFFFFF","Рамка контейнера #E0E0E0 на белом"],
  ["#FFFFFF","#14B456","Белый на Positive Filled"],
  ["#FFFFFF","#FF5252","Белый на Negative Filled"],
  ["#FFFFFF","#FFAB40","Белый на Warning Filled"],
  ["#616161","#FFFFFF","Подписи/иконки #616161 на белом"],
  ["#14B456","#FFFFFF","Positive текст на белом"],
  ["#FF5252","#FFFFFF","Negative текст на белом"],
  ["#EA7806","#FFFFFF","Warning текст (#EA7806) на белом"]
];
for (const [a,b,label] of pairs) console.log(ratio(a,b).toFixed(2).replace(".",",") + ":1 — " + label);
