// Рецепт Search: демо на компоненте Search (мобильный слой) + обвязка выдачи/фильтров.
// Состав поля — как в «Примере» стенда Search_DS/demo.html: ds-search + i-search + input.ds-search__label.

function sfield(opts) {
  const o = opts || {};
  const value = o.value || '';
  const size = o.size || 'm';
  const clear = o.clear !== false;
  const ph = o.scope || o.placeholder || 'Поиск';
  return `<div class="ds-search ds-search--${size}" role="search" data-sfield>
    <span class="ds-search__icon"><span class="ds-icon-size ds-icon-size--5x"><svg class="i-search" data-ds-icon="1" aria-hidden="true" focusable="false"></svg></span></span>
    <input class="ds-search__label" type="text" value="${value}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"${o.autofocus === false ? '' : ''}>
    ${clear ? `<span class="ds-search__right-icon pg-s-clear" role="button" tabindex="0" aria-label="Очистить"${value ? '' : ' hidden'}><span class="ds-icon-size ds-icon-size--5x"><svg class="i-close" data-ds-icon="1" aria-hidden="true" focusable="false"></svg></span></span>` : ''}
  </div>`;
}

function rows(names, opts) {
  return names
    .map((n, i) => {
      const o = (opts && opts[i]) || {};
      const isHtml = /</.test(n);
      const name = isHtml ? n.replace(/<[^>]+>/g, '') : n;
      return `<div class="pg-s-res__row${o.more ? ' pg-s-res__row--more' : ''}" data-row data-name="${name}"${o.extra ? ' data-extra hidden' : ''}${o.more ? ' data-more' : ''}>${isHtml ? n : n}</div>`;
    })
    .join('');
}

const CHIPS = ['Кухня', 'Бар', 'Десерты'];

export default {
  slug: 'search',
  name: 'Search',
  folder: 'Search_DS',

  lead: 'Поиск на мобиле: строка над списком, выдача сразу под ней, очистка после ввода. На этой странице только паттерны поведения; каждый пример интерактивный — введите запрос, очистите поле или переключите фильтр.',

  css: `
  /* ── демо Search: обвязка страницы, не стили компонента ───────────── */
  .pg-s-box { border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 8px; background: #fff; overflow: hidden; }
  .pg-s-res { display: flex; flex-direction: column; }
  .pg-s-res__row { padding: 10px 12px; font-size: 14px; line-height: 20px; color: var(--ds-color-text-primary, #333333); border-bottom: 1px solid var(--ds-color-stroke-default, #e0e0e0); }
  .pg-s-res__row:last-child { border-bottom: 0; }
  .pg-s-res__row b { color: var(--ds-color-icon-accent, #448aff); font-weight: 500; }
  .pg-s-res__row--more { color: var(--ds-color-icon-accent, #448aff); cursor: pointer; }
  .pg-s-empty { padding: 20px 16px; text-align: center; font-size: 14px; line-height: 20px; color: var(--ds-color-text-secondary, #616161); }
  .pg-s-empty b { display: block; margin-bottom: 4px; color: var(--ds-color-text-primary, #333333); font-weight: 500; }
  .pg-s-chiprow { display: flex; gap: 8px; overflow-x: auto; padding: 0 0 2px; scrollbar-width: none; }
  .pg-s-chiprow::-webkit-scrollbar { width: 0; height: 0; }
  .pg-s-chiprow .ds-chips { flex: none; cursor: pointer; }
  .pg-s-view { max-height: 190px; overflow-y: auto; border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 8px; background: #fff; }
  .pg-s-view__bar { position: sticky; top: 0; z-index: 1; background: #fff; padding: 8px; border-bottom: 1px solid var(--ds-color-stroke-default, #e0e0e0); }
  .pg-s-screen { border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 12px; overflow: hidden; background: #fff; }
  .pg-s-screen__bar { display: flex; align-items: center; gap: 8px; padding: 8px; border-bottom: 1px solid var(--ds-color-stroke-default, #e0e0e0); }
  .pg-s-screen__bar .ds-search { flex: 1 1 auto; min-width: 0; }
  .pg-s-cancel { flex: none; }
  .pg-s-recent { display: flex; flex-direction: column; }
  .pg-s-recent__row { display: flex; align-items: center; gap: 8px; padding: 6px 4px 6px 12px; border-bottom: 1px solid var(--ds-color-stroke-default, #e0e0e0); font-size: 14px; line-height: 20px; }
  .pg-s-recent__x { margin-left: auto; }
  .pg-s-link { align-self: flex-start; }
  .pg-s-cap { margin: 0; font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }
  .pg-s-kb { display: flex; align-items: center; justify-content: center; height: 44px; border-radius: 8px; background: var(--ds-palette-neutral-100, #ebebeb); font-size: 11px; line-height: 15px; color: var(--ds-color-text-secondary, #616161); }
  .pg-s-clear { position: absolute; right: 0; top: 50%; transform: translateY(-50%); display: flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; cursor: pointer; }
  .pg-pat__phone .ds-search { position: relative; }
  /* hidden должен побеждать display:flex у строк/истории */
  .pg-pat__phone [hidden] { display: none !important; }
`,

  demo(p, i) {
    const phone = (inner) => `<div class="pg-pat__phone" data-s>${inner}</div>`;
    const tail = (hint) => `<p class="pg-pat__hint">${hint}</p><p class="pg-pat__out" aria-live="polite"></p>`;

    switch (i) {
      case 0: // два состояния компонента
        return phone(`
          <p class="pg-s-cap">До ввода — крестика нет:</p>
          ${sfield({ value: '' })}
          <p class="pg-s-cap">После ввода — крестик очищает:</p>
          ${sfield({ value: 'Бар' })}
          ` + tail('Введите текст во второе поле — крестик появится; нажмите крестик — запрос очистится.'));
      case 1: // клавиатура закрывает выдачу
        return phone(`
          ${sfield({ value: 'Бар' })}
          <div class="pg-s-res">${rows(['Бар', 'Бар-меню', 'Барбекю', 'Бархатцы', 'Барсук'])}</div>
          <div class="pg-s-kb">Клавиатура</div>
          ` + tail('Выдача идёт сразу под строкой и не привязана к низу: клавиатура закрывает пустое место под результатами.'));
      case 2: // кегль 16/24, высота 36, тач-зона 48
        return phone(`
          ${sfield({ value: 'Бар' })}
          <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" type="button"><span class="ds-btn__label">Отмена</span></button>
          ` + tail('Кегль ввода 16 px — iOS не зумит страницу; крестик очистки и «Отмена» с тач-зоной 44 px. Введите текст и нажмите крестик.'));
      case 3: // где живёт вход — строка над списком, sticky
        return phone(`
          <div class="pg-s-view" data-scroll>
            <div class="pg-s-view__bar">${sfield({})}</div>
            ${rows(['Бар', 'Кухня', 'Десерты', 'Напитки', 'Салаты', 'Супы', 'Гарниры', 'Соусы', 'Пицца', 'Паста'])}
          </div>
          ` + tail('Прокрутите список — поле поиска остаётся на месте над списком, который он фильтрует.'));
      case 4: { // пустой результат, загрузка, фильтры
        const first = rows(['Бар', 'Бар-меню', 'Барбекю', 'Бархатцы', 'Барсук', 'Барбарис', 'Барс', 'Барон', 'Барокко', 'Барн']);
        const extra = rows(['Бар 11', 'Бар 12', 'Бар 13', 'Бар 14', 'Бар 15', 'Бар 16', 'Бар 17', 'Бар 18', 'Бар 19', 'Бар 20'], Array(10).fill({ extra: true }));
        return phone(`
          <div class="pg-s-chiprow" data-chips>
            ${['Все', 'Кухня', 'Бар', 'Десерты', 'Заказы', 'Сотрудники'].map((c) => `<div class="ds-chips ds-chips--outlined" role="button" tabindex="0" data-chip><span class="ds-chips__label">${c}</span></div>`).join('')}
          </div>
          <p class="pg-s-cap"><span data-found>148</span> результатов</p>
          ${sfield({})}
          <div class="pg-s-empty" data-loading hidden>Ищем…</div>
          <div class="pg-s-empty" data-empty hidden><b>Ничего не найдено</b>По запросу «<span data-query></span>» ничего нет. Попробуйте изменить запрос.</div>
          <div class="pg-s-empty" data-error hidden><b>Ошибка поиска</b>Не удалось получить результаты. <button class="ds-btn ds-btn--s ds-btn--accent ds-btn--text pg-s-link" type="button" data-retry>Повторить</button></div>
          <div class="pg-s-res">${first}${extra}<div class="pg-s-res__row pg-s-res__row--more" data-more>Показать ещё</div></div>
          <button class="ds-btn ds-btn--s ds-btn--accent ds-btn--text pg-s-link" type="button" data-demo-error>Показать состояние ошибки</button>
          ` + tail('Фильтры — один ряд с горизонтальной прокруткой; выдача — 10 и «Показать ещё». Введите «суши» — «Ничего не найдено»; «Показать состояние ошибки» → «Повторить».'));
      }
      case 5: // полноэкранный режим
        return phone(`
          <div class="pg-s-screen" data-screen>
            <div class="pg-s-screen__bar">${sfield({ value: 'Бар' })}<button class="ds-btn ds-btn--s ds-btn--accent ds-btn--text pg-s-cancel" type="button" data-cancel>Отмена</button></div>
            <div class="pg-s-res">${rows(['Бар', 'Бар-меню', 'Барбекю'])}</div>
          </div>
          <div class="pg-s-empty" data-closed hidden>Поиск закрыт — вернулись к списку. <button class="ds-btn ds-btn--s ds-btn--accent ds-btn--text pg-s-link" type="button" data-open-search>Открыть поиск</button></div>
          ` + tail('Полноэкранный режим: поле в шапке, выдача под ним и «Отмена». Нажмите «Отмена» — вернётесь к списку, «Открыть поиск» откроет его снова.'));
      case 6: // планшет: без автофокуса и без крестика
        return phone(`
          ${sfield({ value: '', clear: false })}
          <div class="pg-s-res">${rows(['Бар', 'Бар-меню', 'Барбекю'])}</div>
          ` + tail('На планшете поле без автофокуса и без крестика очистки — клавиатура не поднимается сама. Введите текст.'));
      case 7: // релевантное сверху
        return phone(`
          ${sfield({ value: 'Бар' })}
          <div class="pg-s-res">${rows(['<b>Бар</b>', '<b>Бар</b>-меню', 'Барбекю', 'Бархатцы (описание: бар)'])}</div>
          ` + tail('Точное совпадение в названии — первым, ниже вхождения: нужная строка сверху. Введите «Бар».'));
      case 8: // очистка после ввода, зона 48
        return phone(`
          ${sfield({ value: '', placeholder: 'Search text' })}
          ` + tail('До первого символа крестика нет; после ввода он появляется с зоной нажатия 44 px и очищает запрос.'));
      case 9: // малые данные — без поиска
        return phone(`
          <div class="pg-s-chiprow" data-chips>
            ${['Все', 'Бар', 'Кухня'].map((c, k) => `<div class="ds-chips ds-chips--outlined${k === 0 ? '' : ' ds-chips--outlined'}" role="button" tabindex="0" data-chip><span class="ds-chips__label">${c}</span></div>`).join('')}
          </div>
          <div class="pg-s-res">${rows(['Пицца', 'Паста', 'Салаты', 'Напитки'])}</div>
          ` + tail('Список из четырёх позиций без поля поиска — только чипсы-фильтры. Переключите чипс.'));
      case 10: // фильтры от широкого к узкому
        return phone(`
          <div class="pg-s-chiprow" data-chips data-counts='{"Кухня":8,"Бар":3,"Десерты":12}'>
            ${CHIPS.map((c, k) => `<div class="ds-chips ds-chips${k === 0 ? '' : ' ds-chips--outlined'}" role="button" tabindex="0" data-chip><span class="ds-chips__label">${c}</span></div>`).join('')}
          </div>
          <p class="pg-s-cap"><span data-count>8 из 148 · Кухня</span></p>
          <div class="pg-s-res">${rows(['Пицца', 'Паста', 'Салаты', 'Супы'])}</div>
          ` + tail('Активен один чипс, подпись «8 из 148 · Кухня» показывает, что сузилось. Нажмите другой чипс.'));
      case 11: // пустой результат — отдельное состояние
        return phone(`
          ${sfield({ value: 'суши-бургер' })}
          <div class="pg-s-empty" data-empty><b>Ничего не найдено</b>По запросу «<span data-query>суши-бургер</span>» ничего нет. Попробуйте изменить запрос.</div>
          <div class="pg-s-res" hidden>${rows(['Бар', 'Бар-меню', 'Барбекю'])}</div>
          <button class="ds-btn ds-btn--s ds-btn--accent ds-btn--text pg-s-link" type="button" data-reset>Очистить</button>
          ` + tail('Пустой результат — заголовок, пояснение с запросом и «Очистить». Нажмите «Очистить».'));
      case 12: // область поиска в поле
        return phone(`
          ${sfield({ scope: 'Поиск в разделе «Бар»' })}
          <button class="ds-btn ds-btn--s ds-btn--accent ds-btn--text pg-s-link" type="button" data-scope>Искать во всём каталоге</button>
          ` + tail('Область поиска названа прямо в поле. Нажмите «Искать во всём каталоге» — область сменится.'));
      case 13: // недавние запросы — выключены по умолчанию
        return phone(`
          ${sfield({})}
          <label class="ds-slide-toggle"><span class="ds-slide-toggle__row"><input class="ds-slide-toggle__input" type="checkbox" data-hist><span class="ds-slide-toggle__track"></span><span class="ds-slide-toggle__title">История запросов</span></span></label>
          <div class="pg-s-recent" data-recent hidden>
            ${['Бар', 'кухня', 'десерты'].map((q) => `<div class="pg-s-recent__row" data-recent-row><span>${q}</span><button class="ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text pg-s-recent__x" type="button" aria-label="Убрать запрос" data-recent-x><span class="ds-icon-size ds-icon-size--5x"><svg class="i-close" data-ds-icon="1" aria-hidden="true" focusable="false"></svg></span></button></div>`).join('')}
          </div>
          <button class="ds-btn ds-btn--s ds-btn--accent ds-btn--text pg-s-link" type="button" data-clear-all hidden>Очистить всё</button>
          ` + tail('История выключена по умолчанию: включите тумблер — появятся запросы с крестиками и «Очистить всё».'));
      case 14: // непонятно, на каком уровне ищет поле
        return phone(`
          ${sfield({ scope: 'Поиск по всему меню' })}
          ` + tail('У поля названа область — «Поиск по всему меню»: человек понимает, где именно ищет. Введите запрос.'));
      default:
        return phone(sfield({}) + tail('Пример.'));
    }
  },

  script: `
(function () {
  function norm(s) { return (s || '').toLowerCase().replace(/ё/g, 'е'); }

  [].forEach.call(document.querySelectorAll('[data-s]'), function (root) {
    /* каждое поле ведёт свой крестик */
    [].forEach.call(root.querySelectorAll('[data-sfield]'), function (f) {
      var i = f.querySelector('.ds-search__label');
      var c = f.querySelector('.pg-s-clear');
      if (!i) return;
      function sy() { if (c) c.hidden = !i.value.trim(); }
      i.addEventListener('input', sy);
      sy();
      if (c) {
        c.addEventListener('click', function () { i.value = ''; sy(); i.focus(); apply(); });
        c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } });
      }
    });

    var f0 = root.querySelector('[data-sfield]');
    var input = f0 ? f0.querySelector('.ds-search__label') : null;
    var res = root.querySelector('.pg-s-res');
    var empty = root.querySelector('[data-empty]');
    var error = root.querySelector('[data-error]');
    var loading = root.querySelector('[data-loading]');
    var more = root.querySelector('[data-more]');
    var out = root.querySelector('.pg-pat__out');

    function say(t) { if (out) out.textContent = t || ''; }

    function apply() {
      var q = norm(input ? input.value.trim() : '');
      var rows = [].slice.call(root.querySelectorAll('[data-row]'));
      var shown = 0;
      rows.forEach(function (r) {
        if (r.hasAttribute('data-extra') && r.hidden) return;
        var m = !q || norm(r.getAttribute('data-name') || r.textContent).indexOf(q) >= 0;
        r.hidden = !m;
        if (m) shown++;
      });
      if (loading) loading.hidden = true;
      if (error) error.hidden = !root.__err;
      if (empty) empty.hidden = !(q && !root.__err && shown === 0);
      if (res) res.hidden = root.__err || !!(q && shown === 0);
      if (more) more.hidden = !!q;
      var found = root.querySelector('[data-found]');
      if (found) found.textContent = q ? String(shown) : '148';
      var query = root.querySelector('[data-query]');
      if (query && input) query.textContent = input.value.trim();
    }

    if (input) {
      input.addEventListener('input', function () {
        root.__err = false;
        if (error) error.hidden = true;
        if (loading) {
          /* «Ищем…» пока идёт запрос; выдача на это время не видна */
          loading.hidden = false;
          if (res) res.hidden = true;
          if (empty) empty.hidden = true;
          clearTimeout(root.__t);
          root.__t = setTimeout(apply, 250);
          return;
        }
        apply();
      });
    }
    [].forEach.call(root.querySelectorAll('[data-retry]'), function (b) {
      b.addEventListener('click', function () {
        root.__err = false;
        if (error) error.hidden = true;
        if (loading) {
          loading.hidden = false;
          clearTimeout(root.__t);
          root.__t = setTimeout(function () { apply(); say('Запрос повторён — результаты загружены'); }, 300);
        } else { apply(); say('Запрос повторён'); }
      });
    });
    [].forEach.call(root.querySelectorAll('[data-demo-error]'), function (b) {
      b.addEventListener('click', function () {
        root.__err = true;
        if (error) error.hidden = false;
        if (res) res.hidden = true;
      });
    });
    if (more) more.addEventListener('click', function () {
      [].slice.call(root.querySelectorAll('[data-extra]')).forEach(function (el) { el.hidden = false; });
      more.hidden = true;
    });

    var chips = root.querySelectorAll('[data-chip]');
    [].forEach.call(chips, function (c) {
      c.addEventListener('click', function () {
        var on = c.classList.contains('ds-chips--outlined');
        [].forEach.call(chips, function (x) { x.classList.add('ds-chips--outlined'); });
        if (on) c.classList.remove('ds-chips--outlined');
        var cap = root.querySelector('[data-count]');
        if (cap) {
          var holder = root.querySelector('[data-chips]');
          var counts = JSON.parse((holder && holder.getAttribute('data-counts')) || '{}');
          var label = c.textContent.trim();
          var n = counts[label] || 8;
          cap.textContent = n + ' из 148 · ' + label;
        }
      });
    });

    var cancel = root.querySelector('[data-cancel]');
    if (cancel) cancel.addEventListener('click', function () {
      var screen = root.querySelector('[data-screen]');
      var closed = root.querySelector('[data-closed]');
      if (screen) screen.hidden = true;
      if (closed) closed.hidden = false;
      say('Поиск закрыт — вернулись к списку');
    });
    var openSearch = root.querySelector('[data-open-search]');
    if (openSearch) openSearch.addEventListener('click', function () {
      var screen = root.querySelector('[data-screen]');
      var closed = root.querySelector('[data-closed]');
      if (screen) screen.hidden = false;
      if (closed) closed.hidden = true;
      say('');
    });
    var hist = root.querySelector('[data-hist]');
    if (hist) hist.addEventListener('change', function () {
      var rec = root.querySelector('[data-recent]');
      var all = root.querySelector('[data-clear-all]');
      if (rec) rec.hidden = !hist.checked;
      if (all) all.hidden = !hist.checked;
      say(hist.checked ? 'История включена' : 'История выключена');
    });

    var reset = root.querySelector('[data-reset]');
    if (reset) reset.addEventListener('click', function () {
      if (input) { input.value = ''; input.dispatchEvent(new Event('input')); }
      if (empty) empty.hidden = true;
      if (res) res.hidden = false;
      apply();
      say('Запрос очищен');
    });

    var scope = root.querySelector('[data-scope]');
    if (scope) scope.addEventListener('click', function () {
      if (input) { input.placeholder = 'Поиск по всему каталогу'; input.setAttribute('aria-label', 'Поиск по всему каталогу'); }
      scope.disabled = true;
      say('Область поиска расширена до всего каталога');
    });

    var recent = root.querySelector('[data-recent]');
    if (recent) {
      recent.addEventListener('click', function (e) {
        var x = e.target.closest('[data-recent-x]');
        if (x) x.closest('[data-recent-row]').remove();
      });
    }
    var clearAll = root.querySelector('[data-clear-all]');
    if (clearAll) clearAll.addEventListener('click', function () {
      var rec = root.querySelector('[data-recent]');
      if (rec) rec.innerHTML = '';
      say('История запросов очищена');
    });
  });
})();
`,

  checks: [
    { name: 'pat-0: до ввода крестика нет, после — очищает', js: `(function(){var r=document.querySelectorAll('#pat-search-0 [data-s]')[0];var fs=r.querySelectorAll('[data-sfield]');var i0=fs[0].querySelector('input'),c0=fs[0].querySelector('.pg-s-clear');var f1=fs[1],i1=f1.querySelector('input'),c1=f1.querySelector('.pg-s-clear');var hiddenAtStart=c0.hidden;c1.click();return hiddenAtStart && i1.value==='' && c1.hidden;})()` },
    { name: 'pat-1: выдача сразу под полем, клавиатура ниже', js: `(function(){var r=document.querySelector('#pat-search-1 [data-s]');var f=r.querySelector('.ds-search').getBoundingClientRect();var res=r.querySelector('.pg-s-res').getBoundingClientRect();var kb=r.querySelector('.pg-s-kb').getBoundingClientRect();return res.top-f.bottom<=10 && kb.top>=res.bottom-1;})()` },
    { name: 'pat-2: кегль 16 px, тач-зона крестика ≥44', js: `(function(){var r=document.querySelector('#pat-search-2 [data-s]');var inp=r.querySelector('.ds-search__label');var c=r.querySelector('.pg-s-clear');var cr=c.getBoundingClientRect();var fs=parseFloat(getComputedStyle(inp).fontSize);return fs>=16 && cr.width>=44 && cr.height>=44;})()` },
    { name: 'pat-3: поле остаётся над списком при прокрутке', js: `(function(){var r=document.querySelector('#pat-search-3 [data-s]');var v=r.querySelector('[data-scroll]');var f=r.querySelector('.ds-search');var before=f.getBoundingClientRect().top;v.scrollTop=80;var after=f.getBoundingClientRect().top;v.scrollTop=0;return Math.abs(after-before)<=1 && v.scrollHeight>v.clientHeight;})()` },
    { name: 'pat-4: «Показать ещё» раскрывает 10, чипсы прокручиваются, есть пусто и ошибка с повтором', js: `(function(){var r=document.querySelector('#pat-search-4 [data-s]');var row=r.querySelector('.pg-s-chiprow');var scrollable=row.scrollWidth>row.clientWidth+10;r.querySelector('[data-more]').click();var ex=[].slice.call(r.querySelectorAll('[data-extra]')).filter(function(e){return !e.hidden;}).length;var i=r.querySelector('.ds-search__label');i.value='суши';i.dispatchEvent(new Event('input'));return new Promise(function(res){setTimeout(function(){var empty=!r.querySelector('[data-empty]').hidden;r.querySelector('[data-demo-error]').click();var err=!r.querySelector('[data-error]').hidden;r.querySelector('[data-retry]').click();setTimeout(function(){res(scrollable && ex===10 && empty && err && r.querySelector('[data-error]').hidden && !r.querySelector('[data-empty]').hidden);},350);},300);});})()` },
    { name: 'pat-5: «Отмена» закрывает полноэкранный поиск и возвращает к списку', js: `(function(){var r=document.querySelector('#pat-search-5 [data-s]');r.querySelector('[data-cancel]').click();var closed=!r.querySelector('[data-closed]').hidden && r.querySelector('[data-screen]').hidden;r.querySelector('[data-open-search]').click();return closed && !r.querySelector('[data-screen]').hidden && r.querySelector('[data-closed]').hidden;})()` },
    { name: 'pat-6: без автофокуса и без крестика', js: `(function(){var r=document.querySelector('#pat-search-6 [data-s]');var inp=r.querySelector('.ds-search__label');return document.activeElement!==inp && !r.querySelector('.pg-s-clear');})()` },
    { name: 'pat-7: точное совпадение первым', js: `(function(){var r=document.querySelector('#pat-search-7 [data-s]');var vis=[].slice.call(r.querySelectorAll('[data-row]')).filter(function(e){return !e.hidden;});return vis.length>0 && vis[0].getAttribute('data-name')==='Бар';})()` },
    { name: 'pat-8: крестик появляется после ввода и очищает', js: `(function(){var r=document.querySelector('#pat-search-8 [data-s]');var inp=r.querySelector('.ds-search__label');var c=r.querySelector('.pg-s-clear');var noAtStart=c.hidden;inp.value='Бар';inp.dispatchEvent(new Event('input'));var shown=!c.hidden;var cr=c.getBoundingClientRect();c.click();return noAtStart && shown && cr.width>=44 && inp.value==='';})()` },
    { name: 'pat-9: поля поиска нет, четыре строки, чипс работает', js: `(function(){var r=document.querySelector('#pat-search-9 [data-s]');var n=!r.querySelector('.ds-search');var rows=r.querySelectorAll('[data-row]').length;var c=r.querySelector('[data-chip]');var b=c.classList.contains('ds-chips--outlined');c.click();return n && rows===4 && c.classList.contains('ds-chips--outlined')!==b;})()` },
    { name: 'pat-10: чипс обновляет подпись «N из 148»', js: `(function(){var r=document.querySelector('#pat-search-10 [data-s]');var chips=r.querySelectorAll('[data-chip]');chips[1].click();return /3 из 148 · Бар/.test(r.querySelector('[data-count]').textContent);})()` },
    { name: 'pat-11: пустое состояние видно, «Очистить» возвращает список', js: `(function(){var r=document.querySelector('#pat-search-11 [data-s]');var empty=r.querySelector('[data-empty]');var vis=!empty.hidden;var q=r.querySelector('[data-query]').textContent;r.querySelector('[data-reset]').click();return vis && q==='суши-бургер' && empty.hidden && !r.querySelector('.pg-s-res').hidden;})()` },
    { name: 'pat-12: область в поле, кнопка расширяет до каталога', js: `(function(){var r=document.querySelector('#pat-search-12 [data-s]');var inp=r.querySelector('.ds-search__label');var before=/Бар/.test(inp.placeholder);r.querySelector('[data-scope]').click();return before && /всему каталогу/.test(inp.placeholder);})()` },
    { name: 'pat-13: история выключена по умолчанию, тумблер включает; крестик и «Очистить всё»', js: `(function(){var r=document.querySelector('#pat-search-13 [data-s]');var rec=r.querySelector('[data-recent]');var off=rec.hidden;r.querySelector('[data-hist]').click();var n0=r.querySelectorAll('[data-recent-row]').length;r.querySelector('[data-recent-x]').click();var n1=r.querySelectorAll('[data-recent-row]').length;r.querySelector('[data-clear-all]').click();var n2=r.querySelectorAll('[data-recent-row]').length;return off && n0===3 && n1===2 && n2===0;})()` },
    { name: 'pat-14: область поиска названа в поле', js: `(function(){var r=document.querySelector('#pat-search-14 [data-s]');return /Поиск по всему меню/.test(r.querySelector('.ds-search__label').placeholder);})()` }
  ],

  leadCatalog: 'Поиск на мобиле: строка над списком, выдача сразу под ней, фильтры-чипсы и пустое состояние; здесь — только паттерны поведения с живыми примерами.',
  required: ['class="ds-search ds-search--'],
  thumb: '<i class="idx-pv-field idx-pv-field--find"><i class="idx-pv-bar idx-pv-w56"></i></i>'
};
