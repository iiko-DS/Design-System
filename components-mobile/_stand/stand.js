/* ============================================================
   iiko DS — общий каркас демо-стендов components-mobile
   ------------------------------------------------------------
   stand.js рисует страницу стенда из объекта данных:
     шапка (h1, подзаголовок, ссылки), вкладки, блоки вкладок,
     таблица замеров, блок для разработчика.

   Стенд компонента подключает только ДАННЫЕ:
     <script src="../../../components-mobile/_stand/stand.js"></script>
     <script>DSStand.render({...});</script>
   CSS ДС и stand.css подключаются этим файлом в правильном порядке.

   Типы блоков (data.tabs[].blocks):
     matrix    { caption, note }              — стили × типы × состояния
     measure   { caption, note }              — таблица замеров (снимает замеры с панелей platform)
     contrast  { text }
     cases     { caption, note, items: [] }
     groups    { caption, note, items: [] }
     fabs      { caption, note, columns, rows }
     bars      { caption, note }
     platform  { caption, note, panels: [{ mode, blocks: ['sizes'|'styles'|'footer'] }] }
     invariant { caption, note }              — «не должно меняться» (цвет, радиус, иконка, кегль)
     touch     { caption, note }              — образец с подсвеченным слоем тач-зоны
   ============================================================ */
(function () {
  'use strict';

  var script = document.currentScript;
  var BASE = new URL('.', script.src);                      // …/components-mobile/_stand/
  var CSS_FILES = [
    '../../components-web/font.css',
    '../../components-web/tokens.css',
    '../modes.css',
    '../components/index.css',
    '../../components-web/components/index.css',
    '../../components-web/fixes.css',
    '../../icons/icons.css',
    'stand.css'
  ];

  function loadAssets() {
    CSS_FILES.forEach(function (rel) {
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = new URL(rel, BASE).href;
      document.head.appendChild(l);
    });
    var icons = document.createElement('script');
    icons.src = new URL('../../icons/icons.js', BASE).href;
    icons.defer = true;
    /* иконки подменяются по mask-правилам icons.css: на момент запуска css может быть
       не загружен — повторяем применение после загрузки скрипта и страницы */
    icons.onload = function () { if (window.DSIcons) window.DSIcons.apply(); };
    document.head.appendChild(icons);
  }

  /* ── Мелкие хелперы ───────────────────────────────────────── */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function make(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function mIcon(name, sizeClass) {
    return '<span class="ds-icon-size ds-icon-size--' + (sizeClass || '5x') + '"><span class="material-icons">' + esc(name) + '</span></span>';
  }
  function btnIcon(name, sizeClass) {
    return '<span class="ds-btn__icon">' + mIcon(name, sizeClass) + '</span>';
  }
  function stateLabel(s) {
    return s === 'disabled' ? 'Disable' : s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* ── Рендер содержимого ───────────────────────────────────── */

  function btnHtml(spec) {
    spec = spec || {};
    var size = spec.size || 'm';
    var iconSize = size === 'xs' ? '4x' : '5x';
    var cls = 'ds-btn ds-btn--' + size;
    if (spec.style) cls += ' ds-btn--' + spec.style;
    if (spec.type) cls += ' ds-btn--' + spec.type;
    if (spec.fullWidth) cls += ' ds-btn--full-width';
    var label = '<span class="ds-btn__label">' + esc(spec.label || 'Button') + '</span>';
    var left = spec.left ? btnIcon(spec.left, iconSize) : '';
    var right = spec.right ? btnIcon(spec.right, iconSize) : '';
    var inner = left + label + right;
    var disabled = spec.state === 'disabled' || spec.disabled;
    var loading = spec.state === 'loading';
    if (loading) inner = label;
    var attrs = ' type="button"' + (disabled || loading ? ' disabled' : '');
    var el;
    if (loading) {
      el = '<span class="stand-fab-box"><button class="' + cls + '"' + attrs + '>' + inner + '</button><span class="stand-spinner"></span></span>';
    } else {
      el = '<button class="' + cls + '"' + attrs + '>' + inner + '</button>';
    }
    if (spec.state === 'hover') return '<span class="st-hover">' + el + '</span>';
    if (spec.state === 'press') return '<span class="st-press">' + el + '</span>';
    return el;
  }

  function fabHtml(spec) {
    spec = spec || {};
    var body = '<span class="ds-fab__icon">' + mIcon(spec.icon || 'add', '6x') + '</span>';
    var state = spec.state || 'default';
    if (state === 'loading') {
      return '<span class="stand-fab-box"><button type="button" class="ds-fab ds-fab--disabled" disabled aria-label="Loading"></button><span class="stand-spinner"></span></span>';
    }
    var cls = 'ds-fab ds-fab--' + (spec.style || 'accent') + (state === 'disabled' ? ' ds-fab--disabled' : '');
    var attrs = state === 'disabled' ? ' disabled' : '';
    var el = '<button type="button" class="' + cls + '"' + attrs + '>' + body + '</button>';
    if (state === 'hover') return '<span class="st-hover">' + el + '</span>';
    if (state === 'press') return '<span class="st-press">' + el + '</span>';
    return el;
  }

  function btnIconOnlyHtml(spec) {
    spec = spec || {};
    var cls = 'ds-btn-icon ds-btn-icon--m';
    if (spec.style) cls += ' ds-btn-icon--' + spec.style;
    if (spec.type) cls += ' ds-btn-icon--' + spec.type;
    var state = spec.state || 'default';
    var attrs = state === 'disabled' ? ' disabled' : '';
    var el = '<button type="button" class="' + cls + '"' + attrs + '><span class="ds-btn-icon__icon"><span class="material-icons">' + esc(spec.icon || 'add') + '</span></span></button>';
    if (state === 'hover') return '<span class="st-hover">' + el + '</span>';
    if (state === 'press') return '<span class="st-press">' + el + '</span>';
    return el;
  }

  function groupHtml(spec) {
    spec = spec || {};
    var cls = 'ds-btn-group ds-btn-group--' + (spec.orientation || 'horizontal') + (spec.margins ? ' ds-btn-group--margins' : '');
    var body = (spec.buttons || []).map(btnHtml).join('');
    return '<div class="' + cls + '">' + body + '</div>';
  }

  function barHtml(spec) {
    spec = spec || {};
    var layout = spec.layout || 'primary-only';
    var style = spec.style || 'accent';
    var primary = btnHtml({ style: style, type: 'filled', label: spec.primaryLabel || 'Сохранить', fullWidth: true, state: spec.state });
    var secondary = btnHtml({ style: style, type: 'text', label: spec.secondaryLabel || 'Отмена', fullWidth: true, state: spec.state });
    var inner = layout === 'primary-only' ? primary : primary + secondary;
    return '<div class="stand-bar-frame' + (spec.full ? ' stand-bar-frame--full' : '') + '">' +
      '<div class="stand-bar-content">контент экрана</div>' +
      '<div class="ds-bottom-action-bar ds-bottom-action-bar--' + layout + '">' + inner + '</div>' +
      '</div>';
  }

  var CONTENT = {
    btn: btnHtml,
    fab: fabHtml,
    btnicon: btnIconOnlyHtml,
    group: groupHtml,
    bar: barHtml
  };

  function contentHtml(spec, modeWrapper) {
    if (!spec) return '';
    var fn = CONTENT[spec.kind] || btnHtml;
    var html = fn(spec);
    if (modeWrapper) html = '<div data-mode="' + modeWrapper + '">' + html + '</div>';
    return html;
  }

  /* ── Блоки вкладок ────────────────────────────────────────── */

  function renderBlocks(blocks, data, mode) {
    return (blocks || []).map(function (b) {
      if (typeof b === 'string') return renderNamedBlock(b, data);
      var html = renderBlock(b, data, mode);
      if (mode) html = '<div data-mode="' + mode + '">' + html + '</div>';
      return html;
    }).join('');
  }

  function renderNamedBlock(name, data) {
    if (name === 'sizes') {
      return data.sizes.map(function (size) {
        var specs = {
          m: { style: 'accent', type: 'filled', left: 'add' },
          s: { style: 'neutral', type: 'outlined', label: 'Далее' },
          xs: { style: 'neutral', type: 'text', label: 'Отмена' }
        };
        var spec = specs[size] || { label: 'Button' };
        spec.size = size;
        return '<h3>' + size.toUpperCase() + '</h3><div class="stand-row" data-msize="' + size + '">' + btnHtml(spec) + '</div>';
      }).join('');
    }
    if (name === 'styles') {
      return data.matrix.styles.map(function (st) {
        return '<h3>' + esc(st.charAt(0).toUpperCase() + st.slice(1)) + '</h3><div class="stand-row">' +
          data.matrix.types.map(function (tp) {
            return btnHtml({ style: st, type: tp, label: st.charAt(0).toUpperCase() + st.slice(1) });
          }).join('') + '</div>';
      }).join('');
    }
    if (name === 'footer') {
      return '<h3>Футер формы</h3><div class="stand-row">' +
        btnHtml({ style: 'accent', type: 'filled', label: 'Сохранить', fullWidth: true }) + '</div>' +
        '<h3>Button group</h3>' + groupHtml({ buttons: [
          { style: 'neutral', type: 'outlined', label: 'Отмена' },
          { style: 'accent', type: 'filled', label: 'Сохранить' }
        ] });
    }
    return '';
  }

  function renderBlock(b, data, mode) {
    switch (b.type) {
      case 'matrix': {
        var states = b.states || data.matrix.states;
        var head = '<span class="stand-cap"></span>' + states.map(function (s) {
          return '<span class="stand-cap">' + esc(stateLabel(s)) + '</span>';
        }).join('');
        var rows = [head];
        data.matrix.styles.forEach(function (st) {
          rows.push('<div class="stand-style">' + esc(st.charAt(0).toUpperCase() + st.slice(1)) + '</div>');
          data.matrix.types.forEach(function (tp) {
            rows.push('<span class="stand-cap">' + esc(tp.charAt(0).toUpperCase() + tp.slice(1)) + '</span>');
            states.forEach(function (state) {
              var spec = { style: st, type: tp, state: state, label: 'Button' };
              if (state !== 'loading' && tp !== 'text') { spec.left = 'add'; spec.right = 'add'; }
              rows.push(btnHtml(spec));
            });
          });
        });
        var cols = (states.length + 1);
        return '<div class="stand-sect">' +
          (b.caption ? '<div class="stand-sect__title">' + esc(b.caption) + '</div>' : '') +
          '<div class="stand-matrix" style="grid-template-columns: max-content repeat(' + states.length + ', max-content)">' + rows.join('') + '</div>' +
          (b.note ? '<p class="stand-note">' + b.note + '</p>' : '') +
          '</div>';
      }

      case 'measure':
        return '<div class="stand-sect">' +
          (b.caption ? '<div class="stand-sect__title">' + esc(b.caption) + '</div>' : '') +
          '<table class="stand-measure" id="stand-measure"></table>' +
          (b.note ? '<p class="stand-note">' + b.note + '</p>' : '') +
          '</div>';

      case 'contrast':
        return '<p class="stand-note stand-contrast">' + b.text + '</p>';

      case 'cases': {
        var items = (b.items || []).map(function (it) {
          var inner = contentHtml(it.content);
          return '<div class="stand-case' + (it.caseClass ? ' ' + it.caseClass : '') + '">' +
            '<p class="stand-case__title">' + esc(it.title) + '</p>' + inner +
            (it.note ? '<p class="stand-note' + (it.warn ? ' stand-note--warn' : '') + '">' + it.note + '</p>' : '') +
            '</div>';
        }).join('');
        return '<div class="stand-sect">' +
          (b.caption ? '<div class="stand-sect__title">' + esc(b.caption) + '</div>' : '') +
          '<div class="stand-cases">' + items + '</div>' +
          (b.note ? '<p class="stand-note">' + b.note + '</p>' : '') +
          '</div>';
      }

      case 'groups': {
        var groups = (b.items || []).map(function (it) {
          return '<div><p class="stand-cap">' + esc(it.label) + '</p>' +
            groupHtml({ orientation: it.orientation, margins: it.margins, buttons: it.buttons }) +
            '</div>';
        }).join('');
        return '<div class="stand-sect">' +
          (b.caption ? '<div class="stand-sect__title">' + esc(b.caption) + '</div>' : '') +
          '<div class="stand-groups">' + groups + '</div>' +
          (b.note ? '<p class="stand-note">' + b.note + '</p>' : '') +
          '</div>';
      }

      case 'fabs': {
        var columns = b.columns || ['default', 'hover', 'press', 'disabled', 'loading'];
        var head = '<span class="stand-cap"></span>' + columns.map(function (s) {
          return '<span class="stand-cap">' + esc(stateLabel(s)) + '</span>';
        }).join('');
        var cells = [head];
        (b.rows || []).forEach(function (row) {
          cells.push('<span class="stand-cap" style="justify-self:start">' + esc(row.label) + '</span>');
          columns.forEach(function (col) {
            var spec = (row.cells || {})[col];
            cells.push(spec ? fabHtml(spec) : '<span class="stand-empty"></span>');
          });
        });
        return '<div class="stand-sect">' +
          (b.caption ? '<div class="stand-sect__title">' + esc(b.caption) + '</div>' : '') +
          '<div class="stand-fab-grid" style="grid-template-columns: max-content repeat(' + columns.length + ', max-content)">' + cells.join('') + '</div>' +
          (b.note ? '<p class="stand-note">' + b.note + '</p>' : '') +
          '</div>';
      }

      case 'bars': {
        var styles = b.styles || data.matrix.styles;
        var layouts = b.layouts || ['primary-only', 'primary-secondary'];
        var blocks = styles.map(function (st) {
          var pair = layouts.map(function (lay) {
            var cap = lay === 'primary-only' ? 'Primary only — 90' : 'Primary + Secondary — 142';
            return '<div><p class="stand-cap">' + cap + '</p>' + barHtml({ style: st, layout: lay }) + '</div>';
          }).join('');
          return '<div class="stand-sect"><div class="stand-sect__title">' + esc(st.charAt(0).toUpperCase() + st.slice(1)) + '</div>' +
            '<div class="stand-bars">' + pair + '</div></div>';
        }).join('');
        return '<div class="stand-sect">' +
          (b.caption ? '<div class="stand-sect__title">' + esc(b.caption) + '</div>' : '') +
          (b.note ? '<p class="stand-note" style="margin:0 0 16px">' + b.note + '</p>' : '') +
          '</div>' + blocks;
      }

      case 'platform': {
        var panels = (b.panels || []).map(function (p) {
          return '<div class="stand-mode" data-mode="' + p.mode + '" id="stand-panel-' + p.mode + '">' +
            '<p class="stand-mode__tag">data-mode="' + p.mode + '"' + (p.mode === 'desktop' ? ' (дефолт)' : '') + '</p>' +
            '<div class="stand-card">' + renderBlocks(p.blocks || ['sizes', 'styles', 'footer'], data) + '</div>' +
            '</div>';
        }).join('');
        return '<div class="stand-sect">' +
          (b.caption ? '<div class="stand-sect__title">' + esc(b.caption) + '</div>' : '') +
          '<div class="stand-panels">' + panels + '</div>' +
          (b.note ? '<p class="stand-note">' + b.note + '</p>' : '') +
          '</div>';
      }

      case 'invariant':
        return '<div class="stand-sect">' +
          (b.caption ? '<div class="stand-sect__title">' + esc(b.caption) + '</div>' : '') +
          '<div id="stand-invariant"></div>' +
          (b.note ? '<p class="stand-note">' + b.note + '</p>' : '') +
          '</div>';

      case 'touch':
        return '<div class="stand-sect" data-mode="mobile">' +
          (b.caption ? '<div class="stand-sect__title">' + esc(b.caption) + '</div>' : '') +
          '<div class="stand-touch">' + btnIconOnlyHtml({ style: 'accent', type: 'filled', icon: 'add' }) + '</div>' +
          (b.note ? '<p class="stand-note">' + b.note + '</p>' : '') +
          '</div>';

      default:
        return '';
    }
  }

  /* ── Замеры ───────────────────────────────────────────────── */

  function readSample(root) {
    var row = root.querySelector('[data-msize="m"]');
    if (!row) return null;
    var b = row.querySelector('.ds-btn');
    if (!b) return null;
    var icon = row.querySelector('.ds-icon-size');
    var cs = getComputedStyle(b);
    return {
      height: Math.round(b.getBoundingClientRect().height * 100) / 100 + 'px',
      padTop: cs.paddingTop,
      padLeft: cs.paddingLeft,
      gap: cs.gap && cs.gap !== 'normal' ? cs.gap : cs.columnGap,
      font: cs.fontSize,
      line: cs.lineHeight,
      icon: icon ? getComputedStyle(icon).fontSize : '—',
      radius: cs.borderTopLeftRadius,
      color: cs.backgroundColor + ' / ' + cs.color
    };
  }

  function num(v) {
    var n = parseFloat(v);
    return isNaN(n) ? null : n;
  }

  function measure(data) {
    var table = document.getElementById('stand-measure');
    var inv = document.getElementById('stand-invariant');
    if (!table) return;

    var dRoot = document.getElementById('stand-panel-desktop');
    var mRoot = document.getElementById('stand-panel-mobile');
    /* панели не отрисованы (вкладка закрыта) — мерить нечего */
    if (!dRoot || !mRoot || dRoot.hidden || mRoot.hidden) {
      table.innerHTML = '';
      if (inv) inv.innerHTML = '';
      return;
    }

    var d = readSample(dRoot);
    var m = readSample(mRoot);
    if (!d || !m) { table.innerHTML = ''; if (inv) inv.innerHTML = ''; return; }

    function verdict(mt) {
      if (!mt.figma || mt.figma === '—') return '<span>—</span>';
      var want = num(mt.figma);
      var got = num(m[mt.key]);
      var ok = want != null && got != null && Math.abs(got - want) < 0.6;
      return '<span class="' + (ok ? 'ok' : 'warn') + '">' + (ok ? 'совпадает' : 'расходится') + '</span>';
    }

    var head = '<thead><tr>' +
      '<th>Свойство</th><th>Размер</th><th>Desktop</th><th class="col-mobile">Mobile</th><th>Figma</th><th>Итог</th>' +
      '</tr></thead>';

    var body = '<tbody>' + (data.metrics || []).map(function (mt) {
      var tok = function (mode) {
        if (!mt.tokens) return '';
        var v = typeof mt.tokens === 'string' ? mt.tokens : mt.tokens[mode];
        return v ? '<span class="tok">' + esc(v) + '</span>' : '';
      };
      var desk = mt.tap ? 'нет' : esc(d[mt.key]) + tok('desktop');
      var mob = mt.tap ? '48×48, слой ::after' : esc(m[mt.key]) + tok('mobile');
      return '<tr><th scope="row">' + esc(mt.label) + '</th>' +
        '<td>' + esc(mt.size || '—') + '</td>' +
        '<td>' + desk + '</td>' +
        '<td class="col-mobile">' + mob + '</td>' +
        '<td>' + esc(mt.figma || '—') + '</td>' +
        '<td>' + verdict(mt) + '</td></tr>';
    }).join('') + '</tbody>';

    table.innerHTML = head + body;

    /* «не должно меняться»: цвет, радиус, иконка, кегль при смене режима */
    if (inv) {
      var rows = [
        { label: 'Цвет (заливка / текст)', key: 'color' },
        { label: 'Радиус', key: 'radius' },
        { label: 'Иконка', key: 'icon' },
        { label: 'Кегль', key: 'font' }
      ];
      inv.innerHTML = '<table class="stand-measure stand-measure--inv"><thead><tr>' +
        '<th>Свойство</th><th>Desktop</th><th class="col-mobile">Mobile</th><th>Итог</th>' +
        '</tr></thead><tbody>' + rows.map(function (r) {
          var same = String(d[r.key]) === String(m[r.key]);
          return '<tr><th scope="row">' + esc(r.label) + '</th>' +
            '<td>' + esc(d[r.key]) + '</td>' +
            '<td class="col-mobile">' + esc(m[r.key]) + '</td>' +
            '<td><span class="' + (same ? 'ok' : 'warn') + '">' + (same ? 'не изменилось' : 'дефект: поехало') + '</span></td></tr>';
        }).join('') + '</tbody></table>';
    }
  }

  /* ── Шапка, вкладки, разработчику ─────────────────────────── */

  function figmaUrl(data, node) {
    return 'https://www.figma.com/design/' + data.links.figmaFile + '?node-id=' + node;
  }

  function renderHeader(data) {
    var meta = [];
    if (data.subtitle) meta.push('<span class="demo-bar__sub">' + esc(data.subtitle) + '</span>');
    if (data.links && data.links.figma && data.links.figma.length) {
      meta.push('<span>Figma: ' + data.links.figma.map(function (f) {
        return '<a href="' + figmaUrl(data, f.node) + '" target="_blank" rel="noopener">' + esc(f.label) + '</a>';
      }).join(' · ') + '</span>');
    }
    if (data.links && data.links.tasks && data.links.tasks.length) {
      meta.push('<span>Задачи: ' + data.links.tasks.map(function (t) {
        return '<a href="' + esc(t.url) + '" target="_blank" rel="noopener">' + esc(t.label) + '</a>';
      }).join(' · ') + '</span>');
    }
    return '<div class="demo-bar">' +
      '<h1 class="demo-bar__title">' + esc(data.title) + ' — демо стенд</h1>' +
      meta.join('') +
      '</div>';
  }

  function renderTabs(root, data) {
    var tabs = data.tabs || [];
    var bar = make('div', 'ds-tabs');

    var panels = [];
    tabs.forEach(function (t, i) {
      var b = make('button', 'ds-tab' + (i === 0 ? ' ds-tab--active' : ''), esc(t.title));
      b.type = 'button';
      b.dataset.tab = t.id;
      bar.appendChild(b);

      var panel = make('section', 'stand-panel', renderBlocks(t.blocks, data));
      panel.id = 'stand-panel-' + t.id;
      /* режим: вкладка по умолчанию mobile; platform (t.mode === false)
         ставит режимы внутри своих панелей */
      if (t.mode !== false) panel.setAttribute('data-mode', t.mode || 'mobile');
      if (i !== 0) panel.hidden = true;
      panels.push(panel);
    });

    function select(idx) {
      var buttons = Array.prototype.slice.call(bar.querySelectorAll('.ds-tab'));
      buttons.forEach(function (x, i) { x.classList.toggle('ds-tab--active', i === idx); });
      panels.forEach(function (p, i) { p.hidden = i !== idx; });
      if (tabs[idx].blocks.some(function (b) { return b.type === 'measure'; })) measure(data);
    }

    bar.addEventListener('click', function (e) {
      var t = e.target.closest('.ds-tab');
      if (!t) return;
      select(Array.prototype.indexOf.call(bar.children, t));
    });

    root.appendChild(bar);
    var main = make('main', 'stand-main');
    panels.forEach(function (p) { main.appendChild(p); });
    root.appendChild(main);
    /* замеры — только после загрузки css: до этого computed style пустой;
       там же дозаполняем иконки (mask-правила к этому моменту уже есть) */
    if (document.readyState === 'complete') measure(data);
    else window.addEventListener('load', function () {
      if (window.DSIcons) window.DSIcons.apply();
      measure(data);
    });
  }

  function renderDev(root, data) {
    if (!data.dev) return;
    var d = data.dev;
    root.insertAdjacentHTML('beforeend',
      '<footer class="stand-dev">' +
        '<h2>Для разработчика</h2>' +
        (d.cssPath ? '<p class="stand-cap"><code>' + esc(d.cssPath) + '</code></p>' : '') +
      '</footer>');
  }

  function render(data) {
    loadAssets();
    document.body.innerHTML = '';
    document.body.className = 'stand-page';
    document.title = data.title + ' — демо стенд (mobile)';
    /* полоса стенда — как .demo-bar у веб-стендов */
    document.body.insertAdjacentHTML('beforeend', renderHeader(data));
    var root = make('div', 'view');
    document.body.appendChild(root);
    renderTabs(root, data);
    renderDev(root, data);
  }

  window.DSStand = { render: render };
})();
