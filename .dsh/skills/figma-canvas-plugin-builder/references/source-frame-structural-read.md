# Reading a Figma source frame structurally (recommendations / analysis)

Goal: a plugin reads existing data from a frame in the open file (e.g. a
«📱 Mobile Recommendations» analysis for a component) and applies it. The naive
approach — flatten all text and match every number to any keyword — grabs random
figures (example mockups, borders, per-size rows) and mis-files them, then the
component builds from garbage. This recipe reads by STRUCTURE so each value stays
paired with its own parameter.

## The failure mode (why flat keyword-grab is wrong)

```js
// ❌ WRONG: config picked up 2px, 375px, 3px, 20px as padding/icon/height — all bogus,
// because every numeric-looking line matched some keyword. Component stayed 570px wide.
const texts = node.findAll(n => n.type==="TEXT").map(n => n.characters);
for (const t of texts) {
  const n = num(t);
  if (/паддинг/.test(t)) cfg.hPadding = n;      // ← any line containing "паддинг" + any number
  if (/высот|touch/.test(t)) cfg.minHeight = n;  // ← "min 44px" AND "20px banner" AND ... all collide
}
```

## Correct approach: DFS order + nearest following number

```js
const KEYWORDS = [
  { re:/минимал.*выс|touch.*target|мин.*выс|высот.*touch/i, prop:"minHeight", label:"Минимальная высота (touch target)" },
  { re:/горизонт.*паддинг|паддинг.*горизонт|horizontal\s*pad/i,   prop:"hPadding",  label:"Горизонт. паддинг" },
  { re:/вертик.*паддинг|паддинг.*вертик|vertical\s*pad/i,          prop:"vPadding",  label:"Вертик. паддинг" },
  { re:/^шрифт|размер.*шрифт|font\s*size|^font/i,                  prop:"fontSize",  label:"Размер шрифта" },
  { re:/gap.*иконк|иконк.*gap.*текст|зазор.*иконк/i,               prop:"gapIconText",label:"Gap иконка↔текст" },
  { re:/размер.*иконк|иконк.*размер|иконк.*20|icon.*size/i,        prop:"iconSize",  label:"Размер иконки" },
  { re:/радиус|radius|скругл/i,                                    prop:"radius",    label:"Border radius" },
  { re:/полн.*ширин|full\s*-?\s*width|во всю ширин|ширин.*375/i,   prop:"fullWidth", label:"Полная ширина (375px)" },
];
const SECTION_RE = /^(📐|🟢|🆕|⌨️|🎯|🔄)?\s*(Размеры|Состояния|Трансформация|Клавиатура|Новые\s*паттерны|Без\s*изменений|Новые\s*компоненты\/?варианты|Новый\s*компонент|Ключевая\s*проблема|Итого)\s*:?\s*$/i;

function findTextNodes(node){
  const out=[];
  const walk=n=>{ if(n.type==="TEXT") out.push(n); if("children" in n) for(const c of n.children) walk(c); };
  walk(node); return out;   // DFS → text nodes in reading order
}
function num(s){
  if(s===undefined||s===null) return null;
  if(typeof s==="number") return s;
  const m=String(s).replace(",",".").match(/(\d+(?:\.\d+)?)/);
  return m? parseFloat(m[1]) : null;
}

function preferBySize(list){
  if(!list.length) return null;
  if(list.length===1) return list[0];
  const byM=list.find(e=>/\(m\)| size m|\bm\b[),]/i.test(e.param||"") || /\bм\b/i.test((e.param||"")+(e.just||"")+(e.section||"")));
  if(byM) return byM;
  const modal=(()=>{ const c={}; for(const e of list) c[e.value]=(c[e.value]||0)+1;
    return Object.entries(c).sort((a,b)=>b[1]-a[1])[0]; })();
  return list.find(e=>e.value===parseFloat(modal[0])) || list[list.length-1];
}

function readRecommendations(frame){
  const cfg={ found:[], sections:[], values:{}, unmatched:[], details:[] };
  if(!frame) return cfg;
  const texts=findTextNodes(frame).map(t=>t.characters||"").map(s=>s.trim()).filter(Boolean);
  let current="Общее"; const consumed=new Set();
  for(let i=0;i<texts.length;i++){
    if(consumed.has(i)) continue;
    const t=texts[i];
    if(SECTION_RE.test(t)){ current=t.replace(/^[^\wа-яё]*/i,"").replace(/:$/,"").trim();
      cfg.sections.push(current); consumed.add(i); continue; }
    const kw=KEYWORDS.find(k=>k.re.test(t));
    if(kw){
      consumed.add(i);
      let value=null, just=[], valueTxt=null;
      // value = the NEAREST FOLLOWING text with a number (bounded window, stop at next header/param)
      for(let j=i+1;j<texts.length && j<=i+4;j++){
        if(consumed.has(j)) continue;
        const cand=texts[j];
        if(SECTION_RE.test(cand)) break;
        if(KEYWORDS.some(k=>k.re.test(cand))) break;
        const n=num(cand);
        if(value==null && n!=null){ value=n; valueTxt=cand; consumed.add(j); }
        else { just.push(cand); if(j<=i+2) consumed.add(j); }
      }
      if(value==null){ const n=num(t); if(n!=null){ value=n; valueTxt=t; } }
      const item={ value, unit:valueTxt? valueTxt.trim():null, just:just.join(" "), param:t, section:current };
      if(!cfg.values[kw.prop]) cfg.values[kw.prop]={ label:kw.label, list:[] };
      cfg.values[kw.prop].list.push(item);
      cfg.details.push({ label:kw.label, ...item });
    } else { cfg.unmatched.push({ text:t, section:current }); consumed.add(i); }
  }
  for(const prop of Object.keys(cfg.values)) cfg.values[prop].chosen = preferBySize(cfg.values[prop].list);
  cfg.width375 = (cfg.values.fullWidth && cfg.values.fullWidth.chosen!=null)? cfg.values.fullWidth.chosen
                : (cfg.details.some(d=>d.value===375)? 375 : null);
  return cfg;
}
```

## Reporting (bring the headers along)

Re-emit the parsed config **grouped by the source's own section titles** — a flat
`ключ: число` list is the legibility complaint. Always surface `unmatched` count and,
when a property had several candidate values, which one was chosen (size M vs modal).

```
=== Выводы из «📱 Mobile Recommendations» ===
[Размеры]
   • Минимальная высота (touch target): 44px  // justification…
   • Горизонт. паддинг: 16px
[Состояния]
   • …
⚠️ Не распознанные строки: N
```

## Applying to the component

- Mobile width from `fullWidth`/`width375` (375px), else default 375. Set
  `counterAxisSizingMode="FIXED"`, `primaryAxisSizingMode="AUTO"` (height hug).
- Fonts: pick the local text style whose `fontSize` == target (closest match in the
  scale), then set `node.textStyleId = style.id` AFTER `await figma.loadFontAsync(style.fontName)`.
  NEVER set raw fontSize/lineHeight — it breaks the style binding.
- Layout props (padding/gap/radius/minHeight): set raw values directly; overrides bound vars
  without needing to unbind. Never touch the Variables API.
