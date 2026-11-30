'use strict';
/* Сверка всех мобильных стендов с их генераторами.

   Находит tools/stands/gen-*.js и запускает каждый с --check.
   Ничего не пишет; код выхода 1, если хоть один стенд разошёлся с генератором
   или у генератора не сошлись якоря.

   node tools/stands/check-all.js
*/
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const here = __dirname;
const generators = fs.readdirSync(here)
  .filter((f) => /^gen-.+\.js$/.test(f))
  .sort();

if (generators.length === 0) {
  console.error('[stand] нет генераторов gen-*.js');
  process.exit(1);
}

let failed = 0;
for (const file of generators) {
  const r = spawnSync(process.execPath, [path.join(here, file), '--check'], { stdio: 'inherit' });
  if (r.status !== 0) {
    failed++;
    console.error(`[stand] ${file}: не сошлось (код ${r.status === null ? 'нет процесса' : r.status})`);
  }
}

if (failed > 0) {
  console.error(`[stand] проверка не пройдена: ${failed} из ${generators.length}`);
  process.exit(1);
}
console.log(`[stand] все стенды совпадают с генераторами: ${generators.length}`);
