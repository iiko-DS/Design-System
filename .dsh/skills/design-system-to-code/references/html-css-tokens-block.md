# Блок HTML | CSS | Tokens под превью (v=25–v=76, iiko-ds-web button.html)

Заменил чип «Свойства компонента» + окно-инспектор (v=12–20). Решение юзера:
«Может свойства компонента сразу показывать и сделать html css token вкладками? Вкладками как тут по
оформлению. И код можно копировать через иконку копирования».

## Структура (актуально, v=76)

```
<preview: .interactive-stage>                  ← без чипа, полная высота
<.cc-title>Свойства компонента</.cc-title>     ← 13px/600 muted, margin: 12px 16px 0
<.component-code>                              ← border #E5E7EB, radius 10px, margin: 8px 16px 0
  .cc-head                                     ← flex, justify-between, padding 10px 16px, border-b
    .cc-tabs (капсула #F3F4F6, p 4px, radius 8)
      [HTML] [CSS] [Tokens]                    ← 12px/500, активная: bg #FFF, shadow 0 1px 2px
                                               ← В cc-head БОЛЬШЕ НИЧЕГО (v=74)
  .po-title-row                                ← px-6 py-4 border-b bg rgba(249,250,251,.5)
    .po-title-wrap                             ← display:flex; align-items:center; gap:8px (v=74)
      .po-title (id=po-title)                  ← ЗАГОЛОВОК = НАЗВАНИЕ ВКЛАДКИ: HTML/CSS/Tokens
      #cc-copy (lucide-copy 14px, title="Copy code")  ← ПЕРЕНЕСЁН СЮДА, сразу после заголовка (v=74)
    .po-label (id=po-label)                    ← подпись: button / SIZE / style / type / state
  .cc-panel#cc-html   (активна по умолчанию)   ← разметка, renderHtml
  .cc-panel#cc-css                             ← CSS-код, renderCss
  .cc-panel#cc-tokens                          ← фигура + Layout/Style/Colors
```

- «Interactive Preview» под превью УБРАН (v=27).
- **Иконка копирования — в строке заголовка ПОСЛЕ заголовка** (v=74, юзер: «иконку копировать
  перенести со строчки вкладок на строчку заголовка и ставить после заголовка»); в строке вкладок
  остаются только табы. Обёртка `.po-title-wrap` (была в CSS без использования, gap 2px → 8px).
- **Иконка видна на ВСЕХ вкладках, включая Tokens (v=75)** — раньше скрывалась
  (`display:none`, «кода нет»); теперь копирует `collectTokensText('cc-tokens')` (Layout/Style/Colors
  строками). На HTML копирует lastHtmlLines, на CSS — lastCssLines.
- **Colors — строки как Layout/Style, НЕ свотчи (v=76)**: два `.insp-row` —
  `background: var(--ds-color-…, #HEX);` и `color: var(--ds-color-…, #HEX);`
  (id po-cbg-v/po-ctl-v; свотчи `.insp-sub`/`.insp-swatch` удалены).
- Копирование БЕЗ номеров строк: брать `target.querySelector('.po-css__code').textContent`, не весь блок.
- Всё живо: renderStage() → #cc-html (renderHtml) + updateCodePanels() → #cc-css (renderCss) + Tokens (подпись/фигура/секции). Селекты/sвитчи справа не трогают.

## renderHtml — подсветка HTML с плейсхолдерами (НЕ ломать вставленные span)

Прямые последовательные regex-замены ломают сами себя: после вставки `<span class="c-tag">` следующий
regex атрибутов `([\w-]+)="([^"]*)"` подсвечивает `class="c-tag"` внутри вставленного span (двойная
подсветка). Правильный порядок:

```js
function renderHtml(lines) {
  var nums = lines.map(function (_, i) { return '<span>' + (i + 1) + '</span>'; }).join('');
  var code = lines.map(function (line) {
    var esc = line.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    var parts = [];
    // 1) атрибуты → плейсхолдеры
    esc = esc.replace(/([\w-]+)="([^"]*)"/g, function (m, a, v) {
      parts.push('<span class="c-attr">' + a + '</span>="<span class="c-str">' + v + '</span>"');
      return '\u0001' + (parts.length - 1) + '\u0002';
    });
    // 2) теги и закрывающие скобки
    esc = esc.replace(/&lt;(\/?)([\w-]+)/g, '<span class="c-tag">&lt;$1$2</span>');
    esc = esc.replace(/(&gt;)/g, '<span class="c-tag">&gt;</span>');
    // 3) восстановить атрибуты
    esc = esc.replace(/\u0001(\d+)\u0002/g, function (m, i) { return parts[+i]; });
    return '<div>' + esc + '</div>';
  }).join('');
  return '<div class="po-css__row"><div class="po-css__nums">' + nums + '</div><div class="po-css__code">' + code + '</div></div>';
}
```

Цвета HTML-подсветки: теги #2563EB, атрибуты #9333EA, значения #16A34A, номера строк gray-300 #D1D5DB
(классы `.po-css__nums/.po-css__code` переиспользуются из CSS-вкладки).

## Урок понимания (раздражение юзера)

- «Заголовок в точности повторяет название вкладки!» = ТЗ: заголовок ДОЛЖЕН быть названием вкладки
  (HTML → «HTML»), НЕ жалоба. Я удалил заголовок → «Что ты творишь и делаешь то что тебя не просят!».
- «Без COMPONENT INSPECT!!!» = убрать префикс, оставить только название вкладки.
- Минимальная БУКВАЛЬНАЯ интерпретация; не удалять элементы, не изобретать формат, при сомнении —
  короткий вопрос до правки.
