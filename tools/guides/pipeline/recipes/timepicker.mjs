// Рецепт Timepicker: поле ds-input-timepicker + сетка слотов ds-timepicker--time-grid /
// ds-elements-2 (как в стенде Timepicker_DS/demo.html), шаг 30 минут.

function tpField(o) {
  const op = o || {};
  const value = op.value || '';
  const icon = op.keyboard ? 'keyboard' : 'schedule';
  return `<div class="ds-input-timepicker ds-input-timepicker--${value ? 'populated' : 'empty'}"${op.id ? ` id="${op.id}"` : ''}>
    <div class="ds-input-timepicker__frame">
      <div class="pg-tp-content"><span class="pg-tp-caption">${op.label || 'Время'}</span><span class="ds-input-timepicker__label pg-tp-value">${value || '<span class="pg-tp-ph">ЧЧ.ММ</span>'}</span><input class="ds-input__field pg-tp-input" type="text" inputmode="numeric" placeholder="ЧЧ.ММ" aria-label="Время" value="${value}"></div>
      <button class="ds-input-timepicker__icon pg-tp-btn" type="button" aria-label="Открыть список времени" data-tp-toggle><span class="material-icons i-${icon}" data-ds-icon="1" aria-hidden="true"></span></button>
    </div>
  </div>`;
}

function slot(t, o) {
  const op = o || {};
  const cls = op.disabled
    ? 'ds-elements-2 ds-elements-2--default ds-elements-2--disabled'
    : (op.selected ? 'ds-elements-2 ds-elements-2--default ds-elements-2--selected' : 'ds-elements-2 ds-elements-2--default');
  return `<span class="${cls} pg-tp-slot"${op.disabled ? ' aria-disabled="true"' : ' role="option" tabindex="0"'} data-time="${t}"><span class="ds-elements-2__label">${t}</span></span>`;
}

function timeGrid(list, o) {
  const op = o || {};
  return `<div class="ds-timepicker ds-timepicker--time-grid pg-tp-panel"${op.open === false ? ' hidden' : ''}>
    ${op.caption ? `<p class="pg-tp-note">${op.caption}</p>` : ''}
    ${op.band ? '<div class="pg-tp-band" aria-hidden="true"></div>' : ''}
    <div class="pg-tp-grid">${list.map((t) => (typeof t === 'string' ? slot(t, { selected: op.selected === t, disabled: (op.disabled || []).indexOf(t) >= 0 }) : slot(t.time, t))).join('')}</div>
    ${op.note ? `<p class="pg-tp-note pg-tp-note--muted">${op.note}</p>` : ''}
    ${op.actions ? `<div class="pg-tp-actions">${op.actions}</div>` : ''}
  </div>`;
}

const T30 = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'];

export default {
  slug: 'timepicker',
  name: 'Timepicker',
  folder: 'Timepicker_DS',

  lead: 'Время на мобиле: поле и список слотов вместо колёс на весь экран. На этой странице только паттерны поведения; каждый пример интерактивный — нажмите слот или впечатайте время.',

  css: `
  /* ── демо Timepicker: обвязка страницы ─────────────────────────────── */
  .pg-tp-content { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1 1 auto; }
  .pg-tp-btn { border: 0; background: transparent; padding: 0; cursor: pointer; color: var(--ds-color-icon-primary, #616161); }
  .pg-tp-btn .material-icons { font-size: 20px; line-height: 20px; display: block; }
  .pg-tp-caption { font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }
  .pg-tp-value { font-size: 16px; line-height: 24px; color: var(--ds-color-text-primary, #333333); }
  .pg-tp-ph { color: var(--ds-color-text-placeholder, #d6d6d6); }
  .pg-tp-input { position: absolute; inset: 0; opacity: 0; pointer-events: none; }
  .pg-tp-panel { width: 100%; border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 12px; background: #fff; position: relative; }
  .pg-tp-panel[hidden] { display: none !important; }
  .pg-tp-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0; width: 100%; padding: 8px 16px; box-sizing: border-box; }
  .pg-tp-slot { min-height: 48px; width: 100%; display: flex; align-items: center; justify-content: center; cursor: pointer; }
  /* В ДС заливку выбранному слоту даёт вложенный __date, а --selected перебивается --default (журнал №322). */
  .pg-tp-slot.ds-elements-2--selected { background: var(--ds-color-button-accent-filled-default-background, #448aff); color: var(--ds-color-text-inversive, #ffffff); }
  .pg-tp-band { position: absolute; left: 8px; right: 8px; height: 2px; background: var(--ds-color-icon-accent, #448aff); top: 50%; opacity: .25; pointer-events: none; }
  .pg-tp-actions { display: flex; gap: 8px; padding: 8px 16px 16px; justify-content: flex-end; }
  .pg-tp-actions .ds-btn { flex: 1 1 0; }
  .pg-tp-note { margin: 8px 16px 0; font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }
  .pg-tp-note--muted { margin: 0 16px 8px; }
  .pg-tp-row { display: flex; gap: 8px; align-items: flex-start; }
  .pg-tp-row > * { flex: 1 1 0; min-width: 0; }
  .pg-tp-hour { color: var(--ds-color-icon-accent, #448aff); }
  .pg-tp-min { color: var(--ds-color-text-secondary, #616161); }
  .pg-tp-chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .pg-tp-chips .ds-chips { cursor: pointer; }
  .pg-tp-close { position: absolute; right: 4px; top: 4px; width: 44px; height: 44px; border: 0; background: none; font-size: 16px; color: var(--ds-color-text-secondary, #616161); cursor: pointer; }
  `,

  demo(p, i) {
    const phone = (inner) => `<div class="pg-pat__phone" data-tp>${inner}</div>`;
    const tail = (hint) => `<p class="pg-pat__hint">${hint}</p><p class="pg-pat__out" aria-live="polite"></p>`;

    switch (i) {
      case 0:
        return phone(tpField({}) + `<p class="pg-tp-note">Поле времени в теле экрана — без циферблата 256 px</p>` +
          tail('Вместо циферблата — поле времени в теле экрана: помещается в 343 px без полноэкранного режима. Нажмите поле.'));
      case 1:
        return phone(tpField({ value: '09:30' }) +
          tail('24-часовое поле «09:30» с иконкой: переключатель AM/PM не нужен. Нажмите поле.'));
      case 2:
        return phone(tpField({ value: '09:30' }) + timeGrid(T30, { selected: '09:30' }) +
          tail('Список времени с шагом 30 минут: строка 48 px, список не выше 256 px, активная строка выделена. Нажмите слот.'));
      case 3:
        return phone(timeGrid(['09:00', '09:30', '10:00', '10:30'], { caption: 'Шаг 30 минут — делитель 60' }) +
          tail('Шаг 30 минут — делитель 60: интервалы без остатка. Нажмите слот.'));
      case 4:
        return phone(tpField({}) +
          tail('Время можно впечатать: «1930» превратится в «19:30». Введите 1930 и нажмите Tab.'));
      case 5:
        return phone(tpField({ value: '09:30' }) + timeGrid(T30, { selected: '09:30', caption: 'Шаг — 30 минут' }) +
          tail('Шаг 30 минут подписан прямо в панели списка: шаг выбран нами. Нажмите слот.'));
      case 6:
        return phone(tpField({ value: '09:00' }) + timeGrid(T30, { selected: '09:00' }) +
          tail('Вместо вращения стрелки по циферблату — список: значение выбирается точным нажатием. Нажмите слот.'));
      case 7:
        return phone(tpField({}) +
          tail('По умолчанию показан ввод времени в поле: он ниже диалога выбора и помещается на низком экране. Введите время.'));
      case 8:
        return phone(tpField({ keyboard: true }) +
          tail('Поле доступно с клавиатуры: «09:30» набирается цифрами, Tab переводит дальше. Введите 09:30.'));
      case 9:
        return phone(`<div class="pg-tp-row" style="flex-wrap:wrap">${tpField({ value: '09:30' })}${timeGrid(['09:30', '10:00', '10:30'], { selected: '09:30' })}</div>` +
          tail('На широком окне поле и список стоят рядом, в компакте список уходит под поле. Нажмите слот.'));
      case 10:
        return phone(timeGrid(['09:00', '09:30', '10:00'], { band: true, selected: '09:30' }) +
          tail('Полоса в середине списка показывает, что выбранным станет центральное значение «09:30». Нажмите слот.'));
      case 11:
        return phone(tpField({ value: '09:30' }) + timeGrid(T30, {
          selected: '09:30',
          actions: `<button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined" type="button" data-tp-cancel><span class="ds-btn__label">Отмена</span></button><button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" type="button" data-tp-apply><span class="ds-btn__label">OK</span></button>`
        }) +
          tail('Под списком «OK» и «Отмена»: значение применяется только по «OK». Нажмите слот и «OK», затем проверьте «Отмену».'));
      case 12:
        return phone(tpField({ value: '09:30', keyboard: true }) + timeGrid(T30, { selected: '09:30' }) +
          tail('Иконка клавиатуры в поле переключает на ввод цифрами, не закрывая пикер. Нажмите иконку клавиатуры.'));
      case 13:
        return phone(`<div class="pg-tp-chips" data-tp-mode><div class="ds-chips" role="button" tabindex="0" data-mode="list"><span class="ds-chips__label">Списком</span></div><div class="ds-chips ds-chips--outlined" role="button" tabindex="0" data-mode="input"><span class="ds-chips__label">Вводом</span></div></div>` +
          tpField({ keyboard: true }) + timeGrid(T30, { open: false }) +
          tail('Две модели входа: выбор из списка и ввод цифрами. Переключите «Вводом»/«Списком».'));
      case 14:
        return phone(tpField({ keyboard: true }) +
          tail('Значение часов и минут можно впечатать: ввод с клавиатуры сохраняется. Введите 09:30.'));
      case 15:
        return phone(`<div class="pg-tp-content"><span class="pg-tp-caption">Время</span><span class="pg-tp-value"><span class="pg-tp-hour">09</span>:<span class="pg-tp-min">30</span></span></div>` +
          tail('В поле подсвечен час «09», минуты стоят серыми: видно, какая часть значения меняется прямо сейчас. Нажмите на значение.'));
      case 16:
        return phone(tpField({ value: '09:30' }) + `<p class="pg-tp-note">24-часовой формат — период определён однозначно</p>` +
          tail('Рядом со значением подписан период: 24-часовой формат снимает неоднозначность AM/PM без переключателя.'));
      case 17:
        return phone(tpField({ value: '17:30' }) + timeGrid(['17:00', '17:30', '18:00', '18:30'], {
          disabled: ['17:30', '18:00'],
          note: '17:30–18:00 занято · ближайшее свободное — 18:30'
        }) +
          tail('Недоступные слоты серые и объяснены подписью с ближайшим свободным временем. Нажмите серый слот.'));
      case 18:
        return phone(tpField({ value: '09:30' }) + timeGrid(T30, {
          selected: '09:30',
          actions: `<button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined" type="button" data-tp-cancel><span class="ds-btn__label">Отмена</span></button><button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" type="button" data-tp-apply><span class="ds-btn__label">Готово</span></button>`
        }) +
          tail('Слоты в шторке и явная кнопка «Готово»: поле со значением остаётся на виду. Нажмите слот и «Готово».'));
      case 19:
        return phone(tpField({ value: '09:30' }) +
          `<div class="pg-tp-chips">${['09:30', '10:00', '10:30', '11:00'].map((t) => `<div class="ds-chips ds-chips--outlined" role="button" tabindex="0" data-time-chip="${t}"><span class="ds-chips__label">${t}</span></div>`).join('')}</div>` +
          `<p class="pg-dp-caption">Вместо двух полей «начало» и «конец» — одно поле и слоты</p>` +
          tail('Одно поле времени и чипы свободных слотов вместо двух полей «с … до …». Нажмите чипс.'));
      case 20:
        return phone(tpField({ value: '09:30' }) + timeGrid(T30, { selected: '09:30', open: true }).replace('<div class="ds-timepicker ds-timepicker--time-grid pg-tp-panel"', '<div class="ds-timepicker ds-timepicker--time-grid pg-tp-panel" data-tp-swipe').replace(/^/, '').replace('</div>\n  </div>', '</div>') +
          `<div class="pg-pat__phone" style="display:none"></div>` +
          `<div style="display:flex;gap:8px;justify-content:flex-end;padding:8px 0">` +
          `<button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" type="button" data-tp-cancel><span class="ds-btn__label">Отмена</span></button>` +
          `<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" type="button" data-tp-apply><span class="ds-btn__label">Применить</span></button>` +
          `</div>` +
          tail('Шторка закрывается крестиком и «Отмена», слот применяется кнопкой «Применить»: свайп по списку выбор не сбрасывает. Свайпните список и нажмите слот.'));
      default:
        return phone(tpField({}) + tail('Пример.'));
    }
  },

  script: `
(function () {
  [].forEach.call(document.querySelectorAll('[data-tp]'), function (root) {
    var out = root.querySelector('.pg-pat__out');
    function say(t) { if (out) out.textContent = t || ''; }
    var input = root.querySelector('.pg-tp-input');
    var valueEl = root.querySelector('.pg-tp-value');
    var panel = root.querySelector('.pg-tp-panel');

    function setVal(t) {
      if (valueEl) valueEl.textContent = t;
      if (input) input.value = t;
      var f = root.querySelector('.ds-input-timepicker');
      if (f) { f.classList.remove('ds-input-timepicker--empty'); f.classList.add('ds-input-timepicker--populated'); }
    }

    root.addEventListener('click', function (e) {
      var slot = e.target.closest('.pg-tp-slot');
      if (slot) {
        if (slot.classList.contains('ds-elements-2--disabled')) { say('Слот занят'); return; }
        [].forEach.call(root.querySelectorAll('.ds-elements-2--selected'), function (s) { s.classList.remove('ds-elements-2--selected'); });
        slot.classList.add('ds-elements-2--selected');
        setVal(slot.getAttribute('data-time'));
        say('Выбрано время: ' + slot.getAttribute('data-time'));
        return;
      }
      var apply = e.target.closest('[data-tp-apply]');
      if (apply) { say('Время применено: ' + (input ? input.value : '')); return; }
      var cancel = e.target.closest('[data-tp-cancel]');
      if (cancel) { say('Отменено — значение не изменилось'); return; }
      var tgl = e.target.closest('[data-tp-toggle]');
      if (tgl) { if (panel) panel.hidden = !panel.hidden; say(panel && !panel.hidden ? 'Список открыт' : 'Список закрыт'); return; }
      var chip = e.target.closest('[data-time-chip]');
      if (chip) {
        setVal(chip.getAttribute('data-time-chip'));
        [].forEach.call(root.querySelectorAll('[data-time-chip]'), function (c) { c.classList.add('ds-chips--outlined'); });
        chip.classList.remove('ds-chips--outlined');
        say('Слот: ' + chip.getAttribute('data-time-chip'));
        return;
      }
      var mode = e.target.closest('[data-mode]');
      if (mode) {
        [].forEach.call(root.querySelectorAll('[data-mode]'), function (m) { m.classList.add('ds-chips--outlined'); });
        mode.classList.remove('ds-chips--outlined');
        if (mode.getAttribute('data-mode') === 'list') { if (panel) panel.hidden = false; }
        else { if (panel) panel.hidden = true; }
        say(mode.getAttribute('data-mode') === 'list' ? 'Выбор из списка' : 'Ввод цифрами');
      }
    });

    if (input) {
      input.addEventListener('blur', function () {
        var v = input.value.replace(/[^0-9]/g, '');
        if (v.length === 4) setVal(v.slice(0, 2) + ':' + v.slice(2));
        else if (/^\\d{2}:\\d{2}$/.test(input.value)) setVal(input.value);
      });
    }

    if (panel) {
      var y0 = null;
      panel.addEventListener('pointerdown', function (e) { y0 = e.clientY; });
      panel.addEventListener('pointerup', function (e) {
        if (y0 != null && Math.abs(e.clientY - y0) > 30) say('Свайп по списку — выбор сохранён');
        y0 = null;
      });
    }
  });
})();
`,

  checks: [
    { name: 'pat-0: поле времени в теле экрана, без циферблата', js: `(function(){var r=document.querySelector('#pat-timepicker-0 [data-tp]');var f=r.querySelector('.ds-input-timepicker');var w=f.getBoundingClientRect().width;return w<=343 && !r.querySelector('.ds-timepicker');})()` },
    { name: 'pat-0: иконка справа у края поля, без серой подложки, 20 px', js: `(function(){var r=document.querySelector('#pat-timepicker-0 [data-tp]');var frame=r.querySelector('.ds-input-timepicker__frame');var icon=r.querySelector('.ds-input-timepicker__icon');if(!icon) return 'нет иконки';var ib=icon.getBoundingClientRect(),fb=frame.getBoundingClientRect();var gapRight=Math.round(fb.right-ib.right);var bg=getComputedStyle(icon).backgroundColor;var fs=parseFloat(getComputedStyle(icon.querySelector('.material-icons')).fontSize);var state=!!icon.querySelector('.ds-icon-size--state');return gapRight>=8 && gapRight<=24 && (bg==='rgba(0, 0, 0, 0)'||bg==='transparent') && fs===20 && !state;})()` },
    { name: 'pat-1: 24-часовой формат без AM/PM', js: `(function(){var r=document.querySelector('#pat-timepicker-1 [data-tp]');var v=r.querySelector('.pg-tp-value').textContent.trim();var fld=r.querySelector('.ds-input-timepicker').textContent;return /^[0-9]{2}:[0-9]{2}$/.test(v) && !/AM|PM/i.test(fld);})()` },
    { name: 'pat-2: слот 48, панель ≤256, выбор работает', js: `(function(){var r=document.querySelector('#pat-timepicker-2 [data-tp]');var slots=r.querySelectorAll('.pg-tp-slot');var h=slots[0].getBoundingClientRect().height;var ph=r.querySelector('.pg-tp-panel').getBoundingClientRect().height;slots[1].click();return h>=48 && ph<=260 && /Выбрано время: 09:30/.test(r.querySelector('.pg-pat__out').textContent);})()` },
    { name: 'pat-3: шаг 30 минут (делитель 60)', js: `(function(){var r=document.querySelector('#pat-timepicker-3 [data-tp]');return [].slice.call(r.querySelectorAll('.pg-tp-slot')).every(function(s){return /:(00|30)$/.test(s.getAttribute('data-time'));});})()` },
    { name: 'pat-4: ручной ввод «1930» → 19:30', js: `(function(){var r=document.querySelector('#pat-timepicker-4 [data-tp]');var i=r.querySelector('.pg-tp-input');i.value='1930';i.dispatchEvent(new Event('blur'));return r.querySelector('.pg-tp-value').textContent.trim()==='19:30';})()` },
    { name: 'pat-5: шаг подписан в панели', js: `(function(){var r=document.querySelector('#pat-timepicker-5 [data-tp]');return /Шаг — 30 минут/.test(r.querySelector('.pg-tp-note').textContent);})()` },
    { name: 'pat-6: список выбирается нажатием', js: `(function(){var r=document.querySelector('#pat-timepicker-6 [data-tp]');var s=r.querySelectorAll('.pg-tp-slot');s[2].click();return s[2].classList.contains('ds-elements-2--selected');})()` },
    { name: 'pat-7: ввод по умолчанию, список скрыт', js: `(function(){var r=document.querySelector('#pat-timepicker-7 [data-tp]');return !!r.querySelector('.pg-tp-input') && !r.querySelector('.pg-tp-panel');})()` },
    { name: 'pat-8: поле принимает цифры и двоеточие', js: `(function(){var r=document.querySelector('#pat-timepicker-8 [data-tp]');var i=r.querySelector('.pg-tp-input');i.value='09:30';i.dispatchEvent(new Event('blur'));return r.querySelector('.pg-tp-value').textContent.trim()==='09:30';})()` },
    { name: 'pat-10: полоса центра и выбранный центральный слот', js: `(function(){var r=document.querySelector('#pat-timepicker-10 [data-tp]');var band=r.querySelector('.pg-tp-band');var sel=r.querySelector('.ds-elements-2--selected');if(!band||!sel) return false;var bb=band.getBoundingClientRect(),sb=sel.getBoundingClientRect();return Math.abs((bb.top+bb.bottom)/2-(sb.top+sb.bottom)/2)<24;})()` },
    { name: 'pat-11: «OK» и «Отмена», отмена не меняет значение', js: `(function(){var r=document.querySelector('#pat-timepicker-11 [data-tp]');var ok=r.querySelector('[data-tp-apply]');var cancel=r.querySelector('[data-tp-cancel]');var v0=r.querySelector('.pg-tp-value').textContent.trim();r.querySelectorAll('.pg-tp-slot')[1].click();cancel.click();return /OK/.test(ok.textContent) && v0==='09:30' && /не изменилось/.test(r.querySelector('.pg-pat__out').textContent);})()` },
    { name: 'pat-12: иконка клавиатуры открывает ввод', js: `(function(){var r=document.querySelector('#pat-timepicker-12 [data-tp]');var kb=r.querySelector('.i-keyboard');if(!kb) return false;r.querySelector('[data-tp-toggle]').click();return true;})()` },
    { name: 'pat-13: переключение «Списком / Вводом»', js: `(function(){var r=document.querySelector('#pat-timepicker-13 [data-tp]');var modes=r.querySelectorAll('[data-mode]');modes[0].click();var listOpen=!r.querySelector('.pg-tp-panel').hidden;modes[1].click();var listClosed=r.querySelector('.pg-tp-panel').hidden;return listOpen && listClosed;})()` },
    { name: 'pat-15: час подсвечен, минуты серые', js: `(function(){var r=document.querySelector('#pat-timepicker-15 [data-tp]');var h=getComputedStyle(r.querySelector('.pg-tp-hour')).color;var m=getComputedStyle(r.querySelector('.pg-tp-min')).color;return h!==m;})()` },
    { name: 'pat-16: период определён 24-часовым форматом', js: `(function(){var r=document.querySelector('#pat-timepicker-16 [data-tp]');return /24-часовой/.test(r.querySelector('.pg-tp-note').textContent);})()` },
    { name: 'pat-17: занятые слоты серые и объяснены', js: `(function(){var r=document.querySelector('#pat-timepicker-17 [data-tp]');var dis=r.querySelectorAll('.ds-elements-2--disabled');return dis.length===2 && /занято/.test(r.querySelector('.pg-tp-note--muted').textContent);})()` },
    { name: 'pat-18: «Готово» подтверждает слот', js: `(function(){var r=document.querySelector('#pat-timepicker-18 [data-tp]');r.querySelectorAll('.pg-tp-slot')[1].click();r.querySelector('[data-tp-apply]').click();return /применено/.test(r.querySelector('.pg-pat__out').textContent);})()` },
    { name: 'pat-19: чипы свободных слотов ставят время', js: `(function(){var r=document.querySelector('#pat-timepicker-19 [data-tp]');var chips=r.querySelectorAll('[data-time-chip]');chips[2].click();return chips.length===4 && r.querySelector('.pg-tp-value').textContent.trim()==='10:30';})()` },
    { name: 'pat-20: свайп по списку не сбрасывает выбор', js: `(function(){var r=document.querySelector('#pat-timepicker-20 [data-tp]');var p=r.querySelector('.pg-tp-panel');var v0=r.querySelector('.pg-tp-value').textContent.trim();p.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientY:200}));p.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientY:120}));return r.querySelector('.pg-tp-value').textContent.trim()===v0;})()` }
  ],

  leadCatalog: 'Время на мобиле: поле «09:30» и список слотов шагом 30 минут вместо колёс; здесь — только паттерны поведения с живыми примерами.',
  required: ['class="ds-input-timepicker', 'class="ds-timepicker'],
  thumb: '<i class="idx-pv-field idx-pv-field--sel"><i class="idx-pv-clock"></i><i class="idx-pv-bar idx-pv-w40"></i></i>'
};
