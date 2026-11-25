
<script>
(function () {
  'use strict';

  /* та же горизонтальная группа в контейнере 375 — где она переносится */
  var groupPanel = document.querySelector('[data-vpanel="checkbox-group"]');
  if (groupPanel) {
    var horiz = groupPanel.querySelector('.ds-checkbox-group--horizontal');
    if (horiz) {
      var frame = document.createElement('div');
      frame.className = 'snap-frame375';
      frame.style.marginTop = '16px';
      frame.appendChild(horiz.cloneNode(true));
      groupPanel.querySelector('.snap-sect').appendChild(frame);
    }
  }

  /* блоки desktop и mobile — один и тот же код */
  var LONG = 'Согласен с условиями обработки персональных данных';
  function block(mode) {
    var root = document.getElementById('mode-' + mode);
    if (!root) return;
    root.innerHTML = '<p class="mode__tag">data-mode="' + mode + '"</p>' +
      '<div class="snap-col">' +
      '<label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox"><span class="ds-checkbox__box"></span><span class="ds-checkbox__label">Checkbox label</span></label>' +
      '<label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox" checked><span class="ds-checkbox__box"></span><span class="ds-checkbox__label">' + LONG + '</span></label>' +
      '<div class="snap-label-slot"></div>' +
      '</div>';
    var slot = root.querySelector('.snap-label-slot');
    var src = document.querySelector('[data-vpanel="checkbox-label"] .ds-checkbox-label');
    if (slot && src) slot.appendChild(src.cloneNode(true));
  }
  block('desktop');
  block('mobile');

  /* замеры из браузера */
  var ROWS = [
    { key: 'height', label: 'height' },
    { key: 'padTop', label: 'padding-top' },
    { key: 'padRight', label: 'padding-right' },
    { key: 'padBottom', label: 'padding-bottom' },
    { key: 'padLeft', label: 'padding-left' },
    { key: 'font', label: 'font-size / font-weight', tok: '--ds-typography-font-size-3-5x' },
    { key: 'line', label: 'line-height', tok: '--ds-typography-line-height-5x' },
    { key: 'icon', label: 'icon-size', tok: '--ds-size-5x' },
    { key: 'radius', label: 'border-radius' },
    { key: 'gap', label: 'gap', tok: '--ds-space-2x' },
    { key: 'touch', label: 'touch-target' }
  ];

  function read(mode) {
    var root = document.querySelector('#mode-' + mode + ' .ds-checkbox');
    if (!root) return null;
    var box = root.querySelector('.ds-checkbox__box');
    var lab = root.querySelector('.ds-checkbox__label');
    var cs = getComputedStyle(root), bs = getComputedStyle(box), ls = getComputedStyle(lab);
    var px = function (v) { return Math.round(parseFloat(v)); };
    var gap = cs.columnGap && cs.columnGap !== 'normal' && parseFloat(cs.columnGap) > 0
      ? px(cs.columnGap)
      : Math.round(lab.getBoundingClientRect().left - box.getBoundingClientRect().right);
    return {
      height: Math.round(root.getBoundingClientRect().height),
      padTop: px(cs.paddingTop), padRight: px(cs.paddingRight),
      padBottom: px(cs.paddingBottom), padLeft: px(cs.paddingLeft),
      font: px(ls.fontSize), weight: ls.fontWeight, line: px(ls.lineHeight),
      icon: Math.round(box.getBoundingClientRect().width),
      radius: px(bs.borderTopLeftRadius),
      gap: gap,
      touch: mode === 'mobile' ? 'строка 48 (min-height)' : null
    };
  }

  function cell(rec, row) {
    if (!rec) return '<td>—</td>';
    var v;
    if (row.key === 'font') v = rec.font + ' · ' + rec.weight;
    else if (row.key === 'touch') v = rec.touch || '—';
    else v = rec[row.key] == null ? '—' : rec[row.key];
    return '<td>' + v + (row.tok && v !== '—' ? '<span class="tok">' + row.tok + '</span>' : '') + '</td>';
  }

  function fill() {
    var table = document.getElementById('modes-measure');
    var panel = document.querySelector('[data-vpanel="modes"]');
    if (!table || !panel || panel.hidden) return;
    var head = '<colgroup><col style="width: 110px;"><col><col></colgroup>' +
      '<thead><tr><th rowspan="2">Свойство</th><th colspan="2">M</th></tr>' +
      '<tr><th>Desktop</th><th>Mobile</th></tr></thead>';
    var d = read('desktop'), m = read('mobile');
    var body = ROWS.map(function (row) {
      return '<tr><th scope="row">' + row.label + '</th>' + cell(d, row) + cell(m, row) + '</tr>';
    }).join('');
    table.innerHTML = head + '<tbody>' + body + '</tbody>';
  }

  window.__checkboxMeasure = function () { fill(); };

  /* пересчёт при открытии вкладки Desktop / Mobile */
  var modesTab = document.querySelector('.ds-tab[data-vtab="modes"]');
  if (modesTab) modesTab.addEventListener('click', function () { setTimeout(fill, 0); });
})();
</script>