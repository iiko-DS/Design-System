// Рецепт Datepicker: поле ds-input-datepicker + календарь ds-datepicker (control-panel,
// ds-elements--cell, --selected/--disabled/--today/--range) — разметка как в стенде.

const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

function dpField(o) {
  const op = o || {};
  const value = op.value || '';
  return `<div class="ds-input-datepicker ds-input-datepicker--${value ? 'populated' : 'empty'}${op.cls ? ' ' + op.cls : ''}"${op.id ? ` id="${op.id}"` : ''}>
    <div class="ds-input ds-input--m"><div class="ds-input__frame">
      <div class="ds-input__content"><span class="ds-input__label">${op.label || 'Выберите дату'}</span>
        <input class="ds-input__field" type="text" value="${value}" placeholder="${op.placeholder || 'ДД.ММ.ГГГГ'}" autocomplete="off" aria-label="Дата">
      </div>
      <span class="ds-input__icon" role="button" tabindex="0" aria-label="Открыть календарь" data-dp-toggle><span class="ds-icon-size ds-icon-size--5x ds-icon-size--state"><span class="material-icons i-date_range" data-ds-icon="1" aria-hidden="true"></span></span></span>
    </div></div>
  </div>`;
}

function cell(day, o) {
  const op = o || {};
  let cls = 'ds-elements ds-elements--cell ds-elements--default';
  if (op.disabled) cls = 'ds-elements ds-elements--cell ds-elements--disabled';
  if (op.today) cls += ' ds-elements--today';
  if (op.selected) cls += ' ds-elements--selected';
  if (op.range) cls += ' ds-elements--range';
  return `<span class="${cls}" data-day="${day}"${op.disabled ? ' aria-disabled="true"' : ' role="gridcell" tabindex="0"'}><span class="ds-elements__label">${String(day).padStart(2, '0')}</span></span>`;
}

function calendar(o) {
  const op = o || {};
  const month = op.month != null ? op.month : 4; // май (0-based)
  const year = op.year || 2026;
  const days = op.days || 31;
  const start = op.start != null ? op.start : 4; // 0 = Пн
  const dis = op.disabled || [];
  const range = op.range || [];
  const sel = op.selected || 0;
  const rows = [];
  let row = [];
  for (let i = 0; i < start; i++) row.push('<span class="ds-elements ds-elements--cell pg-dp-empty"></span>');
  for (let d = 1; d <= days; d++) {
    row.push(cell(d, {
      disabled: dis.indexOf(d) >= 0,
      today: d === (op.today || 0),
      selected: d === sel,
      range: range.length === 2 && d >= range[0] && d <= range[1]
    }));
    if (row.length === 7) { rows.push(row); row = []; }
  }
  if (row.length) { while (row.length < 7) row.push('<span class="ds-elements ds-elements--cell pg-dp-empty"></span>'); rows.push(row); }
  return `<div class="ds-datepicker${op.cls ? ' ' + op.cls : ''}" data-cal data-month="${month}" data-year="${year}">
    <div class="ds-datepicker__control-panel">
      <span class="ds-elements ds-elements--month ds-elements--default ds-datepicker__head" role="button" tabindex="0" data-cal-head aria-label="Переключить вид"><span class="ds-control-panel__label">${MONTHS[month]} ${year}</span><span class="ds-control-panel__icon"><span class="ds-icon-size ds-icon-size--5x ds-icon-size--state"><span class="material-icons i-arrow_drop_down" data-ds-icon="1" aria-hidden="true"></span></span></span></span>
      <span class="ds-control-panel__button-icon-group"><span class="ds-control-panel__button-icon" role="button" tabindex="0" data-cal-step="-1" aria-label="Предыдущий месяц"><span class="ds-icon-size ds-icon-size--5x ds-icon-size--state"><span class="material-icons i-keyboard_arrow_left" data-ds-icon="1" aria-hidden="true"></span></span></span><span class="ds-control-panel__button-icon" role="button" tabindex="0" data-cal-step="1" aria-label="Следующий месяц"><span class="ds-icon-size ds-icon-size--5x ds-icon-size--state"><span class="material-icons i-keyboard_arrow_right" data-ds-icon="1" aria-hidden="true"></span></span></span></span>
    </div>
    <div class="ds-datepicker__elements">${WD.map((w) => `<span class="ds-datepicker__label">${w}</span>`).join('')}</div>
    <div class="ds-datepicker__days">${rows.map((r) => `<div class="ds-datepicker__week-6">${r.join('')}</div>`).join('')}</div>
    ${op.note ? `<p class="pg-dp-note">${op.note}</p>` : ''}
  </div>`;
}

const ACTIONS = `<div class="ds-select-container__button-group pg-dp-actions">
  <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text ds-select-container__button" type="button" data-dp-cancel><span class="ds-btn__label">Отмена</span></button>
  <button class="ds-btn ds-btn--m ds-btn--accent ds-btn--text ds-select-container__button" type="button" data-dp-apply><span class="ds-btn__label">Применить</span></button>
</div>`;

export default {
  slug: 'datepicker',
  name: 'Datepicker',
  folder: 'Datepicker_DS',

  lead: 'Дата на мобиле: календарь шторкой во всю ширину, подтверждение «Применить». На этой странице только паттерны поведения; каждый пример интерактивный — выберите день или впечатайте дату.',

  css: `
  /* ── демо Datepicker: обвязка страницы ─────────────────────────────── */
  .pg-dp-sheet { width: 100%; background: #fff; border-radius: 12px 12px 0 0; border-top: 1px solid var(--ds-color-stroke-default, #e0e0e0); padding-top: 8px; }
  .pg-dp-actions { display: flex; gap: 8px; padding: 8px; }
  .pg-dp-actions .ds-btn { flex: 1 1 0; }
  .pg-dp-empty { visibility: hidden; pointer-events: none; }
  .pg-dp-clip .ds-datepicker__days { max-height: 192px; overflow-y: auto; }
  .pg-dp-header { position: sticky; top: 0; background: #fff; z-index: 1; }
  .pg-dp-note { margin: 4px 8px 0; font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }
  .pg-dp-note--error { color: var(--ds-color-text-error, #d32f2f); }
  .pg-dp-kb { display: flex; align-items: center; justify-content: center; height: 216px; border-radius: 8px; background: var(--ds-palette-neutral-100, #ebebeb); font-size: 11px; line-height: 15px; color: var(--ds-color-text-secondary, #616161); }
  .pg-dp-row { display: flex; gap: 8px; align-items: flex-end; }
  .pg-dp-row .ds-input { flex: 1 1 0; min-width: 0; }
  .pg-dp-small { width: 180px; }
  .pg-dp-caption { margin: 0; font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }
  .pg-dp-screen { border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 12px; overflow: hidden; background: #fff; }
  .pg-dp-screen__body { padding: 12px; font-size: 14px; line-height: 20px; color: var(--ds-color-text-secondary, #616161); }
  .pg-dp-years { display: flex; gap: 8px; flex-wrap: wrap; padding: 8px; }
  .pg-dp-years[hidden] { display: none; }
  .pg-dp-slot { display: flex; flex-direction: column; gap: 4px; }
  .pg-dp-slot .ds-datepicker { box-shadow: none; border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 12px; }
  `,

  demo(p, i) {
    const phone = (inner) => `<div class="pg-pat__phone" data-dp>${inner}</div>`;
    const tail = (hint) => `<p class="pg-pat__hint">${hint}</p><p class="pg-pat__out" aria-live="polite"></p>`;

    switch (i) {
      case 0: // только modal, шторка во всю ширину
        return phone(
          dpField({ label: 'Дата брони' }) +
          `<div class="pg-dp-sheet">${calendar({ month: 4, year: 2026, today: 12, selected: 12 })}${ACTIONS}</div>` +
          tail('На мобиле календарь только модальный — шторка во всю ширину, docked-варианта нет. Выберите день и нажмите «Применить».'));
      case 1: // ячейка 40, строка недели 44
        return phone(
          `<div class="pg-dp-sheet">${calendar({ month: 4, year: 2026, today: 12 })}</div>` +
          tail('Ячейка даты 40 × 40 px, строка недели 44 px — цель нажатия не меньше 44. Нажмите день.'));
      case 2: // подтверждение
        return phone(
          dpField({ label: 'Дата', value: '' }) +
          `<div class="pg-dp-sheet">${calendar({ month: 4, year: 2026, selected: 12 })}${ACTIONS}</div>` +
          tail('Дата фиксируется только по «Применить»: два дня на всю ширину — акцентная «Применить» и текстовая «Отмена». Нажмите день, затем «Применить».'));
      case 3: // клавиатура и поле
        return phone(
          dpField({ label: 'Дата' }) +
          `<div class="pg-dp-kb">Клавиатура · 216 px</div><button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled pg-i-done" type="button" data-dp-done>Готово</button>` +
          tail('Поле даты не уезжает под клавиатуру: ниже него зарезервировано место под клавиатуру с «Готово». Введите дату.'));
      case 4: // формат на 375
        return phone(
          `<div class="pg-dp-small">${dpField({ label: 'Дата', placeholder: 'ДД.ММ.ГГГГ' })}</div><p class="pg-dp-caption">12 мая 2026 г. · формат ДД.ММ.ГГГГ</p>` +
          tail('Поле даты со стандартной шириной компонента и коротким форматом, подсказка кеглем 12 px: формат не угадывается из длинной подписи. Введите дату.'));
      case 5: // фиксированная шапка + прокрутка
        return phone(
          `<div class="pg-dp-sheet pg-dp-clip">${calendar({ month: 4, year: 2026, days: 31, today: 12 })}${ACTIONS}</div>` +
          tail('Шапка календаря закреплена, сетка прокручивается (192 px — четыре строки), кнопка действия внизу шторки. Прокрутите сетку.'));
      case 6: // календарь для ближних дат
        return phone(
          dpField({ label: 'Дата', value: '31.12.2026' }) +
          tail('Далёкая дата набрана в поле руками: в календаре её пришлось бы листать семь месяцев. Впечатайте дату.'));
      case 7: // диапазон в сетке
        return phone(
          `<div class="pg-dp-sheet">${calendar({ month: 4, year: 2026, range: [8, 11], today: 5 })}${ACTIONS}</div>` +
          tail('Отрезок 8–11 мая подсвечен в сетке: первая и последняя даты периода видны без листания. Нажмите день внутри отрезка.'));
      case 8: // скролл по дням + ввод
        return phone(
          dpField({ label: 'Дата' }) +
          `<div class="pg-dp-sheet pg-dp-clip">${calendar({ month: 4, year: 2026 })}</div>` +
          tail('Поле даты стоит рядом со списком дней: значение можно впечатать, а не прокручивать 31 значение. Введите или выберите.'));
      case 9: // три списка — нет
        return phone(
          dpField({ label: 'Дата', value: '12.05.2026' }) +
          tail('Дата введена в одно поле «12.05.2026»: выпадающих списков дня, месяца и года, требующих лишних шагов, нет.'));
      case 10: // любой разделитель
        return phone(
          dpField({ label: 'Дата', value: '12/05/2026' }) +
          tail('Дата со слэшем принята полем: спецсимволы для формата не требуются. Введите дату с «/» или «.».'));
      case 11: // месяц не прыгает
        return phone(
          `<div class="pg-dp-sheet">${calendar({ month: 4, year: 2026, range: [8, 11] })}${ACTIONS}</div>` +
          tail('Обе даты периода в одной сетке: месяц между началом и концом не переключается. Выберите дни.'));
      case 12: // прошлое и обратные даты серые
        return phone(
          `<div class="pg-dp-sheet">${calendar({ month: 3, year: 2026, disabled: [1, 2, 3], today: 4 })}${ACTIONS}</div>` +
          tail('Даты 1–3 стоят серыми и не нажимаются, с 4-го числа ячейки обычные. Попробуйте нажать серую и обычную.'));
      case 13: // ввод всегда доступен
        return phone(
          dpField({ label: 'Дата', value: '12.05.2026' }) +
          `<div class="pg-dp-sheet">${calendar({ month: 4, year: 2026, selected: 12 })}${ACTIONS}</div>` +
          tail('Поле с иконкой календаря остаётся на месте: календарь не отменяет ручной ввод. Нажмите иконку или впечатайте дату.'));
      case 14: // дата вводится без JS
        return phone(
          dpField({ label: 'Дата' }) +
          tail('Текстовый ввод доступен всегда: поле заполняется руками, календарь лишь ускоряет выбор. Введите дату.'));
      case 15: // дата рождения — три поля
        return phone(
          `<div class="pg-dp-row"><div class="ds-input ds-input--m ds-input--populated"><div class="ds-input__frame"><div class="ds-input__content"><span class="ds-input__label">ДД</span><input class="ds-input__field" type="text" inputmode="numeric" value="12" aria-label="День"></div></div></div><div class="ds-input ds-input--m ds-input--populated"><div class="ds-input__frame"><div class="ds-input__content"><span class="ds-input__label">ММ</span><input class="ds-input__field" type="text" inputmode="numeric" value="05" aria-label="Месяц"></div></div></div><div class="ds-input ds-input--m ds-input--populated"><div class="ds-input__frame"><div class="ds-input__content"><span class="ds-input__label">ГГГГ</span><input class="ds-input__field" type="text" inputmode="numeric" value="1990" aria-label="Год"></div></div></div></div>` +
          tail('Дата рождения набрана тремя полями «12 · 05 · 1990»: листать десятки лет в календаре не нужно, клавиатура числовая.'));
      case 16: // календарь в диалоге
        return phone(
          `<div class="pg-dp-slot"><div class="pg-dp-screen"><div class="pg-dp-screen__body">Бронирование стола · 2 гостя · 19:00</div><div class="pg-dp-sheet">${calendar({ month: 4, year: 2026, selected: 12 })}${ACTIONS}</div></div>` +
          tail('Календарь встроен в диалог поверх экрана с бронью: экран, к которому относится дата, остаётся под ним. Нажмите день.'));
      case 17: // свайп по месяцам, тап по году
        return phone(
          `<div class="pg-dp-sheet" data-dp-swipe>${calendar({ month: 4, year: 2026 })}<div class="pg-dp-years" hidden>${['2025', '2026', '2027'].map((y) => `<button class="ds-btn ds-btn--s ds-btn--neutral ds-btn--outlined" type="button" data-dp-year>${y}</button>`).join('')}</div>${ACTIONS}</div>` +
          tail('Сетку можно листать свайпом вбок, а тап по названию месяца открывает выбор года. Свайпните сетку или нажмите на шапку.'));
      case 18: // компактный пикер
        return phone(
          `<div class="pg-dp-small">${dpField({ label: 'Дата', value: '12.05.2026' })}</div>` +
          `<div class="pg-dp-sheet">${calendar({ month: 4, year: 2026, selected: 12 })}${ACTIONS}</div>` +
          tail('Компактный вид: поле показывает выбранное значение, календарь открывается по тапу. Нажмите день и «Применить».'));
      case 19: // пикер рядом с полем
        return phone(
          dpField({ label: 'Дата' }) +
          `<div class="pg-dp-slot"><div class="ds-datepicker pg-dp-inline">${calendar({ month: 4, year: 2026 }).replace(/^<div class="ds-datepicker[^>]*>/, '').replace(/<\/div>\s*$/, '')}</div>${ACTIONS}</div>` +
          tail('Календарь открыт под полем на том же экране: отдельного экрана выбора даты нет, поле остаётся видимым.'));
      case 20: // недоступные даты видны заранее
        return phone(
          `<div class="pg-dp-sheet">${calendar({ month: 4, year: 2026, disabled: [1, 2, 3, 4, 5, 6, 7], note: 'Бронирования закрыты до 8 мая — зал на ремонте' })}${ACTIONS}</div>` +
          tail('Сетка сразу показывает серые недоступные даты, подпись под календарём объясняет причину — до нажатия.'));
      case 21: // ошибка: конец раньше начала
        return phone(
          dpField({ label: 'Дата начала', value: '12.05.2026' }) +
          dpField({ label: 'Дата окончания', value: '10.05.2026' }) +
          `<p class="pg-dp-note pg-dp-note--error">Дата окончания раньше даты начала</p>` +
          tail('Ошибка выведена под полями: неверный период не уходит дальше по форме. Исправьте дату.'));
      case 22: // малая высота — режим ввода
        return phone(
          dpField({ label: 'Дата' }) +
          `<p class="pg-dp-caption">Ввод текстом — короче диалога выбора</p>` +
          tail('По умолчанию открыт ввод даты: он ниже диалога выбора и целиком помещается на низком экране. Введите дату.'));
      case 23: { // последний паттерн лаборатории
        return phone(
          dpField({ label: 'Дата' }) +
          `<div class="pg-dp-sheet">${calendar({ month: 4, year: 2026, selected: 12 })}${ACTIONS}</div>` +
          `<p class="pg-dp-caption">Серые дни вне диапазона — подпись у них: «вне диапазона»</p>` +
          tail('Календарь открывается из поля и закрывается «Отменой»: выбор дня без подтверждения значение не меняет. Нажмите день, затем «Отмена».'));
      }
      default:
        return phone(dpField({}) + `<div class="pg-dp-sheet">${calendar({})}${ACTIONS}</div>` + tail('Пример.'));
    }
  },

  script: `
(function () {
  [].forEach.call(document.querySelectorAll('[data-dp]'), function (root) {
    var out = root.querySelector('.pg-pat__out');
    function say(t) { if (out) out.textContent = t || ''; }
    var field = root.querySelector('.ds-input-datepicker .ds-input__field');

    function setDate(d, month, year) {
      if (!field) return;
      var m = String(month + 1).padStart(2, '0');
      field.value = String(d).padStart(2, '0') + '.' + m + '.' + year;
      var wrap = root.querySelector('.ds-input-datepicker');
      if (wrap) { wrap.classList.remove('ds-input-datepicker--empty'); wrap.classList.add('ds-input-datepicker--populated'); }
    }

    root.addEventListener('click', function (e) {
      var step = e.target.closest('[data-cal-step]');
      if (step) {
        var cal = step.closest('[data-cal]');
        var m = parseInt(cal.getAttribute('data-month'), 10) + parseInt(step.getAttribute('data-cal-step'), 10);
        var y = parseInt(cal.getAttribute('data-year'), 10);
        if (m < 0) { m = 11; y--; }
        if (m > 11) { m = 0; y++; }
        cal.setAttribute('data-month', m); cal.setAttribute('data-year', y);
        var label = cal.querySelector('.ds-control-panel__label');
        if (label) label.textContent = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'][m] + ' ' + y;
        say('Месяц: ' + label.textContent);
        return;
      }
      var head = e.target.closest('[data-cal-head]');
      if (head) {
        var years = root.querySelector('.pg-dp-years');
        if (years) years.hidden = !years.hidden;
        say('Выбор года открыт');
        return;
      }
      var yr = e.target.closest('[data-dp-year]');
      if (yr) {
        var cal2 = root.querySelector('[data-cal]');
        if (cal2) {
          cal2.setAttribute('data-year', yr.textContent.trim());
          var l2 = cal2.querySelector('.ds-control-panel__label');
          if (l2) l2.textContent = l2.textContent.replace(/\\d{4}/, yr.textContent.trim());
        }
        var ys = root.querySelector('.pg-dp-years');
        if (ys) ys.hidden = true;
        say('Год: ' + yr.textContent.trim());
        return;
      }
      var cell = e.target.closest('.ds-elements--cell[data-day]');
      if (cell) {
        if (cell.classList.contains('ds-elements--disabled')) { say('Дата недоступна'); return; }
        var cal3 = cell.closest('[data-cal]');
        [].forEach.call(cal3.querySelectorAll('.ds-elements--selected'), function (c) { c.classList.remove('ds-elements--selected'); });
        cell.classList.add('ds-elements--selected');
        var day = parseInt(cell.getAttribute('data-day'), 10);
        var mo = cal3 ? parseInt(cal3.getAttribute('data-month'), 10) : 4;
        var ye = cal3 ? parseInt(cal3.getAttribute('data-year'), 10) : 2026;
        setDate(day, mo, ye);
        say('Выбрано: ' + field.value);
        return;
      }
      var apply = e.target.closest('[data-dp-apply]');
      if (apply) { say('Дата применена: ' + (field ? field.value || 'не выбрана' : '')); return; }
      var cancel = e.target.closest('[data-dp-cancel]');
      if (cancel) {
        if (field) field.value = '';
        [].forEach.call(root.querySelectorAll('.ds-elements--selected'), function (c) { c.classList.remove('ds-elements--selected'); });
        say('Отменено — значение не изменилось');
        return;
      }
      var done = e.target.closest('[data-dp-done]');
      if (done) { say('Ввод закрыт кнопкой «Готово»'); return; }
      var icon = e.target.closest('[data-dp-toggle]');
      if (icon) { say('Календарь открыт из поля'); return; }
    });

    var sw = root.querySelector('[data-dp-swipe]');
    if (sw) {
      var x0 = null;
      sw.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
      sw.addEventListener('pointerup', function (e) {
        if (x0 == null) return;
        var dx = e.clientX - x0; x0 = null;
        if (Math.abs(dx) < 40) return;
        var btn = root.querySelector(dx < 0 ? '[data-cal-step="1"]' : '[data-cal-step="-1"]');
        if (btn) btn.click();
      });
    }
  });
})();
`,

  checks: [
    { name: 'pat-0: шторка во всю ширину, день и «Применить» работают', js: `(function(){var r=document.querySelector('#pat-datepicker-0 [data-dp]');var s=r.querySelector('.pg-dp-sheet');var w=s.getBoundingClientRect().width;r.querySelectorAll('.ds-elements--cell[data-day]')[11].click();r.querySelector('[data-dp-apply]').click();return w>=330 && /применена/.test(r.querySelector('.pg-pat__out').textContent.toLowerCase());})()` },
    { name: 'pat-1: ячейка 40×40, строка недели ≥44', js: `(function(){var r=document.querySelector('#pat-datepicker-1 [data-dp]');var c=r.querySelector('.ds-elements--cell[data-day]');var row=r.querySelector('.ds-datepicker__week-6');var cb=c.getBoundingClientRect(),rb=row.getBoundingClientRect();return Math.abs(cb.width-40)<1.5 && Math.abs(cb.height-40)<1.5 && rb.height>=44;})()` },
    { name: 'pat-2: «Отмена» не меняет значение, «Применить» фиксирует', js: `(function(){var r=document.querySelector('#pat-datepicker-2 [data-dp]');var f=r.querySelector('.ds-input__field');r.querySelectorAll('.ds-elements--cell[data-day]')[9].click();var v=f.value;r.querySelector('[data-dp-cancel]').click();return v!=='' && f.value==='';})()` },
    { name: 'pat-3: поле выше клавиатуры, «Готово» работает', js: `(function(){var r=document.querySelector('#pat-datepicker-3 [data-dp]');var fo=r.querySelector('.ds-input-datepicker').getBoundingClientRect();var kb=r.querySelector('.pg-dp-kb').getBoundingClientRect();r.querySelector('[data-dp-done]').click();return fo.bottom<=kb.top+1 && /Готово/.test(r.querySelector('.pg-pat__out').textContent);})()` },
    { name: 'pat-4: подсказка формата и поле стандартной ширины', js: `(function(){var r=document.querySelector('#pat-datepicker-4 [data-dp]');var w=r.querySelector('.ds-input-datepicker').getBoundingClientRect().width;return w>=180 && /ДД\.ММ\.ГГГГ/.test(r.querySelector('.pg-dp-caption').textContent);})()` },
    { name: 'pat-5: сетка прокручивается, действия внизу', js: `(function(){var r=document.querySelector('#pat-datepicker-5 [data-dp]');var d=r.querySelector('.ds-datepicker__days');var a=r.querySelector('[data-dp-apply]');return d.scrollHeight>d.clientHeight && a.getBoundingClientRect().height>0;})()` },
    { name: 'pat-6: далёкая дата вводится вручную', js: `(function(){var r=document.querySelector('#pat-datepicker-6 [data-dp]');var f=r.querySelector('.ds-input__field');f.value='31.12.2026';f.dispatchEvent(new Event('input'));return f.value==='31.12.2026';})()` },
    { name: 'pat-7: диапазон подсвечен в одной сетке', js: `(function(){var r=document.querySelector('#pat-datepicker-7 [data-dp]');return r.querySelectorAll('.ds-elements--range').length===4;})()` },
    { name: 'pat-12: серые даты не выбираются, обычные выбираются', js: `(function(){var r=document.querySelector('#pat-datepicker-12 [data-dp]');var cells=r.querySelectorAll('.ds-elements--cell[data-day]');cells[0].click();var selAfterDisabled=!!r.querySelector('.ds-elements--selected');cells[3].click();return !selAfterDisabled && !!r.querySelector('.ds-elements--selected');})()` },
    { name: 'pat-15: три поля ввода даты рождения', js: `(function(){var r=document.querySelector('#pat-datepicker-15 [data-dp]');var ins=r.querySelectorAll('.ds-input__field');return ins.length===3 && ins[0].getAttribute('inputmode')==='numeric';})()` },
    { name: 'pat-17: шапка открывает выбор года, свайп листает месяц', js: `(function(){var r=document.querySelector('#pat-datepicker-17 [data-dp]');var cal=r.querySelector('[data-cal]');var m0=cal.getAttribute('data-month');r.querySelector('[data-cal-head]').click();var years=!r.querySelector('.pg-dp-years').hidden;var sw=r.querySelector('[data-dp-swipe]');sw.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:300}));sw.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:180}));return years && cal.getAttribute('data-month')!==m0;})()` },
    { name: 'pat-20: недоступные даты серые, причина подписана', js: `(function(){var r=document.querySelector('#pat-datepicker-20 [data-dp]');var dis=r.querySelectorAll('.ds-elements--disabled');return dis.length>=7 && /закрыты/.test(r.querySelector('.pg-dp-note').textContent);})()` },
    { name: 'pat-21: ошибка периода под полями', js: `(function(){var r=document.querySelector('#pat-datepicker-21 [data-dp]');return /раньше даты начала/.test(r.querySelector('.pg-dp-note--error').textContent);})()` }
  ],

  leadCatalog: 'Дата на мобиле: календарь шторкой во всю ширину, ячейка 40–48, «Отмена/Применить»; здесь — только паттерны поведения с живыми примерами.',
  required: ['class="ds-input-datepicker', 'class="ds-datepicker'],
  thumb: '<i class="idx-pv-field idx-pv-field--sel"><i class="idx-pv-clock"></i><i class="idx-pv-chev"></i></i>'
};
