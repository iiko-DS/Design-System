// Скелет мобильного гайда: правильные подключения и обвязка без известных граблей.
// Запуск из Design-System: node tools/guides/new-guide.mjs --name "Button toggle" --folder Button-Toggle_DS
// Пишет components-mobile/components/<folder>/preview.html (не перезаписывает существующий).
import fs from 'node:fs';
import path from 'node:path';

const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : null; };
const name = arg('name');
const folder = arg('folder');
if (!name || !folder) {
  console.error('нужно: --name "<Компонент>" --folder <Папка>_DS');
  process.exit(1);
}
const ROOT = 'C:/Users/asukharev/GitHub/iiko-DS/Design-System';
const out = path.join(ROOT, 'components-mobile/components', folder, 'preview.html');
if (fs.existsSync(out)) {
  console.error('файл уже есть: ' + out);
  process.exit(1);
}

const html = `<!DOCTYPE html>
<html lang="ru" data-mode="mobile">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${name} — мобильный гайд компонента ДС</title>
<!--
  Мобильный гайд ${name}. Состав — по mobile-pages-chain/00-model.md.
  Числа — reports/mobile/<Компонент>.md. Паттерны — дословно из recommendations-lab/<slug>.html.
  Пара к стенду demo.html. Перед работой: .ai/mobile-pages/requirements.md.
-->
<link rel="stylesheet" href="../../../components-web/font.css">
<link rel="stylesheet" href="../../../components-web/tokens.css">
<link rel="stylesheet" href="../../modes.css">
<link rel="stylesheet" href="../../../components-web/styles.css">
<link rel="stylesheet" href="../index.css">
<link rel="stylesheet" href="../../../components-web/components/index.css">
<link rel="stylesheet" href="../../../components-web/fixes.css">
<link rel="stylesheet" href="../../../components-web/guide/guide.css">
<link rel="stylesheet" href="../../../icons/icons.css">
<style>
  /* образцы частей (обвязка страницы) */
  .pg-parts { display: flex; flex-direction: column; gap: 12px; margin: 0 0 20px; max-width: 640px; }
  .pg-part { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px; border-radius: 8px; background: var(--ds-palette-neutral-50, #f5f5f5); }
  .pg-part__demo { flex: 0 0 168px; display: flex; align-items: center; justify-content: center; min-height: 48px; }
  .pg-part__text { flex: 1 1 240px; font-size: 13px; line-height: 18px; color: var(--ds-color-text-secondary, #616161); }
  .pg-part__text b { font-weight: 500; color: var(--ds-color-text-primary, #333333); }

  /* матрицы и состояния (обвязка страницы) */
  .pg-mx { display: grid; align-items: center; gap: 12px 20px; justify-items: start; }
  .pg-mx__head { font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); justify-self: center; text-align: center; }
  .pg-mx__label { font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }
  .pg-stage--fit { width: fit-content; max-width: 100%; }
  /* guide.css: .g-stage — content-box, 100% + паддинги давали 18 px за экран */
  .g-stage { box-sizing: border-box; max-width: 100%; }
  @media (max-width: 600px) { .g-stage { overflow-x: auto; } .g-stage--fit { width: auto; max-width: 100%; } }
  .pg-row { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; }
  .pg-row > div { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }

  /* паттерны (обвязка страницы) */
  .pg-pats { display: flex; flex-direction: column; gap: 16px; margin: 0 0 20px; max-width: 640px; }
  .pg-pat { display: flex; flex-direction: column; gap: 10px; padding: 16px 14px; border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 12px; background: #fff; }
  .pg-pat__title { margin: 0; font-size: 16px; line-height: 22px; font-weight: 500; }
  .pg-pat__stage { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; padding: 10px 12px; border-radius: 8px; background: var(--ds-palette-neutral-50, #f5f5f5); max-width: 100%; }
  .pg-pat__note { margin: 0; font-size: 13px; line-height: 18px; color: var(--ds-color-text-secondary, #616161); }
  .pg-pat__src { margin: 0; font-size: 11px; line-height: 15px; color: #9e9e9e; overflow-wrap: anywhere; }
  @media (max-width: 600px) { .pg-pats { max-width: none; } }

  /* примеры (обвязка страницы) */
  .g-stage--phone { width: 100%; max-width: 375px; box-sizing: border-box; margin: 0; padding: 12px; border-radius: 24px; background: var(--ds-color-surface-default-variant, #F8F9FC); box-shadow: 0 0 0 8px var(--ds-color-surface-default, #fff), 0 0 0 9px var(--ds-color-stroke-default, #E0E0E0); overflow: hidden; }
  .g-stage--phone > * { min-width: 0; width: 100%; box-sizing: border-box; }
</style>
<script src="../../../icons/icons.js" defer></script>
</head>
<body>
<a class="g-skip" href="#main">Перейти к содержанию</a>

<header class="g-topbar">
  <span class="g-topbar__title">${name} — гайд</span>
  <span class="g-topbar__note">Компонент · мобильный · стенд: <a href="demo.html">demo.html</a></span>
</header>

<div class="g-page">
  <nav class="g-nav" aria-label="Содержание страницы">
    <p class="g-nav__title">Содержание</p>
    <a class="g-nav__h2" href="#anatomy">Анатомия и слоты</a>
    <a class="g-nav__h2" href="#sizes">Размеры</a>
    <a class="g-nav__h2" href="#variants">Варианты и состояния</a>
    <a class="g-nav__sub" href="#states">Состояния</a>
    <a class="g-nav__h2" href="#patterns">Паттерны поведения</a>
    <a class="g-nav__h2" href="#examples">Примеры</a>
  </nav>

  <main class="g-main" id="main">
    <h1 class="g-title">${name}
      <span class="g-title__date">Мобильный гайд · обновлён __.__.____</span>
    </h1>
    <p class="g-lead">TODO: одна фраза о компоненте с ключевыми числами и перечень разделов.</p>

    <section hidden aria-hidden="true">
      <h2 class="g-sect-title" id="when">Когда использовать</h2>
      <p class="g-cap">TODO.</p>
    </section>

    <section>
      <h2 class="g-sect-title" id="anatomy">Анатомия и слоты</h2>
      <p class="g-cap">TODO: из чего собрано.</p>
      <pre class="g-tree">TODO: дерево классов без чисел</pre>
      <p class="g-note"><b>Важно:</b> TODO.</p>
    </section>

    <section>
      <h2 class="g-sect-title" id="sizes">Размеры</h2>
      <p class="g-cap">Размеры частей на мобиле: образец, что это и сколько занимает.</p>
      <div class="pg-parts">
        <div class="pg-part">
          <div class="pg-part__demo">TODO: живой образец</div>
          <div class="pg-part__text"><b>Часть</b> — что это. <b>значение</b></div>
        </div>
      </div>
      <p class="g-note"><b>Полная спецификация</b> — в спеке компонента: <a href="demo.html">demo.html</a>.</p>
      <table class="g-spec" hidden>
        <caption>Размеры на мобиле: рекомендация и код</caption>
        <thead><tr><th scope="col">Параметр</th><th scope="col">Рекомендация</th><th scope="col">Код (mobile)</th></tr></thead>
        <tbody><tr><td>TODO</td><td>TODO</td><td>TODO</td></tr></tbody>
      </table>
    </section>

    <section>
      <h2 class="g-sect-title" id="variants">Варианты и состояния</h2>
      <p class="g-cap">TODO: оси компонента и состояния.</p>
      <div class="g-stage pg-stage--fit"><div class="pg-mx"><span class="pg-mx__head">TODO</span></div></div>
      <h3 class="g-subtitle" id="states">Состояния</h3>
      <div class="g-stage"><div class="pg-row"><div><span class="g-matrix__label">Обычное · Default</span>TODO</div></div></div>
    </section>

    <section>
      <h2 class="g-sect-title" id="patterns">Паттерны поведения</h2>
      <p class="g-cap">Паттерны дословно из лаборатории: Пример → Что происходит → Что делать нам → источник.</p>
      <div class="pg-pats">
        <article class="pg-pat" id="pat-1">
          <h3 class="pg-pat__title">TODO заголовок из лаборатории</h3>
          <div class="pg-pat__stage">TODO живой пример</div>
          <p class="pg-pat__note"><i>Пример:</i> TODO</p>
          <p class="pg-pat__note"><b>Что происходит:</b> TODO</p>
          <p class="pg-pat__note"><b>Что делать нам:</b> TODO</p>
          <p class="pg-pat__src">TODO источник</p>
        </article>
      </div>
    </section>

    <section>
      <h2 class="g-sect-title" id="examples">Примеры</h2>
      <p class="g-cap">Где компонент живёт в мобильном интерфейсе.</p>
      <div class="g-stage g-stage--phone">
        <div class="mob-card">TODO</div>
      </div>
    </section>
  </main>
</div>
</body>
</html>
`;

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html, 'utf8');
console.log('создан скелет: ' + out);
