// Рецепт Select: демо на компонентах ДС из мобильного слоя (Select form/Container/Item,
// Search, Checkbox, Radio, Chips, Divider, Button) — состав как в текущем «Примере» стенда
// Select_DS/demo.html (R76), каждый пример интерактивный (R71).

const ARROW = `<span class="ds-input__icon"><span class="ds-icon-size ds-icon-size--5x"><svg class="i-arrow_drop_down" data-ds-icon="1" aria-hidden="true" focusable="false"></svg></span></span>`;

// Поле-триггер: пустое показывает «Label» как плейсхолдер (label скрыт), заполненное — label + значение.
function trigger(id, size, value, label, extraCls) {
  const populated = !!value;
  return `<div class="ds-select-form ds-select-form--${size} ds-select-form--${populated ? 'populated' : 'empty'} pg-sel-trigger${extraCls ? ' ' + extraCls : ''}" id="${id}" role="button" tabindex="0" aria-haspopup="listbox" aria-expanded="false" data-sel-trigger>
              <div class="ds-input ds-input--${size} ds-input--${populated ? 'populated' : 'empty'}">
                <div class="ds-input__frame">
                  <div class="ds-input__content">
                    <span class="ds-input__label"${populated ? '' : ' hidden'}>${label}</span>
                    <span class="ds-input__field">${populated ? value : label}</span>
                  </div>
                  ${ARROW}
                </div>
              </div>
            </div>`;
}

// Пункт списка — как в стенде: три строки Label up / текст / Label down.
function item(label, opts) {
  const o = opts || {};
  const up = o.up !== undefined ? o.up : 'Label up';
  const down = o.down !== undefined ? o.down : 'Label down';
  const left = o.multi
    ? `<span class="ds-select-item__element-left"><label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox"${o.checked ? ' checked' : ''}><span class="ds-checkbox__box"></span></label></span>`
    : '';
  const right = o.right ? `<span class="ds-select-item__element-right">${o.right}</span>` : '';
  const attrs = ` data-opt data-value="${label.replace(/"/g, '&quot;')}" role="option" aria-selected="${o.checked ? 'true' : 'false'}"${o.extra ? ' ' + o.extra : ''}`;
  return `<div class="ds-select-item ds-select-item--false"${attrs}>${left}<div class="ds-select-item__content">${up ? `<span class="ds-select-item__label-up">${up}</span>` : ''}<span class="ds-select-item__label">${label}</span>${down ? `<span class="ds-select-item__label-down">${down}</span>` : ''}</div>${right}</div>`;
}

// Шторка снизу: контейнер Select (Container) со списком, поиском и кнопками.
function sheet(id, items, opts) {
  const o = opts || {};
  const head = o.title ? `<span class="pg-sel-sheet__title">${o.title}</span>` : '';
  const search = o.search
    ? `<div class="ds-select-container__search"><div class="ds-search ds-search--s"><span class="ds-search__icon"><span class="ds-icon-size ds-icon-size--5x"><svg class="i-search" data-ds-icon="1" aria-hidden="true" focusable="false"></svg></span></span><input class="ds-search__text pg-sel-search" type="search" placeholder="Поиск" aria-label="Поиск по списку"></div></div><div class="ds-divider"></div>`
    : '';
  const buttons = o.buttons
    ? `<div class="ds-divider"></div><div class="ds-select-container__button-group">${o.buttons}</div>`
    : '';
  return `<div class="ds-select-container pg-sel-sheet${o.cls ? ' ' + o.cls : ''}" id="${id}" role="dialog" aria-modal="true" aria-label="Выбор значения"${o.open === false ? ' hidden' : ''}${o.attrs || ''}>
              ${head}${search}<div class="ds-select-container__content">${items}</div>${buttons}
            </div>`;
}

const BTN_CANCEL = `<button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined ds-select-container__button" type="button" data-sel-cancel>Отмена</button>`;
const BTN_APPLY = `<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled ds-select-container__button" type="button" data-sel-apply>Применить</button>`;
const BTN_DONE = `<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled ds-select-container__button" type="button" data-sel-apply>Готово</button>`;

function chips(list, more) {
  return list.map((t) => `<span class="ds-chips ds-chips--outlined"><span class="ds-chips__label">${t}</span></span>`).join('') +
    (more ? `<span class="ds-chips__chip-text">${more}</span>` : '');
}

const CATS = ['Пицца', 'Паста', 'Салаты', 'Супы', 'Десерты', 'Напитки', 'Гарниры', 'Соусы'];
const DISHES30 = Array.from({ length: 30 }, (_, i) => 'Блюдо ' + String(i + 1).padStart(2, '0'));
const CUISINES = ['Итальянская', 'Японская', 'Русская', 'Кавказская', 'Китайская'];
const TIMES = ['09:00', '12:00', '15:00', '18:00', '21:00'];

export default {
  slug: 'select',
  name: 'Select',
  folder: 'Select_DS',

  lead: 'Селект на мобиле — шторка снизу: поле со стрелкой, список пунктами Select и кнопки внизу шторки. На этой странице только паттерны поведения; каждый пример интерактивный: откройте поле, выберите пункт, закройте шторку.',

  headExtra: `<link rel="stylesheet" href="../../../components-web/components/Radio-Button_DS/radio.css">
<link rel="stylesheet" href="../../../components-web/components/Radio-Button_DS/radio-icons.css">
<link rel="stylesheet" href="../../../components-web/components/Checkbox_DS/checkbox.css">
<link rel="stylesheet" href="../../../components-web/components/Checkbox_DS/checkbox-icons.css">`,

  css: `
  /* ── демо Select: обвязка страницы, не стили компонента ───────────── */
  .pg-sel-sheet { width: 100%; min-width: 0; }
  .pg-sel-sheet[hidden] { display: none !important; }
  .pg-sel-sheet--clip .ds-select-container__content { max-height: 256px; overflow-y: auto; }
  .pg-sel-sheet--half .ds-select-container__content { max-height: 170px; overflow: hidden; }
  .pg-sel-sheet__title { display: block; padding: 12px 16px 4px; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--ds-color-text-primary, #333333); }
  .pg-sel-search { border: 0; background: none; outline: none; padding: 0; width: 100%; font: inherit; color: inherit; }
  .pg-sel-trigger .ds-input__field { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  /* нативный select в форме — суть паттерна pat-select-12: список открывает система */
  .pg-sel-native-select { appearance: none; -webkit-appearance: none; border: 0; background: none; padding: 0; width: 100%; cursor: pointer; }
  .pg-sel-row2 { display: flex; gap: 8px; align-items: flex-start; }
  .pg-sel-row2 > * { flex: 1 1 0; min-width: 0; }
  .pg-sel-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
  .pg-sel-trigger--chips .ds-input__field { white-space: normal; overflow: visible; }
  .pg-sel-sheet .ds-select-item { cursor: pointer; }
  .pg-sel-sheet .ds-select-item.pg-active { background: var(--ds-color-select-item-hover-background, #f5f5f5); }
  /* В ДС у подписи пункта nowrap без обрезки — длинный текст выходит за пункт (журнал №321). */
  .pg-sel-sheet .ds-select-item__content { min-width: 0; }
  .pg-sel-sheet .ds-select-item__label { overflow: hidden; text-overflow: ellipsis; }
  .pg-sel-group { display: flex; flex-direction: column; gap: 8px; }
`,

  demo(p, i) {
    const tail = (hint) => `<p class="pg-pat__hint">${hint}</p><p class="pg-pat__out" aria-live="polite"></p>`;
    const phone = (inner, attrs) => `<div class="pg-pat__phone" data-sel${attrs ? ' ' + attrs : ''}>${inner}</div>`;

    switch (i) {
      case 0: // Панель списка ограничена по высоте — шторка со скроллом
        return phone(
          trigger('sel0', 'm', '', 'Категория') +
          sheet('sel0-sheet', CATS.map((c) => item(c)).join(''), { cls: 'pg-sel-sheet--clip' }) +
          tail('Список прокручивается внутри шторки, а поле с выбранным значением остаётся сверху. Нажмите строку — значение встанет в поле.'));
      case 1: // Высота селекта = высота поля ввода (56)
        return phone(
          `<div class="pg-sel-row2">
            <div class="ds-input ds-input--m ds-input--empty" id="sel1-input"><div class="ds-input__frame"><div class="ds-input__content"><span class="ds-input__label" hidden>Адрес</span><input class="ds-input__field" type="text" placeholder="Адрес" aria-label="Адрес"></div></div></div>` +
            trigger('sel1', 'm', '', 'Оплата') +
          `</div>` +
          sheet('sel1-sheet', ['Карта', 'Наличные', 'QR-код'].map((c) => item(c)).join(''), { open: false }) +
          tail('Поле и селект в одной строке формы — одной высоты 56 px; откройте селект и выберите вариант.'));

      case 2: // Длинное значение в триггере и длинный пункт
        return phone(
          trigger('sel2', 'm', 'Пицца Маргарита с томатами и моцареллой', 'Блюдо') +
          sheet('sel2-sheet', [
            item('Четыре сыра с грушей и грецким орехом', { up: '', down: '' }),
            item('Пепперони с острым перцем чили и базиликом', { up: '', down: '' }),
            item('Маргарита', { up: '', down: 'Классика' })
          ].join('')) +
          tail('Длинное значение в поле — одна строка с многоточием; в пункте — до двух строк. Нажмите «Маргарита», чтобы заменить значение.'));

      case 3: { // Много опций: поиск и порции
        const first = DISHES30.slice(0, 10).map((d) => item(d)).join('');
        const extra = DISHES30.slice(10).map((d) => item(d, { extra: 'data-extra hidden' })).join('');
        const more = `<div class="ds-select-item ds-select-item--false" data-more role="option" aria-selected="false"><div class="ds-select-item__content"><span class="ds-select-item__label">Показать ещё</span></div></div>`;
        return phone(
          trigger('sel3', 'm', '', 'Блюдо') +
          sheet('sel3-sheet', first + more + extra, { search: true }) +
          tail('Опций 30: строка поиска фильтрует список, «Показать ещё» открывает остальные. Введите «Блюдо 12» или нажмите «Показать ещё».'));
      }

      case 4: { // Мультивыбор с чекбоксами и подтверждением
        const multi = trigger('sel4', 'm', '', 'Категории', 'pg-sel-trigger--chips');
        // чипсы в поле: два выбранных и «+3»
        const chipsTrigger = multi.replace('<span class="ds-input__field">Категории</span>',
          `<span class="ds-input__field pg-sel-chips">${chips(['Пицца', 'Паста'], '+3')}</span>`);
        return phone(
          chipsTrigger +
          sheet('sel4-sheet', ['Пицца', 'Паста', 'Салаты', 'Супы', 'Десерты', 'Напитки']
            .map((c, k) => item(c, { multi: true, checked: k < 5 })).join(''), { buttons: BTN_CANCEL + BTN_APPLY }) +
          tail('Шторка не закрывается по тапу на пункт: чекбокс переключается, «Применить» фиксирует выбор, «Отмена» закрывает без изменений.'),
          'data-multi data-stay');
      }

      case 5: // Селект — крайняя мера: радиокнопки на три варианта + переключатель для бинарного
        return phone(
          `<div class="ds-radio-group ds-radio-group--vertical" role="radiogroup" aria-label="Способ оплаты">
            ${['Карта', 'Наличные', 'QR-код'].map((t, k) => `<label class="ds-radio"><input class="ds-radio__input" type="radio" name="sel5-pay"${k === 0 ? ' checked' : ''}><span class="ds-radio__box"></span><span class="ds-radio__label">${t}</span></label>`).join('')}
          </div>` +
          `<div class="ds-slide-toggle ds-slide-toggle__row"><span class="ds-slide-toggle__title">Сохранить карту</span>` +
          `<input class="ds-slide-toggle__input" type="checkbox" role="switch" aria-label="Сохранить карту" checked>` +
          `<span class="ds-slide-toggle__track"></span></div>` +
          tail('Выбор из трёх вариантов — радиокнопки, выбор «да/нет» — переключатель, а не селект: один тап по строке. Переключите вариант.'));

      case 6: // Что ломается: заголовок, поиск, «Отмена»
        return phone(
          trigger('sel6', 'm', '', 'Категория') +
          sheet('sel6-sheet', CATS.slice(0, 4).map((c) => item(c)).join(''), { title: 'Выбор категории', search: true, buttons: BTN_CANCEL }) +
          tail('Шторка закрывается без выбора кнопкой «Отмена», а печатать нужно в строку поиска. Нажмите «Отмена» или выберите пункт.'));

      case 7: // Тач-зоны: строка на всю ширину, не ниже 48
        return phone(
          trigger('sel7', 'm', '', 'Категория') +
          sheet('sel7-sheet', CATS.slice(0, 4).map((c) => item(c)).join('')) +
          tail('Строка опции занимает всю ширину шторки и не ниже 68 px — палец попадает в нужную строку. Нажмите любую.'));

      case 8: // Длинный список — единственный повод
        return phone(
          trigger('sel8', 'm', '', 'Кухня') +
          sheet('sel8-sheet', CUISINES.map((c) => item(c)).join(''), { search: true, open: false }) +
          tail('Селект взят под длинный список: откройте поле и найдите кухню в строке поиска.'));

      case 9: // Список не уходит за нижний край
        return phone(
          trigger('sel9', 'm', '', 'Категория') +
          sheet('sel9-sheet', CATS.slice(0, 6).map((c) => item(c)).join('')) +
          tail('Шторка снизу: у нижнего края экрана ни одна опция не обрезается. Нажмите последнюю строку — она выбирается.'));

      case 10: { // Размер селекта в тесной форме: s и xs
        const s = trigger('sel10s', 's', '', 'Размер S');
        const xs = trigger('sel10xs', 'xs', '', 'XS');
        return phone(
          trigger('sel10', 'm', '', 'Размер M') + s + xs +
          sheet('sel10-sheet', ['Карта', 'Наличные', 'QR-код'].map((c) => item(c)).join(''), { open: false }) +
          tail('M — 56 px, S — 36 px, XS — 28 px: в тесной форме строка занимает меньше места. Откройте любое поле.'));
      }

      case 11: // Селект или dropdown — не смешивать
        return phone(
          trigger('sel11', 'm', '', 'Заказ') +
          sheet('sel11-sheet', ['Заказ №1187', 'Заказ №1188', 'Заказ №1189'].map((c) => item(c)).join(''), { open: false }) +
          `<div class="pg-pat__chips" data-chips>
            <div class="ds-chips ds-chips--outlined" role="button" tabindex="0" data-chip><span class="ds-chips__label">Все заказы</span></div>
            <div class="ds-chips ds-chips--outlined" role="button" tabindex="0" data-chip><span class="ds-chips__label">Сортировать</span></div>
          </div>` +
          tail('Селект выбирает значение и держит его в поле, фильтр и сортировка — отдельными чипсами рядом. Нажмите чипс и пункт списка.'));

      case 12: // Форма: нативный select вместо кастомного списка
        // Нативный select — суть паттерна (R90): оформление полем ДС, но список
        // открывает сама система — кастомной шторки у поля времени нет.
        return phone(
          `<div class="ds-input ds-input--m ds-input--empty"><div class="ds-input__frame"><div class="ds-input__content"><span class="ds-input__label" hidden>Адрес</span><input class="ds-input__field" type="text" placeholder="Адрес доставки" aria-label="Адрес доставки"></div></div></div>` +
          `<div class="ds-select-form ds-select-form--m pg-sel-native">
            <div class="ds-input ds-input--m ds-input--populated">
              <div class="ds-input__frame">
                <div class="ds-input__content">
                  <span class="ds-input__label">Время</span>
                  <select class="ds-input__field pg-sel-native-select" aria-label="Время">${TIMES.map((t) => `<option>${t}</option>`).join('')}</select>
                </div>
                ${ARROW}
              </div>
            </div>
          </div>` +
          tail('Адрес печатается в поле, а время — нативный select: его список открывает система поверх формы. Выберите время.'));

      case 13: // Два-три значения — радиокнопки, не селект
        return phone(
          `<div class="ds-radio-group ds-radio-group--vertical" role="radiogroup" aria-label="Способ оплаты">
            ${['Картой', 'Наличными'].map((t, k) => `<label class="ds-radio"><input class="ds-radio__input" type="radio" name="sel13-pay"${k === 0 ? ' checked' : ''}><span class="ds-radio__box"></span><span class="ds-radio__label">${t}</span></label>`).join('')}
          </div>` +
          tail('Способ оплаты из двух значений — радиокнопки прямо в форме: один тап вместо раскрытия списка. Переключите вариант.'));

      case 14: // Панель у нижнего края раскрывается вверх, триггер виден
        return phone(
          sheet('sel14-sheet', ['Бар', 'Веранда', 'Зал', 'Терраса'].map((c) => item(c)).join(''), { cls: 'pg-sel-sheet--half' }) +
          trigger('sel14', 'm', 'Бар', 'Зона') +
          tail('Панель раскрыта вверх с отступом 8 px и не закрывает поле: выбранная зона «Бар» видна, последний пункт обрезан — список продолжается.'));

      case 15: // Свайп вниз закрывает без подтверждения
        return phone(
          trigger('sel15', 'm', 'Итальянская', 'Кухня') +
          sheet('sel15-sheet', CUISINES.map((c) => item(c)).join(''), { buttons: BTN_CANCEL + BTN_DONE, attrs: ' data-swipe-close data-swipe-out="Шторка закрыта свайпом — значение не изменилось"' }) +
          tail('Свайп вниз по шторке (потяните мышью вниз) или «Отмена» закрывают её без применения; «Готово» фиксирует пункт.'),
          'data-stay');

      default:
        return phone(trigger('selx' + i, 'm', '', 'Label') + tail('Пример.'));
    }
  },

  script: `
(function () {
  function norm(s) { return (s || '').toLowerCase().replace(/ё/g, 'е'); }

  [].forEach.call(document.querySelectorAll('[data-sel]'), function (root) {
    var trigger = root.querySelector('[data-sel-trigger]');
    var sheet = root.querySelector('.pg-sel-sheet');
    var out = root.querySelector('.pg-pat__out');
    var field = trigger ? trigger.querySelector('.ds-input__field') : null;
    var label = trigger ? trigger.querySelector('.ds-input__label') : null;

    function say(t) { if (out) out.textContent = t || ''; }
    function open() { if (!sheet) return; sheet.hidden = false; if (trigger) trigger.setAttribute('aria-expanded', 'true'); }
    function close(msg) { if (!sheet) return; sheet.hidden = true; if (trigger) trigger.setAttribute('aria-expanded', 'false'); if (msg) say(msg); }

    function setValue(v) {
      if (!field || !label) return;
      field.textContent = v;
      label.hidden = false;
      trigger.classList.remove('ds-select-form--empty'); trigger.classList.add('ds-select-form--populated');
      var inp = trigger.querySelector('.ds-input');
      if (inp) { inp.classList.remove('ds-input--empty'); inp.classList.add('ds-input--populated'); }
    }

    if (trigger) {
      trigger.addEventListener('click', function () { if (sheet && sheet.hidden) open(); else close(); });
      trigger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trigger.click(); }
      });
    }

    /* свайп вниз по шторке закрывает без подтверждения */
    if (sheet) {
      var startY = null;
      sheet.addEventListener('pointerdown', function (e) { startY = e.clientY; });
      sheet.addEventListener('pointerup', function (e) {
        if (startY != null && e.clientY - startY > 40 && sheet.hasAttribute('data-swipe-close')) {
          startY = null;
          close(sheet.getAttribute('data-swipe-out') || '');
          return;
        }
        startY = null;
      });

      sheet.addEventListener('click', function (e) {
        if (e.target.closest('[data-sel-apply]')) {
          var chosen = [].slice.call(sheet.querySelectorAll('[data-opt][aria-selected="true"]'));
          var names = chosen.map(function (o) { return o.getAttribute('data-value'); });
          if (names.length && !root.hasAttribute('data-multi')) setValue(names[0]);
          close((root.hasAttribute('data-multi') ? 'Применено: ' : 'Выбрано: ') + names.join(', '));
          return;
        }
        if (e.target.closest('[data-sel-cancel]')) { close('Закрыто без выбора'); return; }

        var more = e.target.closest('[data-more]');
        if (more) {
          [].slice.call(sheet.querySelectorAll('[data-extra]')).forEach(function (el) { el.hidden = false; });
          more.hidden = true;
          return;
        }

        var opt = e.target.closest('[data-opt]');
        if (!opt) return;
        if (root.hasAttribute('data-multi')) {
          var sel = opt.getAttribute('aria-selected') !== 'true';
          opt.setAttribute('aria-selected', sel ? 'true' : 'false');
          var cb = opt.querySelector('.ds-checkbox__input');
          if (cb) cb.checked = sel;
          return; /* шторка не закрывается по тапу на опцию */
        }
        [].slice.call(sheet.querySelectorAll('[data-opt]')).forEach(function (el) {
          el.classList.remove('pg-active'); el.setAttribute('aria-selected', 'false');
        });
        opt.setAttribute('aria-selected', 'true'); opt.classList.add('pg-active');
        var v = opt.getAttribute('data-value');
        /* data-stay: тап только отмечает пункт; подтверждает «Готово», а свайп/«Отмена»
           сохраняют последнее подтверждённое значение (R90, pat-select-15) */
        if (root.hasAttribute('data-stay')) { say('Отмечено: «' + v + '»'); return; }
        setValue(v);
        close('Выбрано: «' + v + '»');
      });

      var q = sheet.querySelector('.pg-sel-search');
      if (q) {
        q.addEventListener('input', function () {
          var t = norm(q.value.trim());
          var opts = [].slice.call(sheet.querySelectorAll('[data-opt]'));
          var more = sheet.querySelector('[data-more]');
          if (!t) {
            /* пусто — снова первые 10 и пункт «Показать ещё» */
            opts.forEach(function (el) {
              el.hidden = !!el.hasAttribute('data-extra');
            });
            if (more) more.hidden = false;
            return;
          }
          opts.forEach(function (el) {
            el.hidden = norm(el.getAttribute('data-value')).indexOf(t) < 0;
          });
          if (more) more.hidden = true;
        });
      }
    }

    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet && !sheet.hidden) { e.stopPropagation(); close('Закрыто без выбора'); }
    });
  });

  /* чипсы-фильтры: клик переключает выбранное состояние компонента Chips */
  [].forEach.call(document.querySelectorAll('[data-chip]'), function (c) {
    function tgl() { c.classList.toggle('ds-chips--outlined'); }
    c.addEventListener('click', tgl);
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tgl(); } });
  });
})();
`,

  // Интерактив: проверки по карточкам (выполняются в браузере после загрузки страницы).
  checks: [
    { name: 'pat-0: шторка-скролл 8 пунктов, контент прокручивается', js: `(function(){var r=document.querySelector('#pat-select-0 [data-sel]');var c=r.querySelector('.ds-select-container__content');return r.querySelectorAll('[data-opt]').length===8 && c.scrollHeight>c.clientHeight+50;})()` },
    { name: 'pat-0: выбор пункта ставит значение в поле', js: `(function(){var r=document.querySelector('#pat-select-0 [data-sel]');r.querySelectorAll('[data-opt]')[2].click();var f=r.querySelector('.ds-input__field');return f.textContent==='Салаты' && !r.querySelector('.ds-input__label').hidden;})()` },
    { name: 'pat-1: поле и селект одной высоты 48', js: `(function(){var a=document.querySelector('#sel1-input').getBoundingClientRect().height;var b=document.querySelector('#sel1').getBoundingClientRect().height;return Math.abs(a-48)<1 && Math.abs(b-48)<1;})()` },
    { name: 'pat-2: длинное значение обрезается многоточием, пункт ≤ двух строк', js: `(function(){var r=document.querySelector('#pat-select-2 [data-sel]');var f=r.querySelector('.ds-input__field');var cs=getComputedStyle(f);var li=r.querySelector('.ds-select-item__label');return cs.textOverflow==='ellipsis' && f.scrollWidth>f.clientWidth && li.getBoundingClientRect().height<=44;})()` },
    { name: 'pat-3: поиск ищет по всем 30, «Показать ещё» раскрывает 20', js: `(function(){var r=document.querySelector('#pat-select-3 [data-sel]');var q=r.querySelector('.pg-sel-search');q.value='Блюдо 12';q.dispatchEvent(new Event('input'));var v=[].slice.call(r.querySelectorAll('[data-opt]')).filter(function(e){return !e.hidden;}).length;q.value='';q.dispatchEvent(new Event('input'));r.querySelector('[data-more]').click();var ex=[].slice.call(r.querySelectorAll('[data-extra]')).filter(function(e){return !e.hidden;}).length;return v===1 && ex===20;})()` },
    { name: 'pat-4: чекбокс виден и переключается, шторка остаётся, «Применить» закрывает', js: `(function(){var r=document.querySelector('#pat-select-4 [data-sel]');var it=r.querySelector('[data-opt]');var box=it.querySelector('.ds-checkbox__box');var s=getComputedStyle(box);var visible=(s.backgroundImage!=='none')||(s.boxShadow!=='none')||parseFloat(s.borderTopWidth)>0;it.click();var cb=it.querySelector('.ds-checkbox__input');var open=!r.querySelector('.pg-sel-sheet').hidden;r.querySelector('[data-sel-apply]').click();return visible && cb.checked===false && open && r.querySelector('.pg-sel-sheet').hidden && /Применено/.test(r.querySelector('.pg-pat__out').textContent);})()` },
    { name: 'pat-5: три радиокнопки, переключение работает', js: `(function(){var r=document.querySelector('#pat-select-5');var rs=r.querySelectorAll('.ds-radio__input');var box=r.querySelector('.ds-radio__box');var bg=getComputedStyle(box).backgroundImage;rs[1].click();return rs.length===3 && rs[1].checked && bg!=='none';})()` },
    { name: 'pat-6: «Отмена» закрывает без выбора', js: `(function(){var r=document.querySelector('#pat-select-6 [data-sel]');r.querySelector('[data-sel-cancel]').click();var f=r.querySelector('.ds-input__field');return r.querySelector('.pg-sel-sheet').hidden && f.textContent==='Категория';})()` },
    { name: 'pat-7: строка на всю ширину шторки и ≥48 px', js: `(function(){var r=document.querySelector('#pat-select-7 [data-sel]');var it=r.querySelector('[data-opt]');var w=it.getBoundingClientRect().width;var c=r.querySelector('.ds-select-container__content').getBoundingClientRect().width;return it.getBoundingClientRect().height>=48 && Math.abs(w-c)<1;})()` },
    { name: 'pat-8: триггер открывает шторку, пункт заполняет поле', js: `(function(){var r=document.querySelector('#pat-select-8 [data-sel]');r.querySelector('[data-sel-trigger]').click();var open=!r.querySelector('.pg-sel-sheet').hidden;r.querySelectorAll('[data-opt]')[1].click();return open && r.querySelector('.ds-input__field').textContent==='Японская';})()` },
    { name: 'pat-9: все 6 пунктов видны без обрезки', js: `(function(){var r=document.querySelector('#pat-select-9 [data-sel]');var sh=r.querySelector('.pg-sel-sheet');var ph=r.getBoundingClientRect();var sb=sh.getBoundingClientRect();return r.querySelectorAll('[data-opt]:not([hidden])').length===6 && sb.bottom<=ph.bottom+1;})()` },
    { name: 'pat-10: M=48, S=36, XS=28 — по компоненту', js: `(function(){var m=document.querySelector('#sel10').getBoundingClientRect().height;var s=document.querySelector('#sel10s').getBoundingClientRect().height;var x=document.querySelector('#sel10xs').getBoundingClientRect().height;return Math.abs(m-48)<1 && Math.abs(s-36)<1 && Math.abs(x-28)<1;})()` },
    { name: 'pat-11: чипс переключается, селект выбирает значение', js: `(function(){var r=document.querySelector('#pat-select-11 [data-sel]');var chip=r.querySelector('[data-chip]');var before=chip.classList.contains('ds-chips--outlined');chip.click();var after=chip.classList.contains('ds-chips--outlined');r.querySelector('[data-sel-trigger]').click();r.querySelectorAll('[data-opt]')[0].click();return before!==after && r.querySelector('.ds-input__field').textContent==='Заказ №1187';})()` },
    { name: 'pat-12: адрес вводится, время — настоящий нативный select', js: `(function(){var r=document.querySelector('#pat-select-12 [data-sel]');var inp=r.querySelector('input[type=text]');inp.value='ул. Ленина, 12';inp.dispatchEvent(new Event('input'));var s=r.querySelector('select');var before=s.value;s.selectedIndex=2;s.dispatchEvent(new Event('change'));return inp.value==='ул. Ленина, 12' && s.options.length===5 && s.value!==before && !r.querySelector('.pg-sel-sheet');})()` },
    { name: 'pat-13: две радиокнопки, переключение работает', js: `(function(){var r=document.querySelector('#pat-select-13');var rs=r.querySelectorAll('.ds-radio__input');rs[1].click();return rs.length===2 && rs[1].checked;})()` },
    { name: 'pat-14: панель выше поля, триггер виден, последний пункт обрезан', js: `(function(){var r=document.querySelector('#pat-select-14 [data-sel]');var sh=r.querySelector('.pg-sel-sheet');var tr=r.querySelector('[data-sel-trigger]');var sb=sh.getBoundingClientRect(), tb=tr.getBoundingClientRect();var c=sh.querySelector('.ds-select-container__content');return sb.bottom<=tb.top && tr.getBoundingClientRect().height>0 && c.scrollHeight>c.clientHeight+10;})()` },
    { name: 'pat-15: свайп вниз закрывает шторку без применения', js: `(function(){var r=document.querySelector('#pat-select-15 [data-sel]');var sh=r.querySelector('.pg-sel-sheet');var y=sh.getBoundingClientRect().top+40;sh.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientY:y}));sh.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientY:y+80}));return sh.hidden && /свайпом/.test(r.querySelector('.pg-pat__out').textContent);})()` },
    { name: 'pat-15: «Готово» фиксирует пункт в поле', js: `(function(){var r=document.querySelector('#pat-select-15 [data-sel]');var f=r.querySelector('.ds-input__field');var before=f.textContent;r.querySelector('[data-opt][data-value="Русская"]').click();var notApplied=f.textContent===before;r.querySelector('[data-sel-apply]').click();return notApplied && f.textContent==='Русская';})()` }
  ],

  leadCatalog: 'Селект на мобиле: шторка снизу, поле 56 со стрелкой, пункты Select и кнопки внизу; здесь — только паттерны поведения с живыми примерами.',
  required: ['class="ds-select-form ds-select-form--', 'class="ds-select-item ds-select-item--'],
  thumb: '<i class="idx-pv-field idx-pv-field--sel"><i class="idx-pv-bar idx-pv-w56"></i><i class="idx-pv-chev"></i></i>'
};
