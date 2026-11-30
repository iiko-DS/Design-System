import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";
const ROOT = process.cwd();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".svg":"image/svg+xml", ".woff2":"font/woff2", ".woff":"font/woff", ".png":"image/png" };
const server = http.createServer((req,res)=>{ const rel = decodeURIComponent(new URL(req.url||"/","http://x").pathname).replace(/^\/+/,""); const f = path.join(ROOT,rel); fs.readFile(f,(e,b)=>{ if(e){res.statusCode=404;res.end();return;} res.setHeader("content-type",MIME[path.extname(f).toLowerCase()]||"application/octet-stream"); res.end(b); }); });
await new Promise(r=>server.listen(8901,"127.0.0.1",r));
const cdpPort = 9420;
const profile = fs.mkdtempSync(path.join(process.env.TEMP||"/tmp","ds-shot-"));
const chrome = spawn("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",["--headless=new",`--remote-debugging-port=${cdpPort}`,`--user-data-dir=${profile}`,"--no-first-run","--disable-gpu","--hide-scrollbars","about:blank"],{stdio:"ignore"});
for (let i=0;i<80;i++){ try{ const r=await fetch(`http://127.0.0.1:${cdpPort}/json/version`); if(r.ok) break; }catch{} await sleep(200); }
const page = await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`,{method:"PUT"})).json();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res,rej)=>{ ws.onopen=res; ws.onerror=rej; });
let id=0; const pend=new Map();
ws.onmessage=(ev)=>{ const m=JSON.parse(ev.data); if(m.id&&pend.has(m.id)){ const p=pend.get(m.id); pend.delete(m.id); m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result); } };
const send=(method,params={})=>new Promise((resolve,reject)=>{ const i=++id; pend.set(i,{resolve,reject}); ws.send(JSON.stringify({id:i,method,params})); });
const evaluate=async(expression)=>{ const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0,400)); return r.result.value; };
await send("Page.enable"); await send("Runtime.enable");
const url = "http://127.0.0.1:8901/components-web/components/Button-Toggle_DS/preview.html";
async function run(vp, name, y, h) {
  await send("Emulation.setDeviceMetricsOverride", { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: vp.w<=500 });
  await send("Page.navigate", { url: url+"?v="+Date.now() });
  await sleep(1400);
  const r = await send("Page.captureScreenshot", { format:"png", captureBeyondViewport:true, clip:{ x:0, y, width: vp.w, height: h, scale: 1 } });
  fs.writeFileSync(path.join(ROOT, ".dsh/guides/button-toggle/shots", name + ".png"), Buffer.from(r.data, "base64"));
  console.log("shot", name, vp.w + "x" + h, "y=" + y);
}
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: url + "?v=" + Date.now() });
await sleep(1500);
const zones = await evaluate(`(() => { const s = {}; document.querySelectorAll('main section').forEach(sec => { const h2 = sec.querySelector('h2'); if (h2) s[h2.id] = { y: sec.getBoundingClientRect().y + window.scrollY, h: sec.getBoundingClientRect().height }; }); return s; })()`);
console.log(JSON.stringify(zones));
const pick = (k) => zones[k];
await run({w:1440,h:900}, "1440-hero", 0, 1200);
await run({w:1440,h:900}, "1440-anatomy", Math.floor(pick("anatomy").y)-40, Math.min(1500, Math.ceil(pick("anatomy").h)+80));
await run({w:1440,h:900}, "1440-texts", Math.floor(pick("texts").y)-40, Math.ceil(pick("texts").h)+80);
await run({w:1440,h:900}, "1440-a11y", Math.floor(pick("a11y").y)-40, Math.ceil(pick("a11y").h)+80);
await run({w:1440,h:900}, "1440-links", Math.floor(pick("links").y)-40, Math.ceil(pick("links").h)+80);
await run({w:1440,h:900}, "1440-states-table", Math.floor(pick("states").y) + 700, 800);
await run({w:375,h:812}, "375-hero", 0, 900);
await run({w:375,h:812}, "375-types", Math.floor(pick("states").y)-60 + 700, 700);
chrome.kill(); server.close();


