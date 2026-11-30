// Шаблон плагина: создаёт страницу с отчётом (текстовый фрейм в автолейауте).
// Скопировать, заменить ROWS на своё содержимое, упаковать вместе с manifest.json
// (имя файла code.js, id в manifest.json уникальный) → юзер: Plugins → Development →
// Import plugin from manifest… → запуск в открытом файле. Плагин добавляет страницу
// в ТЕКУЩИЙ файл (отдельные файлы создавать не может).

const ACCENT = { r: 0.267, g: 0.541, b: 1.0 };    // #448AFF
const TEXT_MAIN = { r: 0.2, g: 0.2, b: 0.2 };     // #333333
const TEXT_META = { r: 0.38, g: 0.38, b: 0.38 };   // #616161
const WARN = { r: 0.918, g: 0.471, b: 0.024 };     // #EA7806
const OK = { r: 0.078, g: 0.706, b: 0.337 };       // #14B456

// [тип, текст]: h1 / h3 / body / meta / warn / ok
const ROWS = [
  ['h1', 'Заголовок отчёта'],
  ['meta', 'Дата • Источник • Компонент'],
  ['h3', '1. Раздел'],
  ['body', '• Строка с фактом'],
  ['ok', '✅ Хорошая новость'],
  ['warn', '1. [Приоритет] Замечание'],
];

async function main() {
  const page = figma.createPage();
  page.name = 'Отчёт ' + new Date().toLocaleDateString('ru-RU');
  figma.root.appendChild(page);
  figma.currentPage = page;

  const frame = figma.createFrame();
  frame.name = 'Отчёт';
  frame.layoutMode = 'VERTICAL';
  frame.primaryAxisSizingMode = 'AUTO';
  frame.counterAxisSizingMode = 'AUTO';
  frame.itemSpacing = 6;
  frame.paddingLeft = 32;
  frame.paddingRight = 32;
  frame.paddingTop = 32;
  frame.paddingBottom = 32;
  frame.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
  frame.cornerRadius = 16;
  page.appendChild(frame);

  await figma.loadFontAsync({ family: 'Roboto', style: 'Regular' });
  await figma.loadFontAsync({ family: 'Roboto', style: 'Medium' });

  for (const [kind, text] of ROWS) {
    const t = figma.createText();
    t.characters = text;
    t.layoutAlign = 'STRETCH';
    t.textAutoResize = 'HEIGHT';
    switch (kind) {
      case 'h1':
        t.fontSize = 24; t.fontName = { family: 'Roboto', style: 'Medium' }; t.fills = [{ type: 'SOLID', color: ACCENT }];
        frame.itemSpacing = 10; break;
      case 'h3':
        t.fontSize = 16; t.fontName = { family: 'Roboto', style: 'Medium' }; t.fills = [{ type: 'SOLID', color: TEXT_MAIN }];
        frame.itemSpacing = 10; break;
      case 'meta':
        t.fontSize = 13; t.fontName = { family: 'Roboto', style: 'Regular' }; t.fills = [{ type: 'SOLID', color: TEXT_META }]; break;
      case 'warn':
        t.fontSize = 14; t.fontName = { family: 'Roboto', style: 'Regular' }; t.fills = [{ type: 'SOLID', color: WARN }]; break;
      case 'ok':
        t.fontSize = 14; t.fontName = { family: 'Roboto', style: 'Regular' }; t.fills = [{ type: 'SOLID', color: OK }]; break;
      default:
        t.fontSize = 14; t.fontName = { family: 'Roboto', style: 'Regular' }; t.fills = [{ type: 'SOLID', color: TEXT_MAIN }]; break;
    }
    frame.appendChild(t);
  }

  frame.resize(840, frame.height);
  figma.currentPage.selection = [frame];
  figma.viewport.scrollAndZoomIntoView(frame);
  figma.notify('Страница с отчётом создана ✅');
}

main().catch((e) => {
  figma.notify('Ошибка: ' + e.message, { error: true });
  console.error(e);
});
