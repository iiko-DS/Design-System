/* Общий скрипт страниц гайдов и каталога:
   1) подсветка текущего раздела в меню;
   2) «данные для ИИ» — копирование for-ai.md в буфер;
   3) ссылка «#» у заголовков разделов;
   4) кнопка «Содержание» на узком экране;
   5) сквозной поиск по всем гайдам (индекс — guide/search-index.js). */
(function () {
  'use strict';

  /* скрипт на части страниц подключён в <head> — ждём, пока появится DOM */
  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  /* ── общее: тост и копирование ──────────────────────────────────────── */
  var toast = null, timer = null;
  function showToast(text) {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'g-ai__toast';
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add('is-on');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('is-on'); }, 2400);
  }

  function copyText(text) {
    /* запасной способ: скрытое поле + execCommand — работает и там, где
       асинхронный буфер запрещён (локальные файлы file://, запрет разрешения) */
    function fallback() {
      return new Promise(function (resolve, reject) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '0';
        ta.style.left = '0';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        ta.remove();
        ok ? resolve() : reject(new Error('copy blocked'));
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(fallback);
    }
    return fallback();
  }

  ready(function () {

  /* ── 1. подсветка текущего раздела в меню ───────────────────────────── */
  (function () {
    var links = Array.prototype.slice.call(document.querySelectorAll('.g-nav a[href^="#"]'));
    if (!links.length) return;

    var items = links.map(function (a) {
      return { link: a, head: document.getElementById(a.getAttribute('href').slice(1)) };
    }).filter(function (s) { return !!s.head; });
    if (!items.length) return;

    var active = null;
    function syncNav() {
      var current = items[0];
      for (var i = 0; i < items.length; i++) {
        if (items[i].head.getBoundingClientRect().top - 88 <= 0) current = items[i];
      }
      if (!current || current === active) return;
      if (active) active.link.classList.remove('is-active');
      current.link.classList.add('is-active');
      active = current;
    }

    window.addEventListener('scroll', syncNav, { passive: true });
    window.addEventListener('resize', syncNav);
    window.addEventListener('load', syncNav);
    syncNav();
  })();

  /* ── 2. «данные для ИИ»: копирование for-ai.md ──────────────────────── */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-ai-copy]') : null;
    if (!btn) return;
    e.preventDefault();
    /* текст страницы уже в for-ai.js рядом с for-ai.md: в Chrome на file://
       fetch локального файла запрещён, поэтому сначала берём встроенный */
    var inline = window.DS_FOR_AI_TEXT;
    var payload = inline
      ? Promise.resolve(inline)
      : fetch('for-ai.md', { cache: 'no-store' })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); });
    payload
      .then(copyText)
      .then(function () { showToast('Данные для ИИ скопированы'); })
      .catch(function () { showToast('Не удалось скопировать данные для ИИ'); });
  });

  /* ── 3. ссылка «#» у заголовков: кинуть коллеге точный раздел ───────── */
  (function () {
    var main = document.querySelector('.g-main');
    if (!main) return;
    var heads = main.querySelectorAll('h2[id], h3[id], h4[id]');
    Array.prototype.forEach.call(heads, function (h) {
      if (h.querySelector('.g-anchor')) return;
      var a = document.createElement('a');
      a.className = 'g-anchor';
      a.href = '#' + h.id;
      a.setAttribute('aria-label', 'Ссылка на раздел: ' + h.textContent.trim());
      a.title = 'Ссылка на раздел';
      a.textContent = '#';
      a.addEventListener('click', function () {
        copyText(location.href.split('#')[0] + '#' + h.id)
          .then(function () { showToast('Ссылка на раздел скопирована'); })
          .catch(function () {});
      });
      h.appendChild(a);
    });
  })();

  /* ── 4. «Содержание» на узком экране ────────────────────────────────── */
  (function () {
    var src = document.querySelector('.g-toc') || document.querySelector('.g-nav');
    if (!src) return;
    var links = src.querySelectorAll('a[href^="#"]');
    if (links.length < 3) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'g-tocmob';
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="g-tocmob__label">Содержание</span>';

    var panel = document.createElement('div');
    panel.className = 'g-tocmob__panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Содержание страницы');

    Array.prototype.forEach.call(links, function (a) {
      var b = document.createElement('a');
      b.href = a.getAttribute('href');
      b.textContent = a.textContent.trim();
      if (a.classList.contains('g-nav__sub')) b.className = 'is-sub';
      b.addEventListener('click', function () { setOpen(false); });
      panel.appendChild(b);
    });

    function setOpen(on) {
      panel.classList.toggle('is-open', on);
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    }

    btn.addEventListener('click', function () {
      setOpen(!panel.classList.contains('is-open'));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    document.addEventListener('click', function (e) {
      if (!panel.classList.contains('is-open')) return;
      if (panel.contains(e.target) || btn.contains(e.target)) return;
      setOpen(false);
    });

    document.body.appendChild(panel);
    document.body.appendChild(btn);
  })();

  /* ── 5. сквозной поиск по всем гайдам ───────────────────────────────── */
  (function () {
    var data = window.DS_SEARCH;
    /* шапка сквозная: поиск стоит и в гайдах (g-topbar), и в стендах (demo-bar) */
    var topbar = document.querySelector('.g-topbar') || document.querySelector('.demo-bar');
    if (!data || !data.pages || !topbar) return;

    /* результаты поиска всегда ведут на веб-гайды: с мобильных страниц
       путь components-mobile/components/ переводим в components-web/components/ */
    var p = location.pathname, base = null;
    var mw = p.match(/^(.*\/components-web\/components\/)/);
    if (mw) base = mw[1];
    else {
      var mm = p.match(/^(.*\/)components-mobile\/components\//);
      if (mm) base = mm[1] + 'components-web/components/';
      /* главная страница дизайн-системы: index.html в корне репозитория */
      else if (/\/(index\.html)?$/.test(p)) base = p.replace(/index\.html$/, '') + 'components-web/components/';
    }
    if (!base) return;

    var wrap = document.createElement('div');
    wrap.className = 'g-search';
    wrap.innerHTML =
      '<svg class="g-search__icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5Zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14Z"/></svg>' +
      '<input class="g-search__input" type="search" placeholder="Поиск по компонентам" ' +
      'aria-label="Поиск по компонентам" autocomplete="off">' +
      '<div class="g-search__list" role="listbox"></div>';

    /* поиск — в правой части шапки, слева от переключателей «Гайды / Стенды» */
    var branch = topbar.querySelector('.g-branch');
    if (branch) topbar.insertBefore(wrap, branch); else topbar.appendChild(wrap);

    var input = wrap.querySelector('.g-search__input');
    var list = wrap.querySelector('.g-search__list');
    var active = -1, items = [];

    var flat = [];
    data.pages.forEach(function (p) {
      (p.s || []).forEach(function (s) {
        flat.push({ page: p, sect: s, hay: (p.t + ' ' + s.h + ' ' + s.x).toLowerCase() });
      });
    });

    function close() {
      list.classList.remove('is-open');
      active = -1;
    }

    function render(q) {
      list.innerHTML = '';
      items = [];
      active = -1;
      q = q.trim().toLowerCase();
      if (q.length < 2) { close(); return; }

      var words = q.split(/\s+/);
      var hits = flat.filter(function (f) {
        return words.every(function (w) { return f.hay.indexOf(w) !== -1; });
      }).map(function (f) {
        var score = 0;
        if (f.sect.h.toLowerCase().indexOf(q) === 0) score += 3;
        else if (f.sect.h.toLowerCase().indexOf(q) !== -1) score += 2;
        if (f.page.t.toLowerCase().indexOf(q) === 0) score += 2;
        return { f: f, score: score };
      }).sort(function (a, b) { return b.score - a.score; }).slice(0, 10);

      if (!hits.length) {
        list.innerHTML = '<p class="g-search__empty">Ничего не найдено</p>';
        list.classList.add('is-open');
        return;
      }

      hits.forEach(function (h) {
        var a = document.createElement('a');
        a.className = 'g-search__item';
        a.href = base + h.f.page.u + '#' + h.f.sect.id;
        a.innerHTML = '<span class="g-search__comp"></span><span class="g-search__sect"></span>';
        a.querySelector('.g-search__comp').textContent = h.f.page.t;
        a.querySelector('.g-search__sect').textContent = h.f.sect.h;
        list.appendChild(a);
        items.push(a);
      });
      list.classList.add('is-open');
    }

    function move(d) {
      if (!items.length) return;
      if (active >= 0) items[active].classList.remove('is-active');
      active = (active + d + items.length) % items.length;
      items[active].classList.add('is-active');
      items[active].scrollIntoView({ block: 'nearest' });
    }

    input.addEventListener('input', function () { render(input.value); });
    input.addEventListener('focus', function () { if (input.value.trim().length > 1) render(input.value); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') {
        if (active >= 0 && items[active]) { e.preventDefault(); location.href = items[active].href; }
        else if (items[0]) { e.preventDefault(); location.href = items[0].href; }
      } else if (e.key === 'Escape') { close(); input.blur(); }
    });
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== input &&
          !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) {
        e.preventDefault();
        input.focus();
        input.select();
      }
    });
  })();
  });
})();

/* ── Тач-индикатор в примерах ────────────────────────────────────
   В карточках паттернов (.pg-pat) вместо курсора-руки показываем кружок
   44×44 под указателем: видно, где тач-зона. Только демо, не вся страница.
   Table — не трогаем (закон: таблицу не трогать). */
(function () {
  if (location.pathname.indexOf('/Table_DS/') >= 0) return;
  var dot = document.createElement('div');
  dot.className = 'pg-touch-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(dot); });
  if (document.readyState !== 'loading') document.body.appendChild(dot);
  var SEL = 'button, [role="button"], [role="option"], [role="tab"], [role="switch"], ' +
    '[role="checkbox"], [role="radio"], .ds-chips, .ds-tab, .ds-menu-item, .ds-select-item, ' +
    '.ds-input__icon, .ds-search__right-icon, [data-open], [data-cancel], [data-done], ' +
    '[data-chip], [data-more]';
  function track(e) {
    var card = e.target.closest && e.target.closest('.pg-pat');
    var hit = card && e.target.closest(SEL);
    if (hit) {
      dot.style.left = e.clientX + 'px';
      dot.style.top = e.clientY + 'px';
      dot.classList.add('is-on');
    } else {
      dot.classList.remove('is-on');
    }
  }
  document.addEventListener('pointermove', track);
  document.addEventListener('mousemove', track);
  document.addEventListener('pointerdown', function () { dot.classList.remove('is-on'); });
})();
