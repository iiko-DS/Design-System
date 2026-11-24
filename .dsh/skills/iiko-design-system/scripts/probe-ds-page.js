/* Универсальная проба страницы ДС для probe-headless.py:
     python scripts/probe-headless.py --page <стр> --js scripts/probe-ds-page.js --window 1600,1000 --shot out.png
   Скрипт дописывается в конец <body> и печатает числа по любой странице: подключилась ли ДС, не уехала
   ли страница по горизонтали, одной ли высоты полосы таблицы, есть ли ошибки JS/битые картинки/нулевые иконки.
   Свои элементы скоупить от своего контейнера: у организма меню (app-snav) есть свой тултип с теми же
   классами ds-hint-*, в DOM он раньше кадра — querySelector без скоупа вернёт его. */
var ERRS = [];
window.addEventListener('error', function (e) { ERRS.push(String(e.message)); });
window.addEventListener('unhandledrejection', function (e) { ERRS.push('reject: ' + e.reason); });
window.addEventListener('load', function () { setTimeout(function () {
  var out = [], q = function (s) { return document.querySelector(s); };
  var r = function (e) { if (!e) return 'null'; var b = e.getBoundingClientRect(); return Math.round(b.width) + 'x' + Math.round(b.height); };
  var tok = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  out.push('readyState: ' + document.readyState);
  out.push('stylesheets: ' + document.querySelectorAll('link[rel=stylesheet]').length + ' (с организмами ожидаем 14: 9 css + 2 иконки + 3 организма)');
  out.push('accent-token: ' + tok('--ds-color-button-accent-default') + ' (ожидаем #448aff — если пусто, ДС не подключилась)');
  out.push('panel/frame: ' + !!q('.panel') + '/' + !!q('.frame') + ' header/sidenav: ' + !!q('.apph') + '/' + !!q('.app-snav'));
  if (q('.frame')) out.push('frame scrollW/clientW: ' + q('.frame').scrollWidth + '/' + q('.frame').clientWidth);
  out.push('page h-scroll: ' + (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1));
  var rows = q('.ds-table') ? q('.ds-table').querySelectorAll('.ds-table-content-row') : []; var hs = [];
  for (var i = 0; i < rows.length; i++) hs.push(Math.round(rows[i].getBoundingClientRect().height));
  out.push('table rows h: ' + (hs.join(',') || '-') + ' (все полосы должны быть одной высоты)');
  out.push('sample: title=' + r(q('h1')) + ' table=' + r(q('.ds-table')) + ' tableWrap=' + r(q('.table-wrap')));
  out.push('errors: ' + (ERRS.length ? ERRS.join(' | ') : 'none'));
  var imgs = document.querySelectorAll('img'), bad = [];
  for (var j = 0; j < imgs.length; j++) if (!imgs[j].complete || !imgs[j].naturalWidth) bad.push(imgs[j].getAttribute('src'));
  out.push('broken imgs: ' + (bad.length ? bad.join(', ') : 'none'));
  var ic = document.querySelectorAll('.material-icons'), zero = [];
  for (var k = 0; k < ic.length; k++) { var b = ic[k].getBoundingClientRect(); if (b.width < 8 || b.height < 8) zero.push((ic[k].textContent.replace(/\s+/g, '') || '?') + '@' + (ic[k].closest('.app-snav') ? 'app-snav' : 'page')); }
  out.push('icons zero-size: ' + (zero.join(', ') || 'none') + ' (@app-snav — норма: свёрнутый рельс)');
  out.push('roboto-14-loaded: ' + !!(document.fonts && document.fonts.check('14px Roboto')));
  document.getElementById('probe').textContent = 'START\n' + out.join('\n') + '\nEND';
}, 1500); });
