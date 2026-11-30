<script>
  /* Замеры вкладки Desktop / Mobile — снимаются из браузера.
     Шапка в две строки: Свойство · M/S/XS → Desktop/Mobile на размер.
     «ok» в ячейке — значение совпало с макетом Button_mob. */
  (function () {
    var SIZES = ['m', 's', 'xs'];

    /* токены под значениями (как в ДС): режим → размер */
    var TOKENS = {
      padTop: {
        desktop: { m: '--ds-space-2x', s: '--ds-space-1x', xs: '--ds-space-1x' },
        mobile: { m: '--ds-space-3x', s: '--ds-space-1x', xs: '--ds-space-1x' }
      },
      padRight: {
        desktop: { m: '--ds-space-3x', s: '--ds-space-2x', xs: '--ds-space-1-5x' },
        mobile: { m: '--ds-space-4x', s: '--ds-space-2x', xs: '--ds-space-1-5x' }
      },
      padBottom: {
        desktop: { m: '--ds-space-2x', s: '--ds-space-1x', xs: '--ds-space-1x' },
        mobile: { m: '--ds-space-3x', s: '--ds-space-1x', xs: '--ds-space-1x' }
      },
      padLeft: {
        desktop: { m: '--ds-space-3x', s: '--ds-space-2x', xs: '--ds-space-1-5x' },
        mobile: { m: '--ds-space-4x', s: '--ds-space-2x', xs: '--ds-space-1-5x' }
      },
      gap: {
        desktop: { m: '--ds-space-2x', s: '--ds-space-1x', xs: '--ds-space-1x' },
        mobile: { m: '--ds-space-2x', s: '--ds-space-1x', xs: '--ds-space-1x' }
      },
      font: {
        desktop: { m: '--ds-typography-font-size-3-5x', s: '--ds-typography-font-size-3-5x', xs: '--ds-typography-caption-font-size-l' },
        mobile: { m: '--ds-typography-body-font-size-s', s: '--ds-typography-body-font-size-s', xs: '--ds-typography-caption-font-size-l' }
      },
      line: {
        desktop: { m: '--ds-typography-body-line-height-s', s: '--ds-typography-body-line-height-s', xs: '--ds-typography-body-line-height-s' },
        mobile: { m: '--ds-typography-body-line-height-s', s: '--ds-typography-body-line-height-s', xs: '--ds-typography-body-line-height-s' }
      },
      icon: {
        desktop: { m: '--ds-button-m-size-icon-size', s: '--ds-button-m-size-icon-size', xs: '--ds-button-xs-size-icon-size' },
        mobile: { m: '--ds-button-m-size-icon-size', s: '--ds-button-m-size-icon-size', xs: '--ds-button-xs-size-icon-size' }
      },
      radius: {
        desktop: { m: '--ds-radius-2x', s: '--ds-radius-2x', xs: '--ds-radius-2x' },
        mobile: { m: '--ds-radius-2x', s: '--ds-radius-2x', xs: '--ds-radius-2x' }
      }
    };

    /* эталон макета Button_mob — только M */
    var FIGMA = {
      height: '44',
      padTop: '12px',
      padRight: '16px',
      padBottom: '12px',
      padLeft: '16px',
      gap: '8px',
      font: '14px · 500',
      line: '20px',
      icon: '20px',
      radius: '8px',
      touch: '48×48'
    };

    function read(root, mode, size) {
      var row = root.querySelector('[data-msize="' + size + '"]');
      var b = row && row.querySelector('.ds-btn');
      if (!b) return null;
      var iconEl = row.querySelector('.ds-icon-size');
      var cs = getComputedStyle(b);
      return {
        height: String(Math.round(parseFloat(cs.height) * 100) / 100).replace('.0', ''),
        padTop: cs.paddingTop,
        padRight: cs.paddingRight,
        padBottom: cs.paddingBottom,
        padLeft: cs.paddingLeft,
        gap: cs.gap && cs.gap !== 'normal' ? cs.gap : cs.columnGap,
        font: cs.fontSize + ' · ' + cs.fontWeight,
        line: cs.lineHeight,
        icon: iconEl ? getComputedStyle(iconEl).fontSize : '—',
        radius: cs.borderTopLeftRadius,
        touch: mode === 'mobile' ? '48×48' : '—',
        color: cs.backgroundColor + ' / ' + cs.color
      };
    }

    function run() {
      var table = document.getElementById('snap-measure');
      var diff = document.getElementById('snap-diff');
      var dRoot = document.getElementById('mode-desktop');
      var mRoot = document.getElementById('mode-mobile');
      if (!table || !dRoot || !mRoot) return;
      /* панель скрыта → computed height = auto → в таблице NaN. Меряем только видимую. */
      if (dRoot.getBoundingClientRect().width === 0) return;

      var data = { desktop: {}, mobile: {} };
      ['desktop', 'mobile'].forEach(function (mode) {
        var root = mode === 'desktop' ? dRoot : mRoot;
        SIZES.forEach(function (s) { data[mode][s] = read(root, mode, s); });
      });
      if (!data.mobile.m || !data.desktop.m) return;

      var ROWS = [
        { key: 'height', label: 'height' },
        { key: 'padTop', label: 'padding-top' },
        { key: 'padRight', label: 'padding-right' },
        { key: 'padBottom', label: 'padding-bottom' },
        { key: 'padLeft', label: 'padding-left' },
        { key: 'font', label: 'font-size / font-weight' },
        { key: 'line', label: 'line-height' },
        { key: 'icon', label: 'icon-size' },
        { key: 'radius', label: 'border-radius' },
        { key: 'gap', label: 'gap' },
        { key: 'touch', label: 'touch-target' },
        { key: 'color', label: 'цвет (заливка / текст)' }
      ];

      /* Колонка Figma — эталон набора Button_mob (только M). */
      var head = '<colgroup><col style="width: 140px;"><col><col><col><col><col><col><col></colgroup>' +
        '<thead>' +
        '<tr><th rowspan="2">Свойство</th>' +
        '<th colspan="3">M</th><th colspan="2">S</th><th colspan="2">XS</th></tr>' +
        '<tr><th>Desktop</th><th class="col-mobile">Mobile</th><th class="col-figma">Figma</th>' +
        '<th>Desktop</th><th class="col-mobile">Mobile</th>' +
        '<th>Desktop</th><th class="col-mobile">Mobile</th></tr>' +
        '</thead>';

      function cellHtml(rowKey, mode, size) {
        var rec = data[mode][size];
        if (!rec) return '—';
        var value = rec[rowKey];
        var tok = TOKENS[rowKey] ? '<span class="tok">' + TOKENS[rowKey][mode][size] + '</span>' : '';
        return value + tok;
      }

      function figmaCell(rowKey) {
        if (FIGMA[rowKey] === undefined) return '<td class="col-figma">—</td>';
        var same = String(data.mobile.m[rowKey]) === String(FIGMA[rowKey]);
        return '<td class="col-figma">' + FIGMA[rowKey] +
          ' <span class="' + (same ? 'ok' : 'warn') + '">' + (same ? '✓' : '≠') + '</span></td>';
      }

      var mismatch = [];
      var body = '<tbody>' + ROWS.map(function (r) {
        var cells = '';
        SIZES.forEach(function (s) {
          cells += '<td>' + cellHtml(r.key, 'desktop', s) + '</td>' +
            '<td class="col-mobile">' + cellHtml(r.key, 'mobile', s) + '</td>';
          if (s === 'm') {
            cells += figmaCell(r.key);
            if (FIGMA[r.key] !== undefined && String(data.mobile.m[r.key]) !== String(FIGMA[r.key])) {
              mismatch.push(r.label + ': в коде ' + data.mobile.m[r.key] + ', в макете ' + FIGMA[r.key]);
            }
          }
        });
        return '<tr><th scope="row">' + r.label + '</th>' + cells + '</tr>';
      }).join('') + '</tbody>';

      table.innerHTML = head + body;

      if (diff) {
        diff.textContent = mismatch.length
          ? 'Figma (Button_mob, M): расхождения — ' + mismatch.join('; ') + '.'
          : 'Figma (Button_mob, M): расхождений нет — код совпадает с макетом.';
      }

    }

    window.__standRunners = window.__standRunners || [];
    window.__standRunners.push(run);
    if (document.readyState === 'complete') run();
    else window.addEventListener('load', function () {
      if (window.DSIcons) window.DSIcons.apply();
      run();
    });
  })();
</script>

<script>
  /* Button icon: таблица Desktop/Mobile и проверка стыковки тач-слоёв — снимается из браузера. */
  (function () {
    function readIcon(root) {
      var b = root.querySelector('.ds-btn-icon');
      if (!b) return null;
      var cs = getComputedStyle(b);
      var ic = b.querySelector('.ds-btn-icon__icon');
      var a = getComputedStyle(b, '::after');
      var rect = b.getBoundingClientRect();
      var iconW = ic ? Math.round(ic.getBoundingClientRect().width) : null;
      return {
        size: Math.round(rect.width) + '×' + Math.round(rect.height),
        pad: cs.paddingTop + ' / ' + cs.paddingLeft,
        icon: iconW + ' px',
        radius: cs.borderTopLeftRadius,
        touch: (a.content && a.content !== 'none' && parseFloat(a.minWidth) > rect.width) ? a.minWidth + '×' + a.minHeight + ', слой ::after' : '— (слоя нет)',
        name: b.getAttribute('aria-label') ? '«' + b.getAttribute('aria-label') + '»' : 'НЕТ — дефект',
        afterW: parseFloat(a.minWidth) || 0,
        gap: parseFloat(cs.gap || '0') || 0,
        element: b
      };
    }

    function runIconBlock() {
      var table = document.getElementById('bi-measure');
      var dRoot = document.getElementById('bi-mode-desktop');
      var mRoot = document.getElementById('bi-mode-mobile');
      if (!table || !dRoot || !mRoot) return;
      /* скрытая панель даёт rect = 0 — не пишем нули в таблицу */
      if (!dRoot.getBoundingClientRect().width) return;
      var d = readIcon(dRoot), m = readIcon(mRoot);
      if (!d || !m) return;
      var ROWS = [
        { key: 'size', label: 'Габарит' },
        { key: 'pad', label: 'padding (top / left)' },
        { key: 'icon', label: 'Иконка' },
        { key: 'radius', label: 'border-radius' },
        { key: 'touch', label: 'Тач-слой' },
        { key: 'name', label: 'aria-label' }
      ];
      table.innerHTML =
        '<colgroup><col style="width: 150px;"><col><col></colgroup>' +
        '<thead><tr><th>Свойство</th><th>Desktop</th><th class="col-mobile">Mobile</th></tr></thead><tbody>' +
        ROWS.map(function (r) {
          return '<tr><th scope="row">' + r.label + '</th><td>' + d[r.key] +
            '</td><td class="col-mobile">' + m[r.key] + '</td></tr>';
        }).join('') + '</tbody>';

      // соседние кнопки: заход слоя правой в габарит левой = 24 − size/2 − gap
      var note = document.getElementById('bi-neighbours');
      var host = document.querySelector('#bi-neighbours') && document.querySelector('.snap-touch .ds-btn-icon-group');
      if (!note || !host) return;
      var btns = host.querySelectorAll('.ds-btn-icon');
      if (btns.length < 2) return;
      var r0 = btns[0].getBoundingClientRect(), r1 = btns[1].getBoundingClientRect();
      var a0 = getComputedStyle(btns[0], '::after');
      var layer = parseFloat(a0.minWidth) || 0;
      var gap = Math.round((r1.left - r0.right) * 100) / 100;
      var size = Math.round(r0.width);
      var protrusion = Math.round(((layer - size) / 2) * 100) / 100;
      var intrusion = Math.round((layer / 2 - size / 2 - gap) * 100) / 100;
      note.textContent = 'Слой ::after ' + layer + '×' + layer + ' на кнопке ' + size +
        ': выступ ' + protrusion + ' px с каждой стороны, зазор между кнопками ' + gap +
        '. Заход слоя правой кнопки в габарит левой = 24 − ' + (size / 2) + ' − ' + gap + ' = ' +
        (intrusion > 0
          ? intrusion + ' px — правый сосед забирает эту полоску (мёртвой зоны нет: каждая точка принадлежит кому-то из двух).'
          : '0 px — слои ровно стыкуются по границе зазора, перекрытия нет.');
    }

    window.__standRunners = window.__standRunners || [];
    window.__standRunners.push(runIconBlock);
    if (document.readyState === 'complete') runIconBlock();
    else window.addEventListener('load', runIconBlock);
  })();
</script>

<script>
  /* FAB: замеры из браузера — один режим (mobile), под таблицей — статичный FAB. */
  (function () {
    function runFab() {
      var table = document.getElementById('fab-measure');
      var el = document.querySelector('#fab-block .ds-fab');
      if (!table || !el) return;
      if (!el.getBoundingClientRect().width) return;
      var cs = getComputedStyle(el);
      var icon = el.querySelector('.ds-fab__icon');
      var ic = icon ? icon.getBoundingClientRect() : null;
      var rect = el.getBoundingClientRect();
      var after = getComputedStyle(el, '::after');
      var layer = parseFloat(after.minWidth) || 0;
      var rows = [
        ['Габарит', Math.round(rect.width) + '×' + Math.round(rect.height)],
        ['padding (top / left)', cs.paddingTop + ' / ' + cs.paddingLeft],
        ['Иконка', ic ? Math.round(ic.width) + ' px' : '—'],
        ['border-radius', cs.borderTopLeftRadius],
        ['Тач-слой', layer > rect.width ? layer + '×' + layer + ', слой ::after' : Math.round(rect.width) + '×' + Math.round(rect.height) + ' (сама кнопка)']
      ];
      table.innerHTML = '<thead><tr><th>Свойство</th><th class="col-mobile">Mobile</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td class="col-mobile">' + r[1] + '</td></tr>'; }).join('') + '</tbody>';
    }
    window.__standRunners = window.__standRunners || [];
    window.__standRunners.push(runFab);
    if (document.readyState === 'complete') runFab();
    else window.addEventListener('load', function () { if (window.DSIcons) window.DSIcons.apply(); runFab(); });
  })();
</script>
<script>
  /* замеры всех блоков вкладки Desktop / Mobile — по хуку общего скрипта вкладок */
  window.__standMeasure = function () {
    (window.__standRunners || []).forEach(function (f) { f(); });
  };
</script>
