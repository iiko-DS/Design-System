'use strict';
/* Генератор мобильного стенда Button (семейство, R49).

   Тонкая обёртка: вся сборка — в tools/stands/stand.js, данные — в config/button.js.

   node tools/stands/gen-button-mob.js           — пересобрать стенд
   node tools/stands/gen-button-mob.js --check   — только сверить, без записи
*/
const { build } = require('./stand');
build(require('./config/button'));
