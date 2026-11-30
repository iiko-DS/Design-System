'use strict';
/* Генератор мобильного стенда Checkbox (R49).

   Тонкая обёртка: вся сборка — в tools/stands/stand.js, данные — в config/checkbox.js.

   node tools/stands/gen-checkbox-mob.js           — пересобрать стенд
   node tools/stands/gen-checkbox-mob.js --check   — только сверить, без записи
*/
const { build } = require('./stand');
build(require('./config/checkbox'));
