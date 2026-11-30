<script>
  /* выбор сегментов — как на веб-стенде (applySel + data-bt) */
/* переключение сегментов: filled — акцентный контент, outlined — акцентная заливка */
  function applySel(seg, on, style) {
    var isIcon = seg.classList.contains('ds-btn-icon');
    if (style === 'outlined') {
      if (isIcon) {
        seg.classList.toggle('ds-btn-icon--accent', on);
        seg.classList.toggle('ds-btn-icon--filled', on);
        seg.classList.toggle('ds-btn-icon--neutral', !on);
        seg.classList.toggle('ds-btn-icon--text', !on);
      } else {
        seg.classList.toggle('ds-btn--accent', on);
        seg.classList.toggle('ds-btn--filled', on);
        seg.classList.toggle('ds-btn--neutral', !on);
        seg.classList.toggle('ds-btn--text', !on);
      }
    } else {
      seg.classList.toggle('snap-seg-sel', on);
    }
  }
  document.querySelectorAll('[data-bt]').forEach(function (root) {
    var style = root.getAttribute('data-bt');
    var multi = root.hasAttribute('data-bt-multi');
    root.addEventListener('click', function (e) {
      var seg = e.target.closest('[data-seg]');
      if (!seg || seg.disabled || root.hasAttribute('data-bt-static')) return;
      var wasSel = (style === 'outlined')
        ? seg.classList.contains('ds-btn-icon--accent') || seg.classList.contains('ds-btn--accent')
        : seg.classList.contains('snap-seg-sel');
      if (!multi) {
        root.querySelectorAll('[data-seg]').forEach(function (s) { if (s !== seg) applySel(s, false, style); });
      }
      applySel(seg, multi ? !wasSel : true, style);
    });
  });
</script>

<script>
(function () {
  'use strict';
  var SIZES = ['m', 's', 'xs'];

  /* ARIA: корень — группа, сегменты — кнопки с aria-pressed.
     В разметке примера состояние уже проставлено (aria-pressed), JS его НЕ выдумывает:
     он только добирает атрибуты у наборов, которые строятся кодом (вкладка «Desktop / Mobile»),
     и меняет state при клике (см. applySel выше). */
  function isSel(seg) {
    var explicit = seg.getAttribute('aria-pressed');
    if (explicit === 'true' || explicit === 'false') return explicit === 'true';
    return seg.classList.contains('snap-seg-sel') ||
      seg.classList.contains('ds-btn--accent') || seg.classList.contains('ds-btn-icon--accent');
  }
  function initAria() {
    document.querySelectorAll('.ds-button-toggle').forEach(function (root) {
      if (!root.hasAttribute('role')) root.setAttribute('role', 'group');
      if (!root.getAttribute('aria-label')) root.setAttribute('aria-label', 'Button toggle');
    });
    document.querySelectorAll('[data-seg]').forEach(function (seg) {
      if (!seg.getAttribute('type')) seg.setAttribute('type', 'button');
      if (!seg.hasAttribute('aria-pressed')) seg.setAttribute('aria-pressed', isSel(seg) ? 'true' : 'false');
    });
  }

  /* живой замер переполнения для примера с 6 сегментами */
  function fillOverflow() {
    var root = document.getElementById('bt-overflow');
    var out = document.getElementById('bt-overflow-readout');
    if (!root || !out) return;
    if (!root.clientWidth) return; /* панель скрыта — не затираем последний замер нулями */
    var cs = getComputedStyle(root);
    out.textContent = 'Замер: корень ' + root.clientWidth + ' px (видимая часть) · контент ' +
      root.scrollWidth + ' px · прокрутка ' + Math.max(0, root.scrollWidth - root.clientWidth) +
      ' px · overflow-x: ' + cs.overflowX + ' · touch-action: ' + cs.touchAction +
      ' · overscroll-behavior-x: ' + cs.overscrollBehaviorX +
      ' · ширина страницы ' + document.documentElement.clientWidth + ' px (по горизонтали не едет)';
  }


  /* режимы: тот же набор в двух data-mode */
  function toggle(size, type) {
    var icon = type === 'icon';
    var style = 'filled';
    var mods = 'ds-button-toggle--' + style + ' ds-button-toggle--' + type + (size === 'm' ? '' : ' ds-button-toggle--' + size);
    var html = '<div class="ds-button-toggle ' + mods + '" data-bt="' + style + '" data-msize="' + size + '" data-mt="' + type + '" data-bt-static role="group" aria-label="Button toggle">';
    for (var i = 0; i < 3; i++) {
      var sel = i === 0;
      if (icon) {
        html += '<button type="button" class="ds-btn-icon ds-btn-icon--' + size + ' ' +
          (sel ? 'ds-btn-icon--accent ds-btn-icon--filled' : 'ds-btn-icon--neutral ds-btn-icon--text') +
          '" data-seg aria-pressed="' + (sel ? 'true' : 'false') + '"><span class="ds-btn-icon__icon"><svg class="i-add" data-ds-icon="1" aria-hidden="true" focusable="false"></svg></span></button>';
      } else {
        html += '<button type="button" class="ds-btn ds-btn--' + size + ' ' +
          (sel ? 'ds-btn--accent ds-btn--filled' : 'ds-btn--neutral ds-btn--text') +
          '" data-seg aria-pressed="' + (sel ? 'true' : 'false') + '"><span class="ds-btn__label">Button</span></button>';
      }
    }
    return html + '</div>';
  }
  function buildModes() {
    ['desktop', 'mobile'].forEach(function (mode) {
      var root = document.getElementById('mode-' + mode);
      if (!root) return;
      var html = '<p class="snap-mode__tag">data-mode="' + mode + '"</p>';
      SIZES.forEach(function (size) {
        html += '<div class="snap-col">' +
          '<p class="snap-cap">Text · ' + size.toUpperCase() + '</p>' + toggle(size, 'text') +
          '<p class="snap-cap">Icon · ' + size.toUpperCase() + '</p>' + toggle(size, 'icon') +
          '</div>';
      });
      root.innerHTML = html;
    });
  }

  /* замеры из браузера */
  var SPACE = { 4: '--ds-space-1x', 6: '--ds-space-1-5x', 8: '--ds-space-2x', 10: '--ds-space-2-5x', 12: '--ds-space-3x', 14: '--ds-space-3-5x', 16: '--ds-space-4x' };
  var SIZE_TOKEN = { 16: '--ds-size-4x', 20: '--ds-size-5x' };
  var RADIUS = { 8: '--ds-radius-2x', 12: '--ds-radius-3x' };
  var FONT = { m: '--ds-button-m-size-text-size', s: '--ds-button-s-size-text-size', xs: '--ds-button-xs-size-text-size' };
  var ROWS = [
    { key: 'height', label: 'height' },
    { key: 'padTop', label: 'padding-top', tok: 'space' },
    { key: 'padRight', label: 'padding-right', tok: 'space' },
    { key: 'padBottom', label: 'padding-bottom', tok: 'space' },
    { key: 'padLeft', label: 'padding-left', tok: 'space' },
    { key: 'font', label: 'font-size / font-weight', tok: 'font' },
    { key: 'line', label: 'line-height' },
    { key: 'icon', label: 'icon-size', tok: 'size' },
    { key: 'radius', label: 'border-radius', tok: 'radius' },
    { key: 'gap', label: 'gap', tok: 'space' },
    { key: 'touch', label: 'touch-target' }
  ];

  function read(mode, size, type) {
    var root = document.querySelector('#mode-' + mode + ' .ds-button-toggle[data-msize="' + size + '"][data-mt="' + type + '"]');
    if (!root) return null;
    var seg = root.querySelector('[data-seg]');
    var label = seg.querySelector('.ds-btn__label');
    var iconEl = seg.querySelector('.ds-btn-icon__icon');
    var rc = getComputedStyle(root), sc = getComputedStyle(seg);
    var after = getComputedStyle(seg, '::after');
    var px = function (v) { return Math.round(parseFloat(v)); };
    return {
      rootHeight: Math.round(root.getBoundingClientRect().height),
      height: Math.round(seg.getBoundingClientRect().height),
      padTop: px(sc.paddingTop), padRight: px(sc.paddingRight),
      padBottom: px(sc.paddingBottom), padLeft: px(sc.paddingLeft),
      font: label ? px(getComputedStyle(label).fontSize) : null,
      weight: label ? getComputedStyle(label).fontWeight : null,
      line: label ? px(getComputedStyle(label).lineHeight) : null,
      icon: iconEl ? px(getComputedStyle(iconEl).width) : null,
      radius: px(sc.borderTopLeftRadius),
      gap: px(rc.columnGap || rc.gap),
      touch: (after.content && after.content !== 'none') ? '48×48, слой ::after' : null,
      size: size
    };
  }

  function tokFor(row, rec, mode) {
    if (!rec) return '';
    if (row.tok === 'space') return SPACE[rec[row.key]] || '';
    if (row.tok === 'radius') return RADIUS[rec[row.key]] || '';
    if (row.tok === 'size') return SIZE_TOKEN[rec[row.key]] || '';
    if (row.tok === 'font') return rec.font == null ? '' : (FONT[rec.size] || '');
    if (row.key === 'line') return rec.line === 20 ? '--ds-typography-body-line-height-s' : '';
    return '';
  }

  function cell(t, i, row) {
    if (!t) return '<td>—</td>';
    var v;
    if (row.key === 'font') v = t.font == null ? '—' : t.font + ' · ' + t.weight;
    else if (row.key === 'icon') v = i && i.icon != null ? i.icon : '—';
    else if (row.key === 'touch') v = t.touch || '—';
    else v = t[row.key] == null ? '—' : t[row.key];
    var tok = tokFor(row, row.key === 'icon' ? (i || t) : t);
    return '<td>' + v + (tok ? '<span class="tok">' + tok + '</span>' : '') + '</td>';
  }

  function fillTable() {
    var table = document.getElementById('toggle-measure');
    if (!table) return;
    var head = '<colgroup><col style="width: 110px;"><col><col><col><col><col><col></colgroup>' +
      '<thead>' +
      '<tr><th rowspan="2">Свойство</th><th colspan="2">M</th><th colspan="2">S</th><th colspan="2">XS</th></tr>' +
      '<tr><th>Desktop</th><th>Mobile</th><th>Desktop</th><th>Mobile</th><th>Desktop</th><th>Mobile</th></tr></thead>';
    var body = ROWS.map(function (row) {
      var cells = '';
      SIZES.forEach(function (size) {
        cells += cell(read('desktop', size, 'text'), read('desktop', size, 'icon'), row);
        cells += cell(read('mobile', size, 'text'), read('mobile', size, 'icon'), row);
      });
      return '<tr><th scope="row">' + row.label + '</th>' + cells + '</tr>';
    }).join('');
    table.innerHTML = head + '<tbody>' + body + '</tbody>';
  }

  function measure() {
    var panel = document.querySelector('[data-vpanel="platform"]');
    if (!panel || panel.hidden) return;
    fillTable();
  }

  buildModes();
  initAria();
  if (window.DSIcons) window.DSIcons.apply();
  fillOverflow();
  window.addEventListener('load', fillOverflow);
  window.addEventListener('resize', fillOverflow);
  /* хук общего скрипта вкладок: замеры платформы и живой замер переполнения */
  window.__standMeasure = function () {
    measure();
    fillOverflow();
  };
})();
</script>
