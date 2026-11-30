import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";
const ROOT = process.cwd();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".svg":"image/svg+xml", ".woff2":"font/woff2", ".woff":"font/woff", ".png":"image/png" };
const server = http.createServer((req,res)=>{ const rel = decodeURIComponent(new URL(req.url||"/","http://x").pathname).replace(/^\/+/,""); const f = path.join(ROOT,rel); fs.readFile(f,(e,b)=>{ if(e){res.statusCode=404;res.end();return;} res.setHeader("content-type",MIME[path.extname(f).toLowerCase()]||"application/octet-stream"); res.end(b); }); });
await new Promise(r=>server.listen(8902,"127.0.0.1",r));
const cdpPort = 9430; const profile = fs.mkdtempSync(path.join(process.env.TEMP||"/tmp","ds-m-"));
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
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://127.0.0.1:8902/components-web/components/Button-Toggle_DS/preview.html" });
await sleep(1500);
const out = await evaluate(`(() => {
  return Array.from(document.querySelectorAll('main table.g-spec')).map((t, i) => {
    const cap = t.caption ? t.caption.textContent.trim().slice(0, 40) : ('#' + i);
    return { cap, w: +t.getBoundingClientRect().width.toFixed(1), scrollW: t.scrollWidth, clientW: t.clientWidth, cols: t.querySelectorAll('thead th').length };
  });
})()`);
console.log(JSON.stringify(out, null, 1));
chrome.kill(); server.close();
