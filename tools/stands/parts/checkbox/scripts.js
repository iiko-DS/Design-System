<script>
  /* таблица замеров Desktop / Mobile — значения из браузера */
  (function () {
    function read(root) {
      var row = root.querySelector('.ds-checkbox');
      if (!row) return null;
      var box = row.querySelector('.ds-checkbox__box');
      var label = row.querySelector('.ds-checkbox__label');
      var rs = getComputedStyle(row), ls = label ? getComputedStyle(label) : null, bs = getComputedStyle(box);
      var r = row.getBoundingClientRect(), b = box.getBoundingClientRect();
      return {
        height: Math.round(r.height * 10) / 10,
        padTop: rs.paddingTop, padRight: rs.paddingRight, padBottom: rs.paddingBottom, padLeft: rs.paddingLeft,
        font: ls ? ls.fontSize + ' / ' + ls.fontWeight : '—',
        line: ls ? ls.lineHeight : '—',
        icon: Math.round(b.width) + '×' + Math.round(b.height),
        radius: bs.borderTopLeftRadius === '0px' ? '—' : bs.borderTopLeftRadius,
        gap: rs.columnGap && rs.columnGap !== 'normal' ? rs.columnGap : '—'
      };
    }
    function build() {
      var table = document.getElementById('cb-measure');
      var d = document.getElementById('cb-mode-desktop');
      var m = document.getElementById('cb-mode-mobile');
      if (!table || !d || !m) return;
      var a = read(d), b = read(m);
      var head = '<thead><tr><th rowspan="2">Свойство</th><th colspan="2">M</th></tr><tr><th>Desktop</th><th class="col-mobile">Mobile</th></tr></thead>';
      function row(label, key) {
        return '<tr><th scope="row">' + label + '</th><td>' + (a ? a[key] : '—') + '</td><td class="col-mobile">' + (b ? b[key] : '—') + '</td></tr>';
      }
      table.innerHTML = head + '<tbody>' +
        row('height', 'height') + row('padding-top', 'padTop') + row('padding-right', 'padRight') +
        row('padding-bottom', 'padBottom') + row('padding-left', 'padLeft') +
        row('font-size / font-weight', 'font') + row('line-height', 'line') +
        row('icon-size', 'icon') + row('border-radius', 'radius') + row('gap', 'gap') +
        '<tr><th scope="row">touch-target</th><td>—</td><td class="col-mobile">вся строка, 48</td></tr></tbody>';
      var verify = document.getElementById('cb-verify');
      if (verify) {
        verify.innerHTML = 'Figma: мобильного набора <b>Checkbox_mob</b> пока нет — сверяем значения кода: строка <b>' + (b ? b.height : '—') + '</b>, маркер <b>' + (b ? b.icon : '—') + '</b>, подпись 14/20. Маркер и подпись на мобиле не меняются, растёт только строка: 20 → 48.';
      }
    }
    window.__standMeasure = build;
    if (document.readyState === 'complete') build(); else window.addEventListener('load', build);
  })();
</script>
