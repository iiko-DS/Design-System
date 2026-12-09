/* ============================================================
   Ссылка на конкретную вкладку стенда.
   ------------------------------------------------------------
   demo.html#basic · demo.html#platform · demo.html?tab=basic
   Открывает нужную вкладку при загрузке; клик по вкладке
   обновляет адрес (history.replaceState), чтобы ссылку можно
   было скопировать и отправить.
   Подключение: components-mobile/components/<Компонент>/demo.html
   ============================================================ */
(function () {
  'use strict';

  function tabFromUrl() {
    var h = (location.hash || '').replace(/^#/, '');
    if (!h) {
      var m = /[?&]tab=([^&]+)/.exec(location.search || '');
      if (m) h = decodeURIComponent(m[1]);
    }
    return h;
  }

  function activate(id) {
    if (!id) return;
    var btn = document.querySelector('.ds-tab[data-vtab="' + id.replace(/"/g, '') + '"]');
    if (btn) btn.click();
  }

  function bind() {
    var tabs = document.querySelectorAll('.ds-tab[data-vtab]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        var id = this.getAttribute('data-vtab');
        if (!id) return;
        try { history.replaceState(null, '', '#' + id); } catch (e) { location.hash = id; }
      });
    }
    activate(tabFromUrl());
  }

  window.addEventListener('hashchange', function () { activate(tabFromUrl()); });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
