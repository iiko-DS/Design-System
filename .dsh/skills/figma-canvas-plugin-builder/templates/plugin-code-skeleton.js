/* Figma canvas-plugin skeleton — known-good (2026-09, Input Timepicker).
   Safe baseline: fonts-first, AUTO height, wrapper-gutter padding, two-pass range styles,
   placement below existing content. Includes a copy-friendly build message. */

const W = 900;                     // root frame width
const GUTTER = 32;                 // side gutter via wrapper card
const CARD_W = W - GUTTER * 2;     // 836
const FONT = "Inter";
const FALLBACK = { family: "Roboto", style: "Regular" };

const C = {
  frameBg:"#faf7ff", headerBg:"#8f5ced", secBg:"#ffffff", secStroke:"#e6e6e6",
  probBg:"#fff2e6", probStroke:"#ed9a3b", sumBg:"#ebfaed",
  val:"#2962da", just:"#787878", head:"#212121", probText:"#505050",
  sumBody:"#323232", white:"#ffffff",
};

let FONTS = {};
function hx(h){const v=h.replace('#','');return {r:parseInt(v.substr(0,2),16)/255,g:parseInt(v.substr(2,2),16)/255,b:parseInt(v.substr(4,2),16)/255};}
function color(hex){return {type:"SOLID",color:hx(hex)};}

async function loadFonts(){
  const wanted={"700":{family:FONT,style:"Bold"},"600":{family:FONT,style:"Semi Bold"},"500":{family:FONT,style:"Medium"},"400":{family:FONT,style:"Regular"}};
  const fb={"700":{family:FALLBACK.family,style:"Bold"},"600":{family:FALLBACK.family,style:"Medium"},"500":{family:FALLBACK.family,style:"Medium"},"400":{family:FALLBACK.family,style:"Regular"}};
  for(const k of Object.keys(wanted)){
    try{await figma.loadFontAsync(wanted[k]);FONTS[k]=wanted[k];}
    catch(e){try{await figma.loadFontAsync(fb[k]);FONTS[k]=fb[k];}
    catch(e2){FONTS[k]={family:"Inter",style:"Regular"};}}
  }
}

// VERTICAL auto-layout frame; height AUTO, width FIXED.
function vf(name,w,pad,spacing,radius,bg,stroke){
  const f=figma.createFrame();
  f.name=name; f.layoutMode="VERTICAL"; f.itemSpacing=spacing;
  f.paddingLeft=pad[0];f.paddingRight=pad[1];f.paddingTop=pad[2];f.paddingBottom=pad[3];
  f.fills=bg?[color(bg)]:[]; f.strokes=stroke?[color(stroke)]:[]; f.strokeWeight=stroke?1:0;
  f.cornerRadius=radius; f.clipsContent=false;
  f.resize(w,0);
  f.primaryAxisSizingMode="AUTO"; f.counterAxisSizingMode="FIXED";
  f.layoutAlign="STRETCH";
  return f;
}
function txt(text,size,weight,hex,opts={}){
  const t=figma.createText(); t.characters=text; t.fontSize=size;
  t.fontName=FONTS[weight]||{family:"Inter",style:"Regular"};
  t.fills=[color(hex)];
  if(opts.lineHeightPx)t.lineHeight={unit:"PIXELS",value:opts.lineHeightPx};
  t.textAutoResize="WIDTH_AND_HEIGHT"; t.layoutAlign="STRETCH";
  return t;
}

function header(d){
  const h=vf("Header",W,[32,32,24,24],8,0,C.headerBg,null);
  h.appendChild(txt(d.title,22,"700",C.white));
  if(d.subtitle)h.appendChild(txt(d.subtitle,14,"400",C.white));
  if(d.sources&&d.sources.length){
    const src=txt("",12,"400",C.white);
    // Build the string ONCE, then set ranges in a SECOND pass (mutating characters mid-loop resets overrides)
    const parts=[],heads=[]; let cur=0; const pre="Справочно:  ";
    parts.push(pre); cur+=pre.length;
    for(const s of d.sources){const a=cur;parts.push(s.text);cur+=s.text.length;parts.push("  ·  ");cur+="  ·  ".length;heads.push({s,a,b:a+s.text.length});}
    src.characters=parts.join("");
    for(const hh of heads){
      if(FONTS["600"])src.setRangeFontName(hh.a,hh.b,FONTS["600"]);
      src.setRangeTextDecoration(hh.a,hh.b,"UNDERLINE");
      src.setRangeFills(hh.a,hh.b,[color(C.white)]);
      src.setRangeHyperlink(hh.a,hh.b,{type:"URL",value:hh.s.url});
    }
    h.appendChild(src);
  }
  return h;
}

function wrapper(){ return vf("Section",W,[GUTTER,GUTTER,0,0],0,0,null,null); }

function section(title,items){
  const w=wrapper(); const c=vf("Card",CARD_W,[24,24,20,20],16,12,C.secBg,C.secStroke);
  w.appendChild(c); c.appendChild(txt(title,16,"600",C.head));
  for(const it of items){
    const row=vf(it.p||"item",CARD_W-48,[0,0,0,0],4,0,null,null);
    if(it.p)row.appendChild(txt(it.p,14,"500",C.head));
    if(it.v)row.appendChild(txt(it.v,13,"400",C.val));
    if(it.j)row.appendChild(txt(it.j,13,"400",C.just,{lineHeightPx:18}));
    c.appendChild(row);
  }
  return w;
}

function build(d){
  const frame=vf(d.frameName||"Mobile Recommendations",W,[0,0,0,32],24,16,d.backgroundColor||C.frameBg,null);
  const targetName=d.page||null;
  let page=targetName?figma.root.children.find(p=>(p.name||"").trim().toLowerCase()===targetName.trim().toLowerCase()):null;
  if(!page)page=figma.currentPage;
  frame.appendChild(header(d));
  for(const card of (d.cards||[])){
    if(card.kind==="section")frame.appendChild(section(card.title,card.items||[]));
    // ...extend: problem/summary kinds render similarly with the etalon colors from references/
  }
  let maxY=0,minX=Infinity;
  for(const ch of page.children){const b=ch.absoluteBoundingBox;if(b){if(b.y+b.height>maxY)maxY=b.y+b.height;if(b.x<minX)minX=b.x;}}
  frame.x=Math.min(minX===Infinity?0:minX,0); frame.y=maxY>0?maxY+80:80;
  if(page!==figma.currentPage)figma.currentPage=page;
  figma.viewport.scrollAndZoomIntoView([frame]);
  return frame;
}

async function init(){
  await loadFonts();
  figma.showUI(__html__,{width:480,height:460,themeColors:false});
  figma.ui.onmessage=async(msg)=>{ if(msg.type==="build"){ try{const frame=build(msg.data);figma.ui.postMessage({type:"done",text:"✅ "+frame.name+" ("+frame.parent.name+")"});}catch(e){figma.ui.postMessage({type:"error",text:"Ошибка: "+e.message});} } };
}
init().catch(e=>figma.closePlugin("Ошибка: "+e.message));

/*
MANIFEST (json) — bump `id` on every update (Figma caches by id):
{
  "name": "<Plugin Name>",
  "id": "<name>-<version>",
  "api": "1.0.0",
  "main": "code.js",
  "ui": "ui.html",
  "editorType": ["figma"],
  "networkAccess": { "allowedDomains": ["none"] }
}
*/
