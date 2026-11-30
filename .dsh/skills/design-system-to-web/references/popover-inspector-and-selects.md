# Popover-инспектор «Свойства компонента» + кастомные селекты (реплика Radix Select)

Проверенные рецепты для страницы компонента (iiko-ds-web, `button.html` + `showcase.css`). Всё — чистый HTML/CSS/JS, без фреймворков.

## 1. Выпадающее окно «Свойства компонента»

Клик по чипу внизу превью конструктора → окно-инспектор токенов. В оригинале (figma.site) чип кликабелен (cursor:pointer) но НИЧЕГО не открывает — юзер всё равно хочет окно; структура окна = точная копия инспектора «Вариантов компонента».

ВАЖНО: финальная позиция, принятая юзером, — окно открывается **ВНИЗУ под превью** обычным блочным элементом (раздвигает контент), НЕ overlay-попапом. Промежуточные варианты (absolute по центру; absolute `bottom:76px` над чипом) оба отвергнуты («открывается окно внизу!!! с таким размещением. Не маленький попап как ты сделал»).

### HTML-скелет окна (ПОСЛЕ `.interactive-stage`, внутри левой колонки; не внутри превью!)

```html
<div class="interactive-stage" id="stage">
  <div id="stage-btn-wrap"></div>
  <button class="props-chip" id="props-chip" type="button">Свойства компонента
    <span class="material-icons" aria-hidden="true">expand_more</span></button>
</div>

<div class="props-popover" id="props-popover">   <!-- НЕ absolute: в потоке, под превью -->
  <div class="po-head">
    <div class="po-seg">
      <button class="is-active" data-view="tokens">Tokens</button>
      <button data-view="css">CSS</button>
    </div>
  </div>
  <div class="po-title-row">
    <div class="po-title">COMPONENT INSPECT TOKEN</div>
    <div class="po-label" id="po-label">button / neutral / filled / default</div>
  </div>
  <div class="po-figure">
    <span class="pf-label pf-top">Border</span>
    <span class="pf-label pf-top2">Padding</span>
    <span class="pf-label pf-left">12</span>
    <span class="mini-btn" id="po-mini-btn"><span class="mini-btn__label">Label</span>
      <span class="pf-label pf-label-text">Label × 20</span></span>
    <span class="pf-label pf-right">12</span>
    <span class="pf-label pf-bottom">8</span>
  </div>
  <div id="po-tokens">… LAYOUT / STYLE / COLORS секции (как в инспекторе) …</div>
  <pre class="po-css" id="po-css" style="display:none"></pre>
</div>
```

### Позиционирование (финальное: блочная панель-«раскрывашка» под превью)

```css
.props-popover {
  background: #fff;
  border: 1px solid #e5e7eb;   /* стыкуется с превью: верхняя рамка убрана, низ скруглён */
  border-top: none;
  border-radius: 0 0 12px 12px;
  padding: 16px 24px 24px;
  display: none; text-align: left;
}
.props-popover.is-open { display: block; }
.po-head { display: flex; justify-content: flex-start; margin-bottom: 8px; } /* сегменты СЛЕВА */
.po-title-row { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 10px; }
.po-title { font-size: 11px; font-weight: 600; letter-spacing: .02em; }
.po-label { font-size: 10px; color: var(--muted-fg); font-family: 'Roboto Mono', ui-monospace, Consolas, monospace; }
```

Pitfalls: `top:50%` по центру превью перекрывает кнопку и чип; absolute-плашка 400px «над чипом» — тоже не то. Проверка после правки: `sheet.getBoundingClientRect().top === stage.bottom` и `sheet.width === stage.width` (вся ширина превью-колонки).

### JS

```js
chip.addEventListener('click', e => { e.stopPropagation(); togglePopover(); });
document.addEventListener('click', e => {
  const pop = document.getElementById('props-popover');
  if (pop.classList.contains('is-open') && !pop.contains(e.target)) pop.classList.remove('is-open');
});
// сегменты Tokens/CSS: переключение display у #po-tokens / #po-css
```

Заполнение окна — той же функцией, что и инспектор матрицы (vars/colors из `BTN.colors[style][type][state]`), но значения контролов брать из кастомных селектов (`selVal('style')`), не из `<select>.value`.

## 2. Метки фигуры кнопки (ФИНАЛЬНЫЙ вид, по скриншоту оригинала)

По оригиналу (скрин 19) фигура несёт И капшены свойств, И значения (сверху вниз): **«Border»** → **«Padding»** → вокруг кнопки значения **«12»/«12»** (padding-inline) → у текста кнопки **«Label × 20»** (символ ×, НЕ латинская x) → внизу **«8»** (padding-bottom). Капшены — светлые чипы, значения — те же чипы.

```css
.pf-top  { top: 0;    left: 50%; transform: translateX(-50%); }   /* Border */
.pf-top2 { top: 18px; left: 50%; transform: translateX(-50%); }   /* Padding — ниже Border */
.pf-left { left: 0;  top: 50%; transform: translateY(-50%); }     /* 12 */
.pf-right{ right: 0; top: 50%; transform: translateY(-50%); }     /* 12 */
.pf-bottom { bottom: 0; left: 50%; transform: translateX(-50%); } /* 8 */
.pf-label-text { position: static; background: transparent; padding: 0; margin-left: 6px; font-size: 9px; } /* Label × 20 внутри mini-btn */
```

История правок (чтобы не откатиться): (а) «Label x 20» стоял НА МЕСТЕ нижнего значения → юзер: «Разве не 8 там должно быть?»; (б) «Padding» стоял ВМЕСТО верхнего значения → юзер: «Какой паддинг сверху?? Ты ставишь значения отступов из токенов!». Правильно — обе роли одновременно: капшены Border/Padding СВЕРХУ + значения 12/12/8 вокруг + «Label × 20» (×) у текста.

## 3. Кастомные селекты (реплика Radix Select)

Нативный `<select>` даёт системный dropdown — в оригинале shadcn/Radix Select (белая кнопка + выпадающая панель с опциями и галочкой). Точная разметка из оригинала (Tailwind-классы → значения):

### Триггер

```html
<div class="ds-select" data-sel="style" data-value="neutral">
  <button type="button" class="ds-select__trigger" aria-expanded="false">
    <span class="ds-select__value">Neutral</span>
    <svg class="ds-select__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6"></path></svg>
  </button>
  <div class="ds-select__menu" role="listbox">
    <div class="ds-select__item is-selected" data-value="neutral" role="option">Neutral
      <span class="ds-select__check"><svg width="14" height="14" …><path d="M20 6 9 17l-5-5"></path></svg></span>
    </div>
    …остальные опции…
  </div>
</div>
```

### CSS (значения из оригинала — ВЫВЕРЕНО в браузере 2026-08-19; заменяют старые)

```css
.ds-select { position: relative; }
.ds-select__trigger {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  width: 100%; height: 36px; padding: 0 12px;
  background: var(--muted-2);           /* #F3F3F5 — НЕ белый! */
  border: 1px solid transparent;        /* рамка прозрачная, hover рамку не меняет */
  border-radius: 8px;
  font-family: inherit; font-size: 14px; color: var(--text); cursor: pointer;
  transition: background-color 0.15s ease;
}
.ds-select__chevron { color: #71717a; opacity: .5; flex-shrink: 0; }
.ds-select__menu {
  position: absolute; top: calc(100% + 4px); left: 0; right: 0; min-width: 100%;
  background: #fff; border: 1px solid rgba(0,0,0,.1); border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -2px rgba(0,0,0,.1);  /* tailwind shadow-md, НЕ 0 8px 24px */
  padding: 4px; z-index: 50; display: none;
}
.ds-select__menu.is-open { display: block; }
.ds-select__item {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 6px 32px 6px 8px;   /* pl8 pr32 — место под галочку (было 6 8 6 10) */
  border-radius: 6px; font-size: 14px; cursor: pointer; white-space: nowrap;
}
.ds-select__item:hover { background: #e9ebef; }           /* hover опции */
.ds-select__item.is-selected { background: #e9ebef; }     /* выбранная = ФОН #E9EBEF, вес 400 (не жирная!) */
.ds-select__check { display: none; color: #71717a; }      /* галочка серая, НЕ акцентная */
.ds-select__item.is-selected .ds-select__check { display: inline-flex; }
```

Галочка в разметке — svg **16×16** (в старом сниппете ниже стояло 14 — поправить при копировании). Шеврон/галочка визуально 16px независимо от атрибутов svg.

### JS (состояние в data-атрибутах, чтение через selVal)

```js
function selVal(id) {
  const d = document.querySelector('.ds-select[data-sel="' + id + '"]');
  return d ? d.dataset.value : '';
}
function closeSelects() {
  document.querySelectorAll('.ds-select__menu.is-open').forEach(m => m.classList.remove('is-open'));
  document.querySelectorAll('.ds-select__trigger[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
}
document.querySelectorAll('.ds-select').forEach(sel => {
  sel.querySelector('.ds-select__trigger').addEventListener('click', e => {
    e.stopPropagation();
    const menu = sel.querySelector('.ds-select__menu');
    const open = menu.classList.contains('is-open');
    closeSelects();
    if (!open) { menu.classList.add('is-open'); sel.querySelector('.ds-select__trigger').setAttribute('aria-expanded', 'true'); }
  });
  sel.querySelectorAll('.ds-select__item').forEach(item => {
    item.addEventListener('click', e => {
      e.stopPropagation();
      sel.dataset.value = item.dataset.value;
      sel.querySelector('.ds-select__value').textContent = item.textContent.trim();
      sel.querySelectorAll('.ds-select__item').forEach(i => { i.classList.remove('is-selected'); i.querySelector('.ds-select__check').style.display = 'none'; });
      item.classList.add('is-selected'); item.querySelector('.ds-select__check').style.display = 'inline-flex';
      closeSelects();
      renderStage();  // перерисовать превью
    });
  });
});
document.addEventListener('click', closeSelects);
```

ВНИМАНИЕ (правило точечности): селекты менять ТОЛЬКО когда юзер явно про них. Когда он жалуется на чип «Свойства компонента» — чинить чип/окно, не трогая селекты (за самоуправство — жёсткий выговор «Зачем ты полез в селекты?»).
