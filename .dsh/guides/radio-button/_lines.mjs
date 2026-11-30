import fs from "node:fs";
const src = fs.readFileSync(".dsh/guides/radio-button/probe.mjs","utf8");
const m = src.match(/const EXPR = `([\s\S]*?)`;/);
const lines = m[1].split("\n");
lines.forEach((l,i)=>console.log((i+1)+": "+l.slice(0,120)));
