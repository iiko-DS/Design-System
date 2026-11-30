'use strict';
/* Генератор мобильного стенда Button toggle (R49).

   Тонкая обёртка: вся сборка — в tools/stands/stand.js, данные — в config/button-toggle.js.

   node tools/stands/gen-toggle-mob.js           — пересобрать стенд
   node tools/stands/gen-toggle-mob.js --check   — только сверить, без записи
*/
const { build } = require('./stand');
build(require('./config/button-toggle'));
