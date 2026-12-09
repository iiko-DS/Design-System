// Рецепт Input number: степпер на компоненте ds-input-number-but-icon (как в стенде
// Input-Number_DS/demo.html) + обвязка подсказок; живой счёт, шаг, границы, удержание.

function fmt(v, decimals) {
  const n = Math.round(v * 100) / 100;
  const s = decimals ? String(n) : String(Math.round(n));
  if (decimals) return s.replace('.', ',');
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function stepper(o) {
  const id = o.id;
  const value = o.value != null ? o.value : '1';
  const step = o.step != null ? o.step : 1;
  const min = o.min != null ? o.min : 0;
  const max = o.max != null ? o.max : 99;
  const label = o.label || 'Label';
  const error = o.error ? ' ds-input--error' : '';
  return `<div class="ds-input-number-but-icon" data-inp data-step="${step}" data-min="${min}" data-max="${max}" data-decimals="${step % 1 ? 1 : 0}">
    <div class="ds-input-number-but-icon__container">
      <button class="ds-input-number-but-icon__button" type="button" aria-label="Уменьшить" data-minus><span class="ds-input-number-but-icon__icon"><svg class="i-remove" data-ds-icon="1" aria-hidden="true" focusable="false"></svg></span></button>
      <div class="ds-input-number-but-icon__text">
        <div class="ds-input ds-input--${o.size || 'm'} ds-input--populated${error}" id="${id}">
          <div class="ds-input__frame"><div class="ds-input__content"><span class="ds-input__label">${label}</span><input class="ds-input__field" type="text" inputmode="numeric" value="${value}" aria-label="${label}"${o.disabled ? ' disabled' : ''}></div></div>
        </div>
      </div>
      <button class="ds-input-number-but-icon__button" type="button" aria-label="Увеличить" data-plus><span class="ds-input-number-but-icon__icon"><svg class="i-add" data-ds-icon="1" aria-hidden="true" focusable="false"></svg></span></button>
    </div>
    ${o.support ? `<p class="pg-i-sup${o.error ? ' pg-i-sup--error' : ''}">${o.support}</p>` : ''}
  </div>`;
}

function numfield(o) {
  const value = o.value != null ? o.value : '';
  return `<div class="ds-input ds-input--m ds-input--${value ? 'populated' : 'empty'}">
    <div class="ds-input__frame"><div class="ds-input__content">
      <span class="ds-input__label"${value ? '' : ' hidden'}>${o.label || 'Label'}</span>
      <input class="ds-input__field" type="text" inputmode="numeric" value="${value}" placeholder="${o.label || 'Значение'}" aria-label="${o.label || 'Значение'}">
    </div></div>
  </div>`;
}

export default {
  slug: 'input-number',
  name: 'Input number',
  folder: 'Input-Number_DS',

  lead: 'Числовое поле и степпер на мобиле: «+» и «−» для мелких шагов, цифровая клавиатура для точного ввода, единицы и границы видны сразу. На этой странице только паттерны поведения; каждый пример интерактивный.',

  css: `
  /* ── демо Input number: обвязка страницы ──────────────────────────── */
  .pg-i-sup { margin: 6px 0 0; padding-left: 16px; font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }
  .pg-i-sup--error { color: var(--ds-color-text-error, #d32f2f); }
  .pg-i-kb { display: flex; align-items: center; justify-content: center; height: 216px; border-radius: 8px; background: var(--ds-palette-neutral-100, #ebebeb); font-size: 11px; line-height: 15px; color: var(--ds-color-text-secondary, #616161); }
  .pg-i-flow { display: flex; flex-direction: column; gap: 8px; }
  .pg-i-cap { margin: 0; font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }
  .pg-i-done { align-self: flex-end; }
  `,

  demo(p, i) {
    const phone = (inner) => `<div class="pg-pat__phone" data-i>${inner}</div>`;
    const tail = (hint) => `<p class="pg-pat__hint">${hint}</p><p class="pg-pat__out" aria-live="polite"></p>`;

    switch (i) {
      case 0: // степпер для мелких шагов
        return phone(
          stepper({ id: 'in0', value: '3', label: 'Порции' }) +
          tail('Порции с 3 до 4 — один тап по «+», без стирания и ввода цифры.'));
      case 1: // большие изменения — обычное поле
        return phone(
          numfield({ value: '49', label: 'Количество, 1–50' }) +
          tail('Диапазон 1–50 передан обычным числовым полем: сорок девять тапов по «+» заменены одним вводом. Введите число.'));
      case 2: // кнопки под палец
        return phone(
          stepper({ id: 'in2', value: '2', label: 'Количество' }) +
          tail('Кнопки «+» и «−» — цели 44 × 44 px с отступом 8 px до поля. Нажмите «+» или «−».'));
      case 3: // клавиатура не съедает степпер
        return phone(
          `<div class="pg-i-flow">${stepper({ id: 'in3', value: '1', label: 'Количество' })}<div class="pg-i-kb">Клавиатура · 216 px</div><button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled pg-i-done" type="button" data-i-done>Готово</button></div>` +
          tail('Поле со степпером стоит над клавиатурой, «+» и «−» не уезжают под неё; ввод закрывает «Готово».'));
      case 4: // формат: единицы и разряды
        return phone(
          stepper({ id: 'in4', value: '1 500 ₽', label: 'Цена', support: '1 500 ₽ — рубли, разряды разделены по локали' }) +
          tail('Единицы показаны в самом поле, разряды разделены: «1 500 ₽» говорит, что это рубли.'));
      case 5: { // ошибка и состояния
        return phone(
          stepper({ id: 'in5a', value: '2', label: 'Количество', support: 'Подсказка под полем' }) +
          stepper({ id: 'in5b', value: '0', label: 'Количество', error: true, support: 'Минимум — 1 порция' }) +
          stepper({ id: 'in5c', value: '1', label: 'Количество', disabled: true, support: 'Недоступно' }) +
          tail('Строка под полем зарезервирована: при ошибке появляются рамка и текст, высота поля и disabled не сдвигают размеры.'));
      }
      case 6: // шаг и границы видны сразу
        return phone(
          stepper({ id: 'in6', value: '50', min: 1, max: 50, label: 'Порции', support: 'от 1 до 50, шаг 1' }) +
          tail('Значение 50 — верхняя граница: «+» стал серым и недоступным, диапазон и шаг подписаны.'));
      case 7: // значение видно рядом со степпером
        return phone(
          stepper({ id: 'in7', value: '4', label: 'Гостей' }) +
          tail('Значение 4 всегда видно в поле рядом со степпером: кнопка значение не прячет.'));
      case 8: // дробный шаг
        return phone(
          stepper({ id: 'in8', value: '0,5', step: 0.5, min: 0, max: 10, label: 'Порция, кг' }) +
          tail('Шаг 0,5: два нажатия по «+» — значение 1,5. Нажмите «+» дважды.'));
      case 9: // цифровая клавиатура
        return phone(
          numfield({ value: '12', label: 'Количество' }) +
          tail('Числовое поле с inputmode="numeric": открывается цифровая клавиатура. Введите число.'));
      case 10: // не подменяет введённое молча
        return phone(
          numfield({ value: '3,5', label: 'Количество' }) +
          `<p class="pg-i-sup">Значение должно быть кратно 0,5 · от 1 до 10</p>` +
          tail('Введённое 3,5 не подменяется молча: поле сохранено, а под ним — сообщение о кратности и границах.'));
      case 11: // удержание
        return phone(
          stepper({ id: 'in11', value: '1', min: 1, max: 20, label: 'Порции' }) +
          tail('Долгое нажатие на «+» меняет значение непрерывно, а поле остаётся для точного числа. Зажмите «+».'));
      case 12: // три степпера с подписями
        return phone(
          stepper({ id: 'in12a', value: '2', label: 'Гостей' }) +
          stepper({ id: 'in12b', value: '10 %', label: 'Скидка' }) +
          tail('У каждого степпера своя подпись и своё значение в своей строке: «Гостей 2» и «Скидка 10 %» не перепутать.'));
      case 13: // значение по умолчанию
        return phone(
          stepper({ id: 'in13', value: '1', min: 1, max: 99, label: 'Количество' }) +
          `<p class="pg-dp-caption">Пустое поле подписано «не указано», ноль показывается нулём</p>` +
          tail('Количество приходит со значением по умолчанию (1), а не пустым полем: «не указано» и «ноль» не путаются.'));
      default:
        return phone(stepper({ id: 'inx', value: '1' }) + tail('Пример.'));
    }
  },

  script: `
(function () {
  function parseVal(el) {
    var raw = el.value.replace(/\\s/g, '').replace(/[^0-9,\\-.]/g, '').replace(',', '.');
    return raw === '' ? null : parseFloat(raw);
  }
  function applyLimits(root) {
    var box = root;
    var input = box.querySelector('.ds-input__field');
    var plus = box.querySelector('[data-plus]');
    var minus = box.querySelector('[data-minus]');
    var max = parseFloat(box.getAttribute('data-max'));
    var min = parseFloat(box.getAttribute('data-min'));
    var v = parseVal(input);
    if (v != null && !isNaN(max)) plus.disabled = v >= max;
    if (v != null && !isNaN(min)) minus.disabled = v <= min;
  }
  [].forEach.call(document.querySelectorAll('[data-inp]'), function (box) {
    var input = box.querySelector('.ds-input__field');
    var step = parseFloat(box.getAttribute('data-step')) || 1;
    var min = parseFloat(box.getAttribute('data-min'));
    var max = parseFloat(box.getAttribute('data-max'));
    var decimals = box.getAttribute('data-decimals') === '1';
    var out = box.closest('[data-i]') ? box.closest('[data-i]').querySelector('.pg-pat__out') : null;

    function setVal(v, say) {
      if (!isNaN(min) && v < min) v = min;
      if (!isNaN(max) && v > max) v = max;
      v = Math.round(v * 100) / 100;
      input.value = decimals ? String(v).replace('.', ',') : String(Math.round(v)).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ' ');
      applyLimits(box);
      if (out && say) out.textContent = 'Значение: ' + input.value;
    }
    function bump(d) {
      var v = parseVal(input);
      if (v == null) v = isNaN(min) ? 0 : min;
      setVal(v + d * step, true);
    }
    box.querySelector('[data-plus]').addEventListener('click', function () { bump(1); });
    box.querySelector('[data-minus]').addEventListener('click', function () { bump(-1); });

    /* удержание: непрерывное изменение */
    [].forEach.call(box.querySelectorAll('[data-plus], [data-minus]'), function (btn) {
      var dir = btn.hasAttribute('data-plus') ? 1 : -1;
      var t1 = null, t2 = null;
      function stop() { clearTimeout(t1); clearInterval(t2); t1 = t2 = null; }
      btn.addEventListener('pointerdown', function () {
        t1 = setTimeout(function () { t2 = setInterval(function () { bump(dir); }, 90); }, 350);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { btn.addEventListener(ev, stop); });
      btn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); } });
    });

    input.addEventListener('input', function () { applyLimits(box); });
    /* стрелки Up/Down меняют значение — как в числовом поле */
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') { e.preventDefault(); bump(1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); bump(-1); }
    });
    applyLimits(box);
  });

  [].forEach.call(document.querySelectorAll('[data-i-done]'), function (b) {
    b.addEventListener('click', function () {
      var out = b.closest('[data-i]').querySelector('.pg-pat__out');
      if (out) out.textContent = 'Ввод закрыт кнопкой «Готово»';
    });
  });
})();
`,

  checks: [
    { name: 'pat-0: один тап по «+» — значение 4', js: `(function(){var r=document.querySelector('#pat-input-number-0 [data-i]');r.querySelector('[data-plus]').click();return r.querySelector('.ds-input__field').value==='4';})()` },
    { name: 'pat-1: обычное числовое поле с inputmode=numeric, без степпера', js: `(function(){var r=document.querySelector('#pat-input-number-1 [data-i]');var inp=r.querySelector('.ds-input__field');return inp.getAttribute('inputmode')==='numeric' && !r.querySelector('[data-inp]');})()` },
    { name: 'pat-2: кнопки «+/−» — цель 44 px и отступ 8 до поля', js: `(function(){var r=document.querySelector('#pat-input-number-2 [data-i]');var box=r.querySelector('[data-inp]');var plus=box.querySelector('[data-plus]'),minus=box.querySelector('[data-minus]');var field=box.querySelector('.ds-input');var hit=function(b){var rect=b.getBoundingClientRect();var after=getComputedStyle(b,'::after');return Math.max(rect.width,parseFloat(after.width)||0);};var gap=Math.round(field.getBoundingClientRect().left-minus.getBoundingClientRect().right);return hit(plus)>=44 && hit(minus)>=44 && gap>=8;})()` },
    { name: 'pat-3: степпер выше клавиатуры, стрелки Up/Down меняют значение, «Готово» закрывает ввод', js: `(function(){var r=document.querySelector('#pat-input-number-3 [data-i]');var box=r.querySelector('[data-inp]').getBoundingClientRect();var kb=r.querySelector('.pg-i-kb').getBoundingClientRect();var inp=r.querySelector('.ds-input__field');var v0=inp.value;inp.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true}));var up=inp.value;inp.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));r.querySelector('[data-i-done]').click();return box.bottom<=kb.top+1 && up!==v0 && inp.value===v0 && /Готово/.test(r.querySelector('.pg-pat__out').textContent);})()` },
    { name: 'pat-4: единицы и разряды в поле', js: `(function(){var r=document.querySelector('#pat-input-number-4 [data-i]');var v=r.querySelector('.ds-input__field').value;return /1 500/.test(v) && /₽/.test(v);})()` },
    { name: 'pat-5: подсказки зарезервированы, высота полей одинаковая у обычного, ошибки и disabled', js: `(function(){var r=document.querySelector('#pat-input-number-5 [data-i]');var h=[].slice.call(r.querySelectorAll('.ds-input')).map(function(x){return Math.round(x.getBoundingClientRect().height);});return h.length===3 && h[0]===h[1] && h[1]===h[2] && !!r.querySelector('.pg-i-sup--error') && r.querySelectorAll('[data-inp] [disabled]').length>=1;})()` },
    { name: 'pat-6: на границе 50 «+» недоступен', js: `(function(){var r=document.querySelector('#pat-input-number-6 [data-i]');return r.querySelector('[data-plus]').disabled===true;})()` },
    { name: 'pat-7: значение 4 видно в поле рядом со степпером', js: `(function(){var r=document.querySelector('#pat-input-number-7 [data-i]');return r.querySelector('.ds-input__field').value==='4';})()` },
    { name: 'pat-8: дробный шаг — два тапа дают 1,5', js: `(function(){var r=document.querySelector('#pat-input-number-8 [data-i]');var plus=r.querySelector('[data-plus]');plus.click();plus.click();return r.querySelector('.ds-input__field').value==='1,5';})()` },
    { name: 'pat-9: числовое поле открывает цифровую клавиатуру', js: `(function(){var r=document.querySelector('#pat-input-number-9 [data-i]');return r.querySelector('.ds-input__field').getAttribute('inputmode')==='numeric';})()` },
    { name: 'pat-10: введённое 3,5 не подменено, есть сообщение о кратности', js: `(function(){var r=document.querySelector('#pat-input-number-10 [data-i]');return r.querySelector('.ds-input__field').value==='3,5' && /кратн/.test(r.querySelector('.pg-i-sup').textContent);})()` },
    { name: 'pat-11: удержание «+» меняет значение непрерывно', js: `(async function(){var r=document.querySelector('#pat-input-number-11 [data-i]');var plus=r.querySelector('[data-plus]');var v0=parseFloat(r.querySelector('.ds-input__field').value.replace(/\\s/g,''));plus.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await new Promise(function(res){setTimeout(res,700);});plus.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));var v1=parseFloat(r.querySelector('.ds-input__field').value.replace(/\\s/g,''));return v1>=v0+3;})()` },
    { name: 'pat-12: у степперов свои подписи и значения', js: `(function(){var r=document.querySelector('#pat-input-number-12 [data-i]');var boxes=r.querySelectorAll('[data-inp]');var labels=[].slice.call(r.querySelectorAll('.ds-input__label')).map(function(x){return x.textContent;});boxes[0].querySelector('[data-plus]').click();return labels.join('|')==='Гостей|Скидка' && boxes[0].querySelector('.ds-input__field').value==='3';})()` },
    { name: 'pat-13: значение по умолчанию — 1, не пусто', js: `(function(){var r=document.querySelector('#pat-input-number-13 [data-i]');return r.querySelector('.ds-input__field').value==='1';})()` }
  ],

  leadCatalog: 'Числовое поле и степпер на мобиле: «+/−» для мелких шагов, цифровая клавиатура, единицы и границы; здесь — только паттерны поведения с живыми примерами.',
  required: ['class="ds-input-number-but-icon"', 'inputmode="numeric"'],
  thumb: '<i class="idx-pv-field idx-pv-field--num"><i class="idx-pv-bar idx-pv-w40"></i></i>'
};
