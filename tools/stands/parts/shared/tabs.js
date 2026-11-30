<script>
  /* Вкладки стенда: переключение панелей, стрелки в табах и хук замеров.
     Скрипты компонента выставляют window.__standMeasure — он вызывается после
     переключения (замеры снимаются только с видимой панели). */
  (function () {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.ds-tab[data-vtab]'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('[data-vpanel]'));
    function show(btn) {
      tabs.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('ds-tab--active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-vpanel') !== btn.getAttribute('data-vtab'); });
      if (window.__standMeasure) setTimeout(window.__standMeasure, 0);
    }
    tabs.forEach(function (btn, i) {
      btn.addEventListener('click', function () { show(btn); });
      btn.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : (e.key === 'ArrowLeft' ? -1 : 0);
        if (!d) return;
        e.preventDefault();
        var next = tabs[(i + d + tabs.length) % tabs.length];
        next.focus();
        next.click();
      });
    });
  })();
</script>
