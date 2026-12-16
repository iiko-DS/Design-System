// Оболочка гайда «только паттерны» — шапка/меню/содержание как у всех гайдов (R73/R74).
// Разметка карточки и CSS обвязки — как в гайде Autocomplete (эталон от 30.11.2026).
import { esc } from './lib.mjs';
import { navHTML } from './menu.mjs';

const SHARED_CSS = `
  /* ── обвязка страницы (не стили компонента) ─────────────────────────── */
  .g-main .g-sect-title { margin-top: 40px; }
  .pg-pats { display: flex; flex-direction: column; gap: 16px; margin: 0 0 20px; max-width: 640px; }
  .pg-pat {
    display: flex; flex-direction: column; gap: 10px;
    padding: 16px 14px;
    border: 1px solid var(--ds-color-stroke-default, #e0e0e0);
    border-radius: 12px;
    background: #fff;
  }
  .pg-pat__title { margin: 0; font-size: 16px; line-height: 22px; font-weight: 500; }
  /* Пример показываем внутри условной мобильной подложки (как экран телефона):
     белая поверхность 375, белое кольцо и обводка. Значения — как в гайдах
     Button/Checkbox (.g-stage--phone), обвязка страницы, не компонент. */
  .pg-pat__stage {
    display: flex; flex-direction: column; gap: 10px; align-items: stretch;
    width: 100%; max-width: 375px; box-sizing: border-box; margin: 6px auto;
    padding: 12px; border-radius: 24px;
    background: var(--ds-color-surface-default, #fff);
    box-shadow: 0 0 0 8px var(--ds-color-surface-default, #fff), 0 0 0 9px var(--ds-color-stroke-default, #E0E0E0);
    overflow: hidden;
  }
  .pg-pat__stage > * { min-width: 0; box-sizing: border-box; }
  .pg-pat__stage .pg-pat__phone,
  .pg-pat__stage .pat__phone { width: 100%; max-width: 100%; }
  .pg-pat__phone { width: 100%; max-width: 100%; display: flex; flex-direction: column; gap: 8px; margin: 0 auto; }
  .pg-pat__note { margin: 0; font-size: 13px; line-height: 18px; color: var(--ds-color-text-secondary, #616161); }
  .pg-pat__note b { font-weight: 500; color: var(--ds-color-text-primary, #333333); }
  .pg-pat__src { display: none; margin: 0; font-size: 11px; line-height: 15px; color: #9e9e9e; }
  .pg-pat__phone [hidden] { display: none !important; }
  .pg-pat__hint { margin: 0; font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }
  .pg-pat__out { margin: 0; min-height: 18px; font-size: 13px; line-height: 18px; color: var(--ds-color-text-primary, #333333); }
  .pg-pat__out:empty { min-height: 0; }

  /* Статичные кружки лаборатории в гайд не переносим: тач-курсор один на всю ДС
     (touch-cursor.css/.js) и показывается только при наведении. */
  .pg-pat__stage .pat__hit::before { content: none; }
  .pg-pat__stage .phone__touch { display: none; }
`;

export function renderPage({ name, folder, figma, lead, patterns, cards, css, script, headExtra }) {
  const nav = navHTML(folder, { folder, name });
  const toc = patterns
    .map((p) => `    <a class="g-nav__sub" href="#${p.id}">${esc(p.title)}</a>`)
    .join('\n');
  const figmaLink = figma
    ? `<a href="${figma}" target="_blank" rel="noopener">${esc(name)}</a>`
    : esc(name);

  return `<!DOCTYPE html>
<html lang="ru" data-mode="mobile">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(name)} — мобильный гайд компонента ДС</title>
<!--
  Мобильный гайд компонента ${esc(name)} — ТОЛЬКО раздел «Паттерны поведения»
  (R70, 30.11.2026; R71: примеры интерактивные; R76: демо собираются из компонентов
  ДС и повторяют текущий «Пример» мобильного стенда ${esc(folder)}/demo.html).

  Источник текстов — лаборатория рекомендаций:
  components-mobile/prototypes/recommendations-lab/${esc(folder.replace(/_DS$/, '').toLowerCase())}.html
  Текст карточки (заголовок · Пример · Что происходит · Что делать нам · источник)
  перенесён дословно и сверяется скриптом tools/guides/pipeline.
-->
<link rel="stylesheet" href="../../../components-web/font.css">
<link rel="stylesheet" href="../../../components-web/tokens.css">
<link rel="stylesheet" href="../../modes.css">
<link rel="stylesheet" href="../../../components-web/styles.css">
<link rel="stylesheet" href="../index.css">
<link rel="stylesheet" href="../../../components-web/components/index.css">
<link rel="stylesheet" href="../../../components-web/fixes.css">
<link rel="stylesheet" href="../../../components-web/guide/guide.css?v=15">
<link rel="stylesheet" href="../../../components-web/guide/touch-cursor.css">
<link rel="stylesheet" href="../../../icons/icons.css">
${headExtra || ''}
<style>${SHARED_CSS}${css || ''}
</style>
</head>
<body>
<a class="g-skip" href="#main">Перейти к содержанию</a>

<header class="g-topbar">
<a class="g-home" href="../../../index.html" aria-label="На главную страницу дизайн-системы"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons i-home" data-ds-icon="1" aria-hidden="true"></span></span></a>
<a class="g-back" href="../index.html" aria-label="Назад ко всем компонентам"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons i-arrow_back" data-ds-icon="1" aria-hidden="true"></span></span></a>
  <span class="g-topbar__title">${esc(name)} — мобильный гайд</span>

<span class="g-topbar__note">Компонент · мобильный · Figma: ${figmaLink}</span>
<span class="g-branch">
        <span class="ds-button-toggle ds-button-toggle--outlined ds-button-toggle--text" role="group" aria-label="Раздел">
          <a class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" href="preview.html" aria-current="page"><span class="ds-btn__label">Гайды</span></a>
          <a class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" href="demo.html"><span class="ds-btn__label">Компоненты</span></a>
        </span>
        <span class="g-platform-toggle ds-btn-icon-group" role="group" aria-label="Платформа"><a class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text" href="../../../components-web/components/${esc(folder)}/demo.html" aria-label="Веб-версия"><span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons i-monitor" data-ds-icon="1" aria-hidden="true"></span></span></span></a><a class="ds-btn-icon ds-btn-icon--m ds-btn-icon--accent ds-btn-icon--outlined" href="preview.html" aria-label="Мобильная версия" aria-current="page"><span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><svg class="g-plat-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z"/></svg></span></span></a></span>
      </span>
</header>

<div class="g-page g-page--toc">
  ${nav}

  <nav class="g-toc" aria-label="Содержание страницы">
    <p class="g-toc__title">Содержание</p>
    <a class="g-nav__h2" href="#patterns">Паттерны поведения</a>
${toc}
  </nav>

  <main class="g-main" id="main">
    <h1 class="g-title">${esc(name)}</h1>
<p class="g-lead">${lead}</p>

    <!-- ────────────────────────── Паттерны поведения ────────────────────────── -->
    <section>
      <h2 class="g-sect-title" id="patterns">Паттерны поведения</h2>
      <p class="g-cap">Правила поведения на телефоне и сценарии из прототипа рекомендаций: каждый — с живым примером, правилом и источником.</p>

      <div class="pg-pats">

${cards}

      </div>
    </section>

  </main>
</div>

<script>
${script || ''}
</script>
<script src="../../../components-web/guide/touch-cursor.js" defer></script>
<script src="../../../icons/icons.js" defer></script>
<script src="../../../components-web/guide/search-index.js"></script>
<script src="../../../components-web/guide/guide.js?v=13"></script>
<script src="../../../components-web/guide/toc.js" defer></script>
</body>
</html>
`;
}

// Карточка паттерна: живой пример → «Пример» → «Что происходит» → «Что делать нам» → источник.
export function renderCard(p, demoHTML) {
  // Подсказка-подпись в демо не нужна: её текст дублирует «Пример» ниже (заказчик, 01.12.2026).
  // KEEP_HINTS=1 — исключение только для Table (закон: таблицу не трогать).
  const demo = process.env.KEEP_HINTS
    ? String(demoHTML)
    : String(demoHTML).replace(/<p class="pg-pat__hint">[\s\S]*?<\/p>\s*/g, '');
  return `        <article class="pg-pat" id="${esc(p.id)}">
          <h4 class="pg-pat__title">${esc(p.title)}</h4>
          <div class="pg-pat__stage">
${demo}
          </div>
          <p class="pg-pat__note"><i>Пример:</i> ${esc(p.ex)}</p>
          <p class="pg-pat__note"><b>Что происходит:</b> ${esc(p.what)}</p>
          <p class="pg-pat__note"><b>Что делать нам:</b> ${esc(p.todo)}</p>
          <p class="pg-pat__src">${esc(p.src)}</p>
        </article>`;
}
