#!/usr/bin/env node
/**
 * Статус этапов мобильных стендов — считается по файлам на диске, не по памяти.
 *
 * Зачем: дыра «этап закончился, а следующий не запущен». Правило — в любом чате
 * этапа ПЕРВОЙ командой гнать этот скрипт; если он пишет «СЛЕДУЮЩИЙ ЭТАП: N»,
 * значит этап N надо запускать, а не ждать заказчика.
 *
 * Запуск:
 *   node tools/mobile-stages/status.mjs              — статус этапов + что дальше
 *   node tools/mobile-stages/status.mjs --write      — переписать статусы в stage-queue.md
 *   node tools/mobile-stages/status.mjs --components — подробно по компонентам
 *
 * Код выхода: 0 — все этапы закрыты; 2 — есть незакрытый этап.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const QUEUE = path.join(ROOT, '.ai/mobile-pages/stage-queue.md');
const COMPONENTS = path.join(ROOT, 'components-mobile/components');
const KANBAN =
  process.env.LOCALAPPDATA &&
  path.join(process.env.LOCALAPPDATA, 'DeepSeek Harness/.dsh-kanban.json');

const args = new Set(process.argv.slice(2));
const WRITE = args.has('--write');
const DETAIL = args.has('--components');

/** Имена в очереди ≠ имена папок — только эти исключения. */
const ALIAS = { radio: 'Radio-Button', input: 'Form-Field-Input' };

const folderOf = (name) => {
  const key = name.trim().toLowerCase();
  return (ALIAS[key] || name.trim().replace(/\s+/g, '-')) + '_DS';
};

const standOf = (name) => path.join(COMPONENTS, folderOf(name), 'demo.html');

function readStand(name) {
  const file = standOf(name);
  if (!fs.existsSync(file)) return null;
  const html = fs.readFileSync(file, 'utf8');
  return {
    file,
    size: Buffer.byteLength(html),
    tabs: (html.match(/class="ds-tab/g) || []).length,
    mtime: fs.statSync(file).mtime,
  };
}

/* ---------- очередь этапов ---------- */

const queueText = fs.readFileSync(QUEUE, 'utf8');
const lines = queueText.split('\n');
const stages = [];

for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^\|\s*(\d+)\s*\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|?\s*$/);
  if (!m) continue;
  const [, num, chat, comps, status, check] = m;
  const components = comps
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!components.length) continue; // разделитель/шапка не нужны
  stages.push({
    line: i,
    num: Number(num),
    chat: chat.trim(),
    components,
    declared: status.trim(),
    check: (check || 'demo').trim() || 'demo',
  });
}

const normalize = (s) =>
  /готов/i.test(s) ? 'готово' : /идёт|идет|в работе/i.test(s) ? 'идёт' : 'ждёт';

for (const s of stages) {
  s.found = s.components.filter((c) => readStand(c));
  s.missing = s.components.filter((c) => !readStand(c));
  if (s.check !== 'demo') {
    // проверка ручная (ТЗ, правки CSS, замеры) — статус берём из файла
    s.status = normalize(s.declared);
    s.manual = true;
    continue;
  }
  s.status =
    s.found.length === s.components.length
      ? 'готово'
      : s.found.length
        ? `идёт (${s.found.length} из ${s.components.length})`
        : 'ждёт';
}

/* ---------- доска (канбан) ---------- */

function boardTodo() {
  if (!KANBAN || !fs.existsSync(KANBAN)) return null;
  let board;
  try {
    board = JSON.parse(fs.readFileSync(KANBAN, 'utf8'));
  } catch {
    return null;
  }
  const col = (board.columns || []).find((c) => /выполн/i.test(c.title));
  if (!col) return null;
  return (board.cards || [])
    .filter((c) => c.columnId === col.id)
    .map((c) => ({
      title: c.title,
      needsOwner: /решение владельца|нужно решение/i.test(c.note || ''),
    }));
}

/* ---------- вывод ---------- */

const pad = (s, n) => s + ' '.repeat(Math.max(0, n - String(s).length));
console.log('Очередь этапов мобильных стендов (по файлам, не по памяти)');
console.log('  файл: .ai/mobile-pages/stage-queue.md\n');
console.log('  ' + pad('№', 3) + pad('по файлам', 22) + 'в очереди');
for (const s of stages) {
  const mark =
    s.manual || (s.status === 'готово' && /готов/i.test(s.declared)) || (s.status === 'ждёт' && !/готов/i.test(s.declared))
      ? ' '
      : '!';
  console.log(
    `${mark} ${pad(s.num, 3)}${pad(s.status + (s.manual ? ' (журнал)' : ''), 22)}${s.declared.replace(/\|/g, '/')}`,
  );
}

const stale = stages.filter(
  (s) =>
    !s.manual &&
    ((s.status === 'готово' && !/готов/i.test(s.declared)) ||
      (s.status !== 'готово' && /готов/i.test(s.declared))),
);
if (stale.length) {
  console.log('\n  ! расхождение файла и диска у этапов: ' + stale.map((s) => s.num).join(', '));
}

const next = stages.filter((s) => s.status !== 'готово').sort((a, b) => a.num - b.num)[0];

if (next) {
  const title = next.chat.replace(/^«|»$/g, '');
  console.log(`\nСЛЕДУЮЩИЙ ЭТАП: ${next.num} — «${title}»`);
  if (next.missing.length) console.log(`  не хватает: ${next.missing.join(', ')}`);
  const task = queueText.match(
    new RegExp(`\\*\\*Этап ${next.num}\\*\\*[\\s\\S]*?\`\`\`\\r?\\n([\\s\\S]*?)\`\`\``),
  );
  if (task) console.log('  текст задачи — в stage-queue.md, раздел «Тексты задач по этапам»');
  else console.log('  ⚠ текста задачи для этапа в файле нет — дописать перед запуском');
} else {
  console.log('\nСЛЕДУЮЩИЙ ЭТАП: —');
  console.log('Очередь пройдена: все этапы закрыты файлами на диске.');
  const todo = boardTodo();
  if (todo && todo.length) {
    console.log('\nКарточки на доске в «К выполнению» — из них собирается следующий этап:');
    for (const c of todo) console.log('  - ' + c.title + (c.needsOwner ? '   [нужно решение владельца]' : ''));
  } else if (todo) {
    console.log('На доске «К выполнению» пусто — следующий этап задаёт заказчик.');
  }
}

if (DETAIL) {
  console.log('\nПо компонентам');
  for (const s of stages) {
    console.log(`  Этап ${s.num}`);
    for (const c of s.components) {
      const st = readStand(c);
      console.log(
        '    ' +
          (st ? '✔' : '✖') +
          ' ' +
          pad(c, 18) +
          (st ? `${pad(String(st.size), 8)} вкладок ${pad(String(st.tabs), 3)} ${st.mtime.toLocaleString('ru-RU')}` : 'нет demo.html'),
      );
    }
  }
}

if (WRITE) {
  let changed = 0;
  for (const s of stages) {
    if (s.manual) continue; // ручные статусы не перезаписываем
    const old = lines[s.line];
    const cells = old.split('|');
    // cells: ['', ' N ', ' чат ', ' компоненты ', ' статус ', ' проверка ', '']
    const idx = cells.length - 3;
    const prevNote = (cells[idx].match(/\(([^)]*)\)\s*$/) || [])[1];
    const keep = prevNote && /R\d\d|20\d\d/.test(prevNote) ? ` (${prevNote})` : '';
    const value = ` ${s.status}${keep} `;
    if (cells[idx] !== value) {
      cells[idx] = value;
      lines[s.line] = cells.join('|');
      changed++;
    }
  }
  if (changed) {
    fs.writeFileSync(QUEUE, lines.join('\n'), 'utf8');
    console.log(`\nstage-queue.md: обновлено статусов — ${changed}`);
  } else {
    console.log('\nstage-queue.md: статусы уже совпадают с диском');
  }
}

process.exit(next ? 2 : 0);
