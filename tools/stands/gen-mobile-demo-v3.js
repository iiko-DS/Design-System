// Генератор мобильного демо-стенда семейства Button:
// один файл components-mobile/components/Button_DS/demo.html.
// Вкладки: Button / Button group / FAB / Bottom action bar / Desktop / Mobile.
// Последняя вкладка — содержимое прежней prototypes/button-modes.html
// (сравнение режимов + таблица замеров из браузера).
const fs = require('fs');
const path = require('path');
const { REPO, emit } = require('./lib');
const CHECK = process.argv.includes('--check');

const ROOT = path.join(REPO, 'components-mobile/components/Button_DS');

const STYLES = ['neutral', 'accent', 'positive', 'warning', 'negative'];
const TYPES = ['filled', 'outlined', 'text'];
const STYLE_CAP = { neutral: 'Neutral', accent: 'Accent', positive: 'Positive', warning: 'Warning', negative: 'Negative' };
const TYPE_CAP = { filled: 'Filled', outlined: 'Outlined', text: 'Text' };

const icon = (name, sizeClass) => `<span class="ds-icon-size ds-icon-size--${sizeClass}"><span class="material-icons">${name}</span></span>`;
const ic5 = (name) => `<span class="ds-btn__icon">${icon(name, '5x')}</span>`;

function btn(style, type, st, { left = true, right = true, label = 'Button' } = {}) {
  const cls = `ds-btn ds-btn--m ds-btn--${style} ds-btn--${type}`;
  const body = `${left ? ic5('add') : ''}<span class="ds-btn__label">${label}</span>${right ? ic5('add') : ''}`;
  const el = `<button type="button" class="${cls}">${body}</button>`;
  if (st === 'hover') return `<span class="st-hover">${el}</span>`;
  if (st === 'press') return `<span class="st-press">${el}</span>`;
  return el;
}

const FROZEN_CSS = `
  /* замороженные состояния — стендовыми классами st-hover/st-press (в ДС :hover/:active) */
  .st-hover .ds-btn--accent.ds-btn--filled { background: var(--ds-color-button-accent-hover); }
  .st-hover .ds-btn--accent.ds-btn--outlined,
  .st-hover .ds-btn--accent.ds-btn--text { background: var(--ds-color-button-accent-lite-hover); }
  .st-press .ds-btn--accent.ds-btn--filled { background: var(--ds-color-button-accent-press); }
  .st-press .ds-btn--accent.ds-btn--outlined,
  .st-press .ds-btn--accent.ds-btn--text { background: var(--ds-color-button-accent-lite-press); }

  .st-hover .ds-btn--neutral.ds-btn--filled,
  .st-hover .ds-btn--neutral.ds-btn--outlined,
  .st-hover .ds-btn--neutral.ds-btn--text { background: var(--ds-color-button-neutral-hover); }
  .st-press .ds-btn--neutral.ds-btn--filled,
  .st-press .ds-btn--neutral.ds-btn--outlined,
  .st-press .ds-btn--neutral.ds-btn--text { background: var(--ds-color-button-neutral-press); }

  .st-hover .ds-btn--positive.ds-btn--filled { background: var(--ds-color-button-positive-hover); }
  .st-hover .ds-btn--positive.ds-btn--outlined,
  .st-hover .ds-btn--positive.ds-btn--text { background: var(--ds-color-button-positive-lite-hover); }
  .st-press .ds-btn--positive.ds-btn--filled { background: var(--ds-color-button-positive-press); }
  .st-press .ds-btn--positive.ds-btn--outlined,
  .st-press .ds-btn--positive.ds-btn--text { background: var(--ds-color-button-positive-lite-press); }

  .st-hover .ds-btn--warning.ds-btn--filled { background: var(--ds-color-button-warning-hover); }
  .st-hover .ds-btn--warning.ds-btn--outlined,
  .st-hover .ds-btn--warning.ds-btn--text { background: var(--ds-color-button-warning-lite-hover); }
  .st-press .ds-btn--warning.ds-btn--filled { background: var(--ds-color-button-warning-press); }
  .st-press .ds-btn--warning.ds-btn--outlined,
  .st-press .ds-btn--warning.ds-btn--text { background: var(--ds-color-button-warning-lite-press); }

  .st-hover .ds-btn--negative.ds-btn--filled { background: var(--ds-color-button-negative-hover); }
  .st-hover .ds-btn--negative.ds-btn--outlined,
  .st-hover .ds-btn--negative.ds-btn--text { background: var(--ds-color-button-negative-lite-hover); }
  .st-press .ds-btn--negative.ds-btn--filled { background: var(--ds-color-button-negative-press); }
  .st-press .ds-btn--negative.ds-btn--outlined,
  .st-press .ds-btn--negative.ds-btn--text { background: var(--ds-color-button-negative-lite-press); }

  .st-hover .ds-fab--neutral { background: var(--ds-color-button-neutral-hover); }
  .st-press .ds-fab--neutral { background: var(--ds-color-button-neutral-press); }
  .st-hover .ds-fab--accent { background: var(--ds-color-button-accent-hover); }
  .st-press .ds-fab--accent { background: var(--ds-color-button-accent-press); }
  .st-hover .ds-fab--positive { background: var(--ds-color-button-positive-hover); }
  .st-press .ds-fab--positive { background: var(--ds-color-button-positive-press); }
  .st-hover .ds-fab--warning { background: var(--ds-color-button-warning-hover); }
  .st-press .ds-fab--warning { background: var(--ds-color-button-warning-press); }
  .st-hover .ds-fab--negative { background: var(--ds-color-button-negative-hover); }
  .st-press .ds-fab--negative { background: var(--ds-color-button-negative-press); }
`;

const CHROME_CSS = `
  /* каркас демо-стенда — как у веб-стендов ДС */
  html, body { margin: 0; background: #fff; font-family: var(--ds-font-family, Roboto, sans-serif); color: var(--ds-color-text-primary, #333); }
  .demo-bar { display: flex; align-items: center; gap: 8px; padding: 10px 16px; border-bottom: 1px solid var(--ds-color-stroke-default, #e0e0e0); font-size: 13px; }
  .demo-bar__title { font-weight: 500; margin-right: 8px; }
  .view { padding: 24px; }
  .view .ds-tabs { margin-bottom: 24px; }
  .panel { width: fit-content; max-width: 1920px; box-sizing: border-box; padding: 32px; border: 1px solid var(--ds-color-stroke-default, #e0e0e0); background: #fff; }
  .snap-sect { margin: 0 0 40px; }
  .snap-sect:last-child { margin-bottom: 0; }
  .snap-sect__title { font-weight: 500; margin: 0 0 12px; }
  .snap-cap { font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); margin: 0; }
  .snap-note { font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); margin: 16px 0 0; max-width: 760px; }
  .snap-grid { display: grid; grid-template-columns: max-content max-content max-content max-content; column-gap: 24px; row-gap: 16px; align-items: center; justify-items: start; }
  .snap-style { grid-column: 1 / -1; margin-top: 8px; font-size: 12px; line-height: 16px; font-weight: 500; color: var(--ds-color-text-primary, #333); }
  .snap-live-row { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
  .snap-frame { width: 375px; box-sizing: border-box; padding: 16px; border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: var(--ds-radius-2x); background: #fff; }
  .snap-groups { display: flex; gap: 64px; align-items: flex-start; flex-wrap: wrap; }
  .snap-groups > div { display: flex; flex-direction: column; gap: 12px; }
  .snap-groups .ds-btn-group { width: fit-content; }
  .snap-groups .snap-frame .ds-btn-group { width: 100%; }
  .snap-fab-grid { display: grid; grid-template-columns: max-content repeat(5, max-content); column-gap: 24px; row-gap: 16px; align-items: center; justify-items: center; }
  .snap-fab-grid .snap-cap { justify-self: center; }
  .snap-fab-box { position: relative; display: inline-flex; }
  .snap-spinner { position: absolute; inset: 0; margin: auto; box-sizing: border-box; width: 24px; height: 24px; border-radius: 50%; border: 2px solid var(--ds-color-button-neutral-disable, #EBEBEB); border-top-color: var(--ds-color-button-accent-default, #448AFF); animation: snap-spin .9s linear infinite; pointer-events: none; }
  @keyframes snap-spin { to { transform: rotate(360deg); } }
  .snap-bar-frame { width: 375px; border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: var(--ds-radius-2x); overflow: hidden; background: var(--ds-color-surface-default-variant, #F8F9FC); }
  .snap-bar-content { height: 96px; padding: 16px; box-sizing: border-box; font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }

  /* вкладка «Desktop / Mobile» (перенесена из prototypes/button-modes.html) */
  .modes-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .modes-panel { border: 1px dashed var(--ds-color-stroke-default, #e0e0e0); border-radius: var(--ds-radius-2x); padding: 12px; box-sizing: border-box; }
  .modes-panel__tag { font-size: 12px; line-height: 16px; font-weight: 500; color: var(--ds-color-text-secondary, #616161); margin-bottom: 8px; }
  .mcard { background: #fff; border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: var(--ds-radius-3x); padding: 16px; box-sizing: border-box; }
  .mcard + .mcard { margin-top: 16px; }
  .mcard h3 { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--ds-color-text-secondary, #616161); margin: 16px 0 8px; }
  .mcard h3:first-of-type { margin-top: 0; }
  .mrow { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .modes-measure { border-collapse: collapse; width: 100%; font-size: 12px; line-height: 16px; margin: 0 0 8px; }
  .modes-measure th, .modes-measure td { border: 1px solid var(--ds-color-stroke-default, #e0e0e0); padding: 6px 10px; text-align: left; white-space: nowrap; }
  .modes-measure td { white-space: normal; }
  .modes-measure thead th { background: #fafafa; font-weight: 500; text-align: center; }
  .modes-measure thead th[rowspan] { text-align: left; background: #fafafa; }
  .modes-measure thead tr.grp th { background: var(--ds-color-surface-default-variant, #F8F9FC); font-weight: 500; }
  .modes-measure tbody th { background: #fafafa; font-weight: 500; color: var(--ds-color-text-secondary, #616161); text-align: left; position: sticky; left: 0; }
  .modes-measure tbody tr:nth-child(even) td { background: #fdfdfd; }
  .modes-measure td { text-align: center; }
  .modes-measure td.col-mobile { background: var(--ds-color-surface-default-variant, #F8F9FC); }
  .modes-measure tbody tr:nth-child(even) td.col-mobile { background: #f1f4fa; }
  .modes-measure .ok { color: var(--ds-color-button-positive-press, #0F852C); font-weight: 500; }
  .modes-measure .warn { color: var(--ds-color-button-warning-press, #EA7806); font-weight: 500; }
  .modes-measure .tok { display: block; font-size: 10px; line-height: 12px; color: var(--ds-color-text-disable, #9E9E9E); white-space: nowrap; }
  .modes-measure .badge-note { display: block; font-size: 10px; line-height: 12px; color: var(--ds-color-text-disable, #9E9E9E); font-weight: 400; }
  .modes-summary { font-size: 13px; line-height: 20px; margin: 0; }
  .modes-summary b { font-weight: 500; }
  .modes-scroll { overflow-x: auto; max-width: 100%; }

  /* вкладка Button: Loading, контраст, кейсы */
  .snap-spin-box { position: relative; display: inline-flex; }
  .snap-spin-box .snap-spinner { position: absolute; inset: 0; margin: auto; }
  .snap-contrast { font-size: 12px; line-height: 18px; color: var(--ds-color-text-secondary, #616161); margin: 16px 0 0; max-width: 820px; }
  .snap-cases { display: flex; flex-direction: column; gap: 24px; }
  .snap-case { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
  .snap-case__title { font-weight: 500; margin: 0; }
  .snap-case__note { margin: 0; }
  /* косяк ДС: .ds-btn и .ds-btn__label — white-space: nowrap, перенос подписи невозможен;
     кейс показываем стендовым сбросом (журнал №297) */
  .snap-long { width: 260px; }
  .snap-long .ds-btn { width: 100%; height: auto; white-space: normal; }
  .snap-long .ds-btn__label { white-space: normal; text-align: center; }
  .snap-gap4 { display: inline-flex; gap: 4px; }

  /* сравнение FAB / Bottom action bar с десктопными заменами */
  .cmp { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
  .cmp__card { border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: var(--ds-radius-2x); padding: 16px; box-sizing: border-box; }
  .cmp__cap { font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); margin: 0 0 12px; }
  .cmp__cap--gap { margin: 20px 0 12px; }
  .cmp__card .snap-bar-frame { width: 100%; }

  /* ссылки в шапке стенда */
  .demo-bar a { color: var(--ds-color-text-ui-link, #448AFF); text-decoration: none; }
  .demo-bar a:hover { text-decoration: underline; }
`;

function head(extraCss) {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Button (семейство) — мобильный демо стенд</title>
<!--
  Демо стенд мобильного семейства Button. Папка: DS/components-mobile/components/Button_DS/.
  Один файл и один css на семейство — как у веб-компонента (components-web/components/Button_DS).
  Вкладки: Button / Button group / FAB / Bottom action bar / Desktop / Mobile.

  Источник — Figma «Iiko Web DS (New)» (REST, depth 3–4):
    Button_mob 61827:103096 (51), Button group_mob 61837:4995,
    FAB_mob 61832:103569 (17), Bottom action bar_mob 61832:103610 (10).
  Мобильные значения живут в button-mobile.css и modes.css; разметка та же, что на десктопе:
  режим включается атрибутом data-mode (на вкладках — на панели, чтобы показать Desktop и Mobile рядом).
  Button M: 133×44, pad 16/12, gap 8, radius 8, иконка 20; кегль подписи 14/20 (Body S).
  FAB: 56×56, иконка 24, radius 16, паддинги 16; тень — из Figma, токенов FAB/* нет (№295).
  Bar: 375×90 / 375×142, pad 16 / 12 / 16 / 34, gap 8 (safe area 34).
  Loading у Button/FAB — стендовая обвязка: состояния Loading в css ДС нет (№40).
  Вкладка «Desktop / Mobile» перенесена из prototypes/button-modes.html: показывает оба режима рядом
  и снимает таблицу замеров из браузера (в Figma режим глобальный, два варианта рядом не показать).
-->
<link rel="stylesheet" href="../../../components-web/font.css">
<link rel="stylesheet" href="../../../components-web/tokens.css">
<link rel="stylesheet" href="../../modes.css">
<link rel="stylesheet" href="../index.css">
<link rel="stylesheet" href="../../../components-web/components/index.css">
<link rel="stylesheet" href="../../../components-web/fixes.css">
<link rel="stylesheet" href="../../../icons/icons.css">
<script src="../../../icons/icons.js" defer></script>
<style>${CHROME_CSS}${FROZEN_CSS}${extraCss || ''}</style>
</head>
<body>
`;
}

// ── вкладка Button ────────────────────────────────────────────────
function panelButton() {
  const rows = [];
  rows.push(`        <span class="snap-cap"></span><span class="snap-cap">Default</span><span class="snap-cap">Hover</span><span class="snap-cap">Press</span>`);
  for (const s of STYLES) {
    rows.push(`        <div class="snap-style">${STYLE_CAP[s]}</div>`);
    for (const t of TYPES) {
      rows.push(`        <span class="snap-cap">${TYPE_CAP[t]}</span>`);
      rows.push(`        ${btn(s, t, 'default')}`);
      rows.push(`        ${btn(s, t, 'hover')}`);
      rows.push(`        ${btn(s, t, 'press')}`);
    }
  }
  rows.push(`        <div class="snap-style">Disable</div>`);
  for (const t of TYPES) {
    const ic = t === 'text' ? '' : ic5('add');
    rows.push(`        <span class="snap-cap">${TYPE_CAP[t]}</span>`);
    rows.push(`        <button type="button" class="ds-btn ds-btn--m ds-btn--${t}" disabled>${ic}<span class="ds-btn__label">Button</span>${ic}</button>`);
    rows.push('        <span></span><span></span>');
  }
  return `<div class="panel" data-vpanel="button" data-mode="mobile" role="tabpanel">
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Матрица M: 5 стилей × 3 типа × Default/Hover/Press + Disable (44 px)</div>
      <div class="snap-grid">
${rows.join('\n')}
      </div>
      <p class="snap-note">Button_mob (61827:103096) — 51 вариант: Style Neutral/Accent/Positive/Warning/Negative ×
      Type Filled/Outlined/Text × State Default/Hover/Press (45) + Style=Disable × Type × State Disable/Loading (6).
      На стенде показаны 45 + 3 Disable; Loading (3) — отдельным блоком ниже, состояния Loading в css ДС нет (журнал №40).</p>
      <p class="snap-contrast">Контраст заливок: Neutral 12.63 · Accent 3.32 · Positive 2.73 · Warning 1.88 · Negative 3.19
      при норме AA 4.5 — решение по базовым токенам, не про мобильный слой.</p>
    </div>

    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Иконки (слот Element left / Element right — Icon size 20)</div>
      <div class="snap-live-row">
        ${btn('accent', 'filled', 'default', { left: true, right: false, label: 'Добавить' })}
        ${btn('neutral', 'outlined', 'default', { left: true, right: true, label: 'Далее' })}
        ${btn('neutral', 'text', 'default', { left: false, right: true, label: 'Перейти' })}
        ${btn('negative', 'outlined', 'default', { left: true, right: false, label: 'Удалить' })}
      </div>
      <p class="snap-note">Иконка — 20 px внутри кнопки M (десктоп и мобиле одинаково), тач-зона 48×48 добавляется
      невидимым слоем <code>::after</code> из button-mobile.css.</p>
    </div>

    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Длинная подпись</div>
      <div class="snap-live-row">
        ${btn('accent', 'filled', 'default', { left: false, right: false, label: 'Сохранить и перейти к следующему шагу' })}
        ${btn('neutral', 'outlined', 'default', { left: false, right: false, label: 'Отменить изменения и вернуться к списку' })}
      </div>
    </div>

    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Full width (375)</div>
      <div class="snap-frame">
        <button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled ds-btn--full-width"><span class="ds-btn__label">Сохранить</span></button>
        <div style="height:8px"></div>
        <button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined ds-btn--full-width"><span class="ds-btn__label">Отмена</span></button>
      </div>
    </div>

    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Loading — Style=Disable, State=Loading (3 варианта)</div>
      <div class="snap-live-row">
        <span class="snap-spin-box"><button type="button" class="ds-btn ds-btn--m ds-btn--filled" disabled><span class="ds-btn__label">Button</span></button><span class="snap-spinner"></span></span>
        <span class="snap-spin-box"><button type="button" class="ds-btn ds-btn--m ds-btn--outlined" disabled><span class="ds-btn__label">Button</span></button><span class="snap-spinner"></span></span>
        <span class="snap-spin-box"><button type="button" class="ds-btn ds-btn--m ds-btn--text" disabled><span class="ds-btn__label">Button</span></button><span class="snap-spinner"></span></span>
      </div>
      <p class="snap-note">В Figma Loading есть у всех трёх типов (Style=Disable): иконки скрыты, по центру — спиннер
      (mat-progress-circular). В css ДС состояния Loading нет — на стенде собрано стендовой обвязкой (журнал №40).</p>
    </div>

    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Кейсы</div>
      <div class="snap-cases">
        <div class="snap-case">
          <p class="snap-case__title">Длинная подпись: текст переносится, высота растёт, ничего не обрезается</p>
          <div class="snap-long">${btn('accent', 'filled', 'default', { left: false, right: false, label: 'Сохранить и перейти к следующему шагу оформления' })}</div>
          <p class="snap-note snap-case__note">В css ДС подпись кнопки запрещает перенос (white-space: nowrap) — перенос показан стендовым сбросом;
          пробел записан в журнал №297.</p>
        </div>

        <div class="snap-case">
          <p class="snap-case__title">Кнопка с двумя иконками (Element left + Element right)</p>
          <div class="snap-live-row">${btn('accent', 'filled', 'default', { left: true, right: true, label: 'Добавить в заказ' })}</div>
        </div>

        <div class="snap-case">
          <p class="snap-case__title">Группа из двух кнопок на мобиле: строка делится поровну</p>
          <div class="snap-frame">
            <div class="ds-btn-group ds-btn-group--horizontal">
              <button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined"><span class="ds-btn__label">Отмена</span></button>
              <button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled"><span class="ds-btn__label">Сохранить</span></button>
            </div>
          </div>
        </div>

        <div class="snap-case">
          <p class="snap-case__title">Кнопки с зазором 4 px</p>
          <div class="snap-gap4">
            <button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled"><span class="ds-btn__label">Да</span></button>
            <button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined"><span class="ds-btn__label">Нет</span></button>
          </div>
          <p class="snap-note snap-case__note" style="color: var(--ds-color-button-warning-press, #EA7806);">При зазоре 4 px тач-зоны 48×48 перекрываются (слои <code>::after</code> выходят за кнопку) — плотные ряды на мобиле не используем.</p>
        </div>
      </div>
    </div>
  </div>`;
}

// ── вкладка Button group ─────────────────────────────────────────
function panelGroup() {
  const g = (orient, margins, frame) => {
    const cls = `ds-btn-group ds-btn-group--${orient}${margins ? ' ds-btn-group--margins' : ''}`;
    const body = `<button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined"><span class="ds-btn__label">Отмена</span></button>
          <button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled"><span class="ds-btn__label">Сохранить</span></button>`;
    const group = `<div class="${cls}">${body}</div>`;
    return frame ? `<div class="snap-frame">${group}</div>` : group;
  };
  return `<div class="panel" data-vpanel="group" data-mode="mobile" role="tabpanel" hidden>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Button group_mob — Orientation × Margins</div>
      <div class="snap-groups">
        <div>
          <p class="snap-cap">Horizontally × Margins=Off</p>
          ${g('horizontal', false, true)}
          <p class="snap-cap">Horizontally × Margins=On</p>
          ${g('horizontal', true, true)}
        </div>
        <div>
          <p class="snap-cap">Vertically × Margins=Off</p>
          ${g('vertical', false, false)}
          <p class="snap-cap">Vertically × Margins=On</p>
          ${g('vertical', true, false)}
        </div>
      </div>
      <p class="snap-note">Горизонтальная группа на мобиле делит строку поровну (fill): две кнопки по (375 − 32) / 2 − 4 = 167,5
      при gap 8. Vertically — кнопки по содержимому, gap 8. Margins=On добавляет паддинги 8/16 (Button group/Margins/*).
      Полоса 375 здесь — рамка стенда, ширина компонента задаётся контейнером.</p>
    </div>
  </div>`;
}

// ── вкладка FAB ──────────────────────────────────────────────────
function fabMarkup(st, s = '') {
  const body = `<span class="ds-fab__icon">${icon('add', '6x')}</span>`;
  if (st === 'disable') return `<button type="button" class="ds-fab ds-fab--disabled" disabled>${body}</button>`;
  if (st === 'loading') return `<span class="snap-fab-box"><button type="button" class="ds-fab ds-fab--disabled" disabled aria-label="Loading"></button><span class="snap-spinner"></span></span>`;
  const el = `<button type="button" class="ds-fab ds-fab--${s}">${body}</button>`;
  if (st === 'hover') return `<span class="st-hover">${el}</span>`;
  if (st === 'press') return `<span class="st-press">${el}</span>`;
  return el;
}

function panelFab() {
  const cells = [];
  cells.push(`        <span class="snap-cap"></span><span class="snap-cap">Default</span><span class="snap-cap">Hover</span><span class="snap-cap">Press</span><span class="snap-cap">Disable</span><span class="snap-cap">Loading</span>`);
  for (const s of STYLES) {
    cells.push(`        <span class="snap-cap" style="justify-self:start">${STYLE_CAP[s]}</span>`);
    cells.push(`        ${fabMarkup('default', s)}`);
    cells.push(`        ${fabMarkup('hover', s)}`);
    cells.push(`        ${fabMarkup('press', s)}`);
    cells.push(`        ${fabMarkup('disable')}`);
    cells.push(`        ${fabMarkup('loading')}`);
  }
  return `<div class="panel" data-vpanel="fab" data-mode="mobile" role="tabpanel" hidden>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">FAB_mob — 5 стилей × состояния, 17 вариантов</div>
      <div class="snap-fab-grid">
${cells.join('\n')}
      </div>
      <p class="snap-note">56×56, иконка 24, радиус 16. Паддинги 16 дают размер: 16 + 24 + 16 = 56
      (box-sizing: border-box). Loading — спиннер по центру (в css ДС состояния Loading нет, как у Button, №40;
      на стенде собран обвязкой).</p>
    </div>
  </div>`;
}

// ── вкладка Bottom action bar ────────────────────────────────────
function barMarkup(style, layout) {
  const primary = `<button type="button" class="ds-btn ds-btn--m ds-btn--${style} ds-btn--filled ds-btn--full-width"><span class="ds-btn__label">Сохранить</span></button>`;
  const secondary = `<button type="button" class="ds-btn ds-btn--m ds-btn--${style} ds-btn--text ds-btn--full-width"><span class="ds-btn__label">Отмена</span></button>`;
  const inner = layout === 'primary-only' ? primary : `${primary}
      ${secondary}`;
  return `<div class="snap-bar-frame">
    <div class="snap-bar-content">контент экрана</div>
    <div class="ds-bottom-action-bar ds-bottom-action-bar--${layout}">
      ${inner}
    </div>
  </div>`;
}

function panelBar() {
  const blocks = STYLES.map(s => `    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">${STYLE_CAP[s]}</div>
      <div class="snap-live-row" style="align-items:flex-start; gap:32px">
        <div>
          <p class="snap-cap">Primary only — 90</p>
          ${barMarkup(s, 'primary-only')}
        </div>
        <div>
          <p class="snap-cap">Primary + Secondary — 142</p>
          ${barMarkup(s, 'primary-secondary')}
        </div>
      </div>
    </div>`).join('\n\n');
  return `<div class="panel" data-vpanel="bar" data-mode="mobile" role="tabpanel" hidden>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Bottom action bar_mob — 5 стилей × 2 раскладки, 10 вариантов</div>
      <p class="snap-note">Высоты 90 и 142, safe area 34: паддинги 16/12/16/34 и gap 8 дают обе высоты из кнопок 44.
      Primary — Filled своего стиля, Secondary — Text своего стиля; обе M и на всю ширину.</p>
    </div>

${blocks}
  </div>`;
}

// ── вкладка Desktop / Mobile (перенос из prototypes/button-modes.html) ──
function modeBlock(mode) {
  const cap = mode === 'desktop' ? '36' : '44';
  const sizeRow = (size, sizeCap) => `<h3>${size.toUpperCase()} — ${sizeCap}px</h3>
        <div class="mrow" data-size="${size}">
          <button class="ds-btn ds-btn--${size} ds-btn--accent ds-btn--filled" type="button">${size === 'm' ? ic5('add') : ''}<span class="ds-btn__label">Создать</span></button>
          <button class="ds-btn ds-btn--${size} ds-btn--neutral ds-btn--outlined" type="button"><span class="ds-btn__label">Далее</span>${size === 'm' ? ic5('keyboard_arrow_right') : ''}</button>
          <button class="ds-btn ds-btn--${size} ds-btn--neutral ds-btn--text" type="button">${size === 's' ? ic5('delete') : size === 'xs' ? `<span class="ds-btn__icon">${icon('add', '4x')}</span>` : ''}<span class="ds-btn__label">${size === 's' ? 'Удалить' : size === 'xs' ? 'Добавить' : 'Отмена'}</span></button>
        </div>`;
  const styleRow = (type, typeCap) => `<h3>${typeCap}</h3>
        <div class="mrow">
          ${STYLES.map(s => `<button class="ds-btn ds-btn--m ds-btn--${s} ds-btn--${type}" type="button"><span class="ds-btn__label">${STYLE_CAP[s]}</span></button>`).join('\n          ')}
        </div>`;
  const sizeNotes = mode === 'desktop'
    ? ''
    : `<p class="snap-note">На мобиле S и XS поднимаются до 44 (тач-минимум), кегль остаётся 14 / 12.</p>`;
  return `      <div class="modes-panel modes-panel--${mode}" data-mode="${mode}" id="panel-${mode}">
        <div class="modes-panel__tag">data-mode="${mode}"${mode === 'desktop' ? ' (дефолт)' : ''}</div>
        <div class="mcard">
          <h3 style="margin-top:0;color:var(--ds-color-text-primary,#333);font-size:14px;line-height:20px">Размеры</h3>
          ${sizeRow('m', cap)}
          ${sizeRow('s', mode === 'desktop' ? '28' : '44')}
          ${sizeRow('xs', mode === 'desktop' ? '24' : '44')}
          ${sizeNotes}
        </div>

        <div class="mcard">
          <h3 style="margin-top:0;color:var(--ds-color-text-primary,#333);font-size:14px;line-height:20px">Стили и типы (M)</h3>
          ${styleRow('filled', 'Filled')}
          ${styleRow('outlined', 'Outlined')}
          ${styleRow('text', 'Text')}
          <h3>Disable</h3>
          <div class="mrow">
            ${TYPES.map(t => `<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--${t}" type="button" disabled><span class="ds-btn__label">${TYPE_CAP[t]}</span></button>`).join('\n            ')}
          </div>
        </div>

        <div class="mcard">
          <h3 style="margin-top:0;color:var(--ds-color-text-primary,#333);font-size:14px;line-height:20px">Футер формы и группа</h3>
          <h3>На всю ширину (Bottom action bar)</h3>
          <div class="mrow">
            <button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled ds-btn--full-width" type="button"><span class="ds-btn__label">Сохранить</span></button>
          </div>
          <h3>Button group</h3>
          <div class="ds-btn-group ds-btn-group--horizontal">
            <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined" type="button"><span class="ds-btn__label">Отмена</span></button>
            <button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" type="button"><span class="ds-btn__label">Сохранить</span></button>
          </div>
        </div>
      </div>`;
}

function panelModes() {
  return `<div class="panel" data-vpanel="modes" role="tabpanel" hidden>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Button — режим Desktop / Mobile</div>
      <p class="snap-note" style="margin-top:0">Один и тот же класс <code>.ds-btn</code>, разметка не меняется. Размеры приходят из токенов,
      режим переключается атрибутом <code>data-mode</code> (файл <code>components-mobile/modes.css</code>).
      Здесь оба режима стоят рядом: в Figma режим глобальный на файл, два варианта одновременно не показать.</p>
    </div>

    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Сводка отличий</div>
      <p class="modes-summary">
        <b>Высота 36 → 44, паддинги 8/12 → 12/16.</b> Остальное без изменений: кегль 14, иконка 20, радиус 8, цвета общие.<br>
        Строка текста: на десктопе <code>line-height: 1</code> (14 px) против 20 в макете — расхождение в components-web,
        журнал №296; на мобиле 20.
      </p>
    </div>

    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Замеры отрендеренных кнопок (не из макета, а из браузера)</div>
      <div class="modes-scroll"><table class="modes-measure" id="measure"></table></div>
      <p class="snap-note">Колонка «Figma» — Button_mob (61827:103096): мобильные значения из макета; «Итог» сверяет Mobile с макетом.
      У S и XS мобильных вариантов в макете нет — это решение кода (тач-минимум 44).
      Тач-зона на мобиле — отдельный слой <code>::after</code> 48×48 (button-mobile.css), визуальный размер не меняется.</p>
    </div>

    <div class="modes-grid">
${modeBlock('desktop')}

${modeBlock('mobile')}
    </div>

    <div class="snap-sect" style="margin-top:32px">
      <div class="snap-cap snap-sect__title">FAB и Bottom action bar — мобильный вид и замена на десктопе</div>
      <div class="cmp">
        <div class="cmp__card">
          <p class="cmp__cap">FAB · мобильный — 56×56, иконка 24, радиус 16</p>
          <div class="mrow" data-mode="mobile"><button type="button" class="ds-fab ds-fab--accent"><span class="ds-fab__icon">${icon('add', '6x')}</span></button></div>
          <p class="cmp__cap cmp__cap--gap">На десктопе — Button icon · M (36×36, поле 8; в задаче указано 40 — в токенах M = 36)</p>
          <div class="mrow"><button type="button" class="ds-btn-icon ds-btn-icon--m ds-btn-icon--accent ds-btn-icon--filled"><span class="ds-btn-icon__icon"><span class="material-icons">add</span></span></button></div>
        </div>
        <div class="cmp__card">
          <p class="cmp__cap">Bottom action bar · мобильный — 90 / 142, safe area 34</p>
          <div data-mode="mobile">${barMarkup('accent', 'primary-secondary')}</div>
          <p class="cmp__cap cmp__cap--gap">На десктопе — обычный футер формы: Button group (M 36)</p>
          <div class="mrow">
            <div class="ds-btn-group ds-btn-group--horizontal">
              <button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined"><span class="ds-btn__label">Отмена</span></button>
              <button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled"><span class="ds-btn__label">Сохранить</span></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

const TABS = `  <div class="ds-tabs" role="tablist" aria-label="Button (семейство)">
    <button class="ds-tab ds-tab--active" role="tab" aria-selected="true" data-vtab="button">Button</button>
    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="group">Button group</button>
    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="fab">FAB</button>
    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="bar">Bottom action bar</button>
    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="modes">Desktop / Mobile</button>
  </div>`;

const SCRIPTS = `<script>
  /* табы — компонент ДС Tabs (как на стенде Button в components-web) */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.ds-tab[data-vtab]'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-vpanel]'));
  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabs.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('ds-tab--active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-vpanel') !== btn.getAttribute('data-vtab'); });
      /* замеры — синхронно после показа панели: не зависим от requestAnimationFrame
         (в фоновой вкладке браузер его не вызывает и таблица осталась бы пустой) */
      if (btn.getAttribute('data-vtab') === 'modes') measureModes();
    });
  });

  /* замеры: реальные значения из браузера — сравнение с макетом
     строки — свойства, колонки — M (Desktop / Mobile / Figma / Итог) и S / XS */
  function measureModes() {
    /* значения Button_mob (61827:103096) из Figma */
    var FIGMA = { height: '44', padTop: '12', padLeft: '16', font: '14', line: '20', icon: '20', radius: '8', gap: '8' };
    var TOKENS = {
      padTop: {
        desktop: { m: '--ds-space-2x', s: '--ds-space-1x', xs: '--ds-space-1x' },
        mobile:  { m: '--ds-space-3x', s: '--ds-space-3x', xs: '--ds-space-3-5x' }
      },
      padLeft: {
        desktop: { m: '--ds-space-3x', s: '--ds-space-2x', xs: 'в css 6px, токена нет' },
        mobile:  { m: '--ds-space-4x', s: '--ds-space-4x', xs: '--ds-space-4x' }
      },
      radius: {
        desktop: { m: '--ds-radius-2x', s: '--ds-radius-2x', xs: '--ds-radius-2x' },
        mobile:  { m: '--ds-radius-2x', s: '--ds-radius-2x', xs: '--ds-radius-2x' }
      },
      gap: {
        desktop: { m: '--ds-space-2x', s: '--ds-space-1x', xs: '--ds-space-1x' },
        mobile:  { m: '--ds-space-2x', s: '--ds-space-1x', xs: '--ds-space-1x' }
      }
    };
    var SIZES = ['m', 's', 'xs'];
    var data = { desktop: {}, mobile: {} };
    var flat = [];

    ['desktop', 'mobile'].forEach(function (mode) {
      var panel = document.getElementById('panel-' + mode);
      SIZES.forEach(function (size) {
        var row = panel.querySelector('[data-size="' + size + '"]');
        var btnEl = row.querySelector('.ds-btn');
        var iconEl = row.querySelector('.ds-icon-size');   /* слот Icon size: его кегль и есть размер глифа */
        var cs = getComputedStyle(btnEl);
        var item = {
          mode: mode, size: size,
          height: Math.round(btnEl.getBoundingClientRect().height * 100) / 100,
          padTop: cs.paddingTop, padLeft: cs.paddingLeft,
          font: cs.fontSize, line: cs.lineHeight,
          icon: iconEl ? getComputedStyle(iconEl).fontSize : '—',
          radius: cs.borderTopLeftRadius,
          gap: cs.gap && cs.gap !== 'normal' ? cs.gap : '—',
          touch: mode === 'mobile' ? '48×48, слой ::after' : 'нет'
        };
        data[mode][size] = item;
        flat.push(item);
      });
    });

    var ROWS = [
      { label: 'Высота, px', key: 'height', figma: FIGMA.height },
      { label: 'padding top', key: 'padTop', figma: FIGMA.padTop, tok: true },
      { label: 'padding left', key: 'padLeft', figma: FIGMA.padLeft, tok: true },
      { label: 'Кегль', key: 'font', figma: FIGMA.font },
      { label: 'Строка (line-height)', key: 'line', figma: FIGMA.line, deskNote: 'расхождение с макетом (line-height: 1) — журнал №296' },
      { label: 'Иконка', key: 'icon', figma: FIGMA.icon },
      { label: 'Радиус', key: 'radius', figma: FIGMA.radius, tok: true },
      { label: 'Gap', key: 'gap', figma: FIGMA.gap, tok: true },
      { label: 'Тач-зона', tap: true, figma: '—' }
    ];

    function cell(mode, size, r) {
      if (r.tap) return mode === 'mobile' ? '48×48, слой ::after' : 'нет';
      var v = data[mode][size][r.key];
      var html = v;
      if (r.tok) html += '<span class="tok">' + TOKENS[r.key][mode][size] + '</span>';
      if (mode === 'desktop' && r.deskNote && size === 'm') html += '<span class="badge-note">' + r.deskNote + '</span>';
      if (mode === 'mobile' && size !== 'm') html += '<span class="badge-note">решение кода — в макете мобильных S/XS нет</span>';
      return html;
    }

    function verdict(r) {
      if (r.tap) return '<span>—</span>';
      var m = parseFloat(data.mobile.m[r.key]);
      var f = parseFloat(r.figma);
      var ok = !isNaN(m) && !isNaN(f) && Math.abs(m - f) < 0.6;
      return '<span class="' + (ok ? 'ok' : 'warn') + '">' + (ok ? 'совпадает' : 'расходится') + '</span>';
    }

    var head = '<thead>' +
      '<tr class="grp"><th rowspan="2">Свойство</th><th colspan="4">M</th><th colspan="2">S</th><th colspan="2">XS</th></tr>' +
      '<tr><th>Desktop</th><th class="col-mobile">Mobile</th><th>Figma</th><th>Итог</th>' +
      '<th>Desktop</th><th class="col-mobile">Mobile</th><th>Desktop</th><th class="col-mobile">Mobile</th></tr>' +
      '</thead>';

    var body = '<tbody>' + ROWS.map(function (r) {
      return '<tr><th scope="row">' + r.label + '</th>' +
        '<td>' + cell('desktop', 'm', r) + '</td>' +
        '<td class="col-mobile">' + cell('mobile', 'm', r) + '</td>' +
        '<td>' + r.figma + '</td>' +
        '<td>' + verdict(r) + '</td>' +
        '<td>' + cell('desktop', 's', r) + '</td>' +
        '<td class="col-mobile">' + cell('mobile', 's', r) + '</td>' +
        '<td>' + cell('desktop', 'xs', r) + '</td>' +
        '<td class="col-mobile">' + cell('mobile', 'xs', r) + '</td>' +
        '</tr>';
    }).join('') + '</tbody>';

    document.querySelector('#measure').innerHTML = head + body;
    window.__measure = flat;
    document.body.setAttribute('data-measure', JSON.stringify(flat));
  }
</script>
`;

const html = head('') + `<div class="demo-bar">
  <span class="demo-bar__title">Button (семейство) — мобильный демо стенд</span>
  <span>Figma:
    <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=61827-103096" target="_blank" rel="noopener">Button_mob</a> ·
    <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=61837-4995" target="_blank" rel="noopener">Button group_mob</a> ·
    <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=61832-103569" target="_blank" rel="noopener">FAB_mob</a> ·
    <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=61832-103610" target="_blank" rel="noopener">Bottom action bar_mob</a>
  </span>
  <span>Задачи:
    <a href="https://jira.iiko.ru/browse/PB-7987" target="_blank" rel="noopener">PB-7987</a> ·
    <a href="https://jira.iiko.ru/browse/PB-7988" target="_blank" rel="noopener">PB-7988</a>
  </span>
</div>
<div class="view">
${TABS}

${panelButton()}

${panelGroup()}

${panelFab()}

${panelBar()}

${panelModes()}

</div>
${SCRIPTS}</body>
</html>
`;

emit({ out: path.join(ROOT, 'demo.html'), content: html, check: CHECK });
console.log('written: Button_DS/demo.html (tabs: Button / Button group / FAB / Bottom action bar / Desktop / Mobile)');
