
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
      var inv = document.getElementById('snap-invariant');
      var dRoot = document.getElementById('mode-desktop');
      var mRoot = document.getElementById('mode-mobile');
      if (!table || !dRoot || !mRoot) return;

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
        { key: 'touch', label: 'touch-target' }
      ];

      var head = '<colgroup><col style="width: 110px;"><col><col><col><col><col><col></colgroup>' +
        '<thead>' +
        '<tr><th rowspan="2">Свойство</th>' +
        '<th colspan="2">M</th><th colspan="2">S</th><th colspan="2">XS</th></tr>' +
        '<tr><th>Desktop</th><th class="col-mobile">Mobile</th>' +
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

      var mismatch = [];
      var body = '<tbody>' + ROWS.map(function (r) {
        var cells = '';
        SIZES.forEach(function (s) {
          cells += '<td>' + cellHtml(r.key, 'desktop', s) + '</td>' +
            '<td class="col-mobile">' + cellHtml(r.key, 'mobile', s) + '</td>';
          if (s === 'm' && data.mobile.m[r.key] !== FIGMA[r.key]) {
            mismatch.push(r.label + ': в коде ' + data.mobile.m[r.key] + ', в макете ' + FIGMA[r.key]);
          }
        });
        return '<tr><th scope="row">' + r.label + '</th>' + cells + '</tr>';
      }).join('') + '</tbody>';

      table.innerHTML = head + body;

      if (diff) {
        diff.textContent = mismatch.length
          ? 'Расхождения с макетом Button_mob: ' + mismatch.join('; ') + '.'
          : 'Расхождений с макетом Button_mob нет.';
      }

      if (inv) {
        var invRows = [
          { label: 'Цвет (заливка / текст)', key: 'color' },
          { label: 'border-radius', key: 'radius' },
          { label: 'icon-size', key: 'icon' },
          { label: 'font-size / font-weight', key: 'font' }
        ];
        inv.innerHTML = '<table class="snap-measure"><thead><tr>' +
          '<th>Свойство</th><th>Desktop</th><th class="col-mobile">Mobile</th><th>Вердикт</th>' +
          '</tr></thead><tbody>' + invRows.map(function (r) {
            var same = String(data.desktop.m[r.key]) === String(data.mobile.m[r.key]);
            return '<tr><th scope="row">' + r.label + '</th>' +
              '<td>' + data.desktop.m[r.key] + '</td><td class="col-mobile">' + data.mobile.m[r.key] + '</td>' +
              '<td><span class="' + (same ? 'ok' : 'warn') + '">' + (same ? 'не изменилось' : 'дефект: поехало') + '</span></td></tr>';
          }).join('') + '</tbody></table>';
      }
    }

    document.querySelectorAll('.ds-tab[data-vtab]').forEach(function (t) {
      t.addEventListener('click', function () { setTimeout(run, 0); });
    });
    if (document.readyState === 'complete') run();
    else window.addEventListener('load', function () {
      if (window.DSIcons) window.DSIcons.apply();
      run();
    });
  })();
</script>