#!/usr/bin/env node
// ds-queue — управление очередью моста local.mob-queue-bridge.
// Правила: .ai/approved — единственный вход; .ai/sent — взятые ТЗ; .ai/done — отчёты.
// Слот освобождает только отчёт с ТЕМ ЖЕ именем, что ТЗ в .ai/sent.
// Использование:
//   node tools/ds-queue.mjs status
//   node tools/ds-queue.mjs batch "Button" "Checkbox" … [--dry]
//   node tools/ds-queue.mjs finish <имя-задачи> [--from .ai/done/другой.md]
//   node tools/ds-queue.mjs park            # убрать всё лишнее из approved в stale

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const ai = path.join(root, ".ai");
const p = (...s) => path.join(ai, ...s);

const readDir = (d) => {
  try { return fs.readdirSync(d).filter((f) => f.toLowerCase().endsWith(".md") && !f.startsWith("_")); }
  catch { return []; }
};
const approved = () => readDir(p("approved"));
const sent = () => readDir(p("sent"));
const done = () => readDir(p("done"));
const busyList = () => { const d = new Set(done()); return sent().filter((f) => !d.has(f)); };
const cfg = () => {
  try {
    const s = fs.readFileSync(path.join(root, "..", ".vscode", "settings.json"), "utf8");
    const max = /"mobQueue\.maxParallel"\s*:\s*(\d+)/.exec(s);
    const auto = /"mobQueue\.autoOpen"\s*:\s*(true|false)/.exec(s);
    return { maxParallel: max ? Number(max[1]) : "?", autoOpen: auto ? auto[1] : "?" };
  } catch { return { maxParallel: "?", autoOpen: "?" }; }
};

function status() {
  const c = cfg(), b = busyList();
  console.log("mobQueue: maxParallel =", c.maxParallel, "· autoOpen =", c.autoOpen);
  console.log("approved:", approved().join(", ") || "пусто");
  console.log("sent без done (занимают слот):", b.join(", ") || "нет", `(${b.length}/${c.maxParallel})`);
  console.log("вердикт:", b.length >= Number(c.maxParallel) ? "очередь стоит — следующий не запустится" : "очередь свободна — следующее ТЗ запустится");
}

function batch(names, dry) {
  const extra = approved();
  if (extra.length) {
    console.error("ОТКАЗ: в .ai/approved уже лежит:", extra.join(", "));
    console.error("Сначала `node tools/ds-queue.mjs park` — иначе мост запустит вместе со старыми.");
    process.exit(1);
  }
  const now = Date.now();
  names.forEach((name, i) => {
    const slug = name.trim();
    const file = path.join(p("approved"), `${String(i + 1).padStart(2, "0")}-${slug.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, "-")}-page.md`);
    const body = `# Задача: страница компонента ${slug} (веб)\n\nОдин компонент — одна задача — один чат. Вход моста.\n\n- Репозиторий: ${root}, только веб.\n- **Работать только в \`components-web\`.** \`components-mobile/**\`, демо-стенды и Figma — не трогать: мобильные страницы ведутся отдельным процессом.\n- Процесс: \`.ai/process-component-page.md\` — прочитать целиком и выполнить (источники, внешние источники HSE, разделы, запреты, §9 проверка, §14 чек-лист).\n- **Отчёт: \`.ai/done/${path.basename(file)}\`** — имя отчёта ОБЯЗАНО совпадать с именем этого ТЗ, иначе мост не освободит слот.\n- Ничего не выдумывать; дизайн-систему не править; в git ничего не публиковать.\n`;
    if (dry) { console.log("[dry]", path.basename(file)); return; }
    fs.writeFileSync(file, body, "utf8");
    const t = new Date(now - i * 60000); // первый — самый новый, мост берёт от нового к старому
    fs.utimesSync(file, t, t);
  });
  if (!dry) console.log("поставлено в очередь:", names.join(" → "));
}

function park() {
  const target = p("stale");
  fs.mkdirSync(target, { recursive: true });
  const files = approved();
  if (!files.length) return console.log("approved пуст — нечего убирать");
  for (const f of files) fs.renameSync(path.join(p("approved"), f), path.join(target, f));
  console.log("в stale:", files.join(", "));
}

function finish(task, from) {
  const extra = approved();
  if (extra.length) {
    console.error("ОТКАЗ: в .ai/approved ещё лежит:", extra.join(", "));
    console.error("Освобождение слота запустит их все. Сначала `park`.");
    process.exit(1);
  }
  const srcName = from ? path.basename(from) : task;
  const src = path.join(p("done"), srcName);
  if (!fs.existsSync(src)) { console.error("нет отчёта:", src); process.exit(1); }
  const dst = path.join(p("done"), task.endsWith(".md") ? task : task + ".md");
  fs.copyFileSync(src, dst);
  console.log("отчёт под именем задачи:", path.basename(dst));
  status();
}

const [, , cmd, ...rest] = process.argv;
if (cmd === "status") status();
else if (cmd === "park") park();
else if (cmd === "batch") batch(rest.filter((x) => !x.startsWith("--")), rest.includes("--dry"));
else if (cmd === "finish") finish(rest[0], rest[rest.indexOf("--from") + 1] && rest.includes("--from") ? rest[rest.indexOf("--from") + 1] : null);
else console.log("команды: status | batch <имена…> [--dry] | finish <имя-задачи> [--from отчёт.md] | park");
