// Рецепт Chips Input: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-chips-input-*),
// плюс живой ввод: запятая/«Готово» превращают текст в чип, крестик снимает метку,
// кнопки «Добавить»/«Готово»/«Создать метку» добавляют набранное.
import { labDemo, labHead, ibase, thumbOf } from './_lab.mjs';

const HINT_INPUT = '<p class="pg-pat__hint">Живой пример: наберите метку и нажмите запятую или «Готово» — текст станет чипом.</p>';
const HINT_CLOSE = '<p class="pg-pat__hint">Живой пример: крестик снимает метку, тап по телу чипа — нет.</p>';
const HINT_ADD = '<p class="pg-pat__hint">Живой пример: кнопка добавляет набранный текст меткой.</p>';

// В лабе M-кнопки местами без размера: на мобиле работает только ds-btn--m.
function mobileButtons(h) {
  return h.replace(/class="([^"]+)"/g, (m, cls) => {
    const t = cls.split(/\s+/);
    if (t.includes('ds-btn') && !t.some((x) => /^ds-btn--(m|s|xs)$/.test(x))) t.push('ds-btn--m');
    return 'class="' + t.join(' ') + '"';
  });
}

export default {
  slug: 'chips-input',
  name: 'Chips Input',
  folder: 'Chips-Input_DS',

  lead: 'Поле меток на телефоне: чипы внутри рамки поля, кадр с паддингами 16 px, чип 32 px и цель 48 px, метка создаётся запятой или кнопкой «Добавить». На этой странице только паттерны поведения; примеры повторяют лабораторию рекомендаций и живые — ввод превращается в чип, крестик снимает метку.',

  headExtra: labHead,

  css: `
  /* Крестик съёма — интерактивный элемент чипа (цель — сам чип 48 px). */
  .pat__panel .ds-chips__close { cursor: pointer; }
  `,

  demo(p) {
    const body = p.body || '';
    let h = mobileButtons(labDemo(p));
    let hint = '';
    if (/<input/.test(body)) hint += HINT_INPUT;
    if (/ds-chips__close/.test(body)) hint += HINT_CLOSE;
    if (/>[^<]*(Добавить|Готово|Создать метку)|<span class="ds-btn__label">(Добавить|Готово)/.test(body)) hint += HINT_ADD;
    return h + hint;
  },

  script: ibase + `
(function () {
  var D = window.__demo;

  function addChip(input, text) {
    var value = String(text || '').trim();
    if (!value) return false;
    var content = input.closest('.ds-chips-input__content');
    if (!content) return false;
    var chip = document.createElement('div');
    chip.className = 'ds-chips ds-chips--outlined';
    var label = document.createElement('span');
    label.className = 'ds-chips__label';
    label.textContent = value;
    var close = document.createElement('span');
    close.className = 'ds-chips__close';
    var icon = document.createElement('span');
    icon.className = 'material-icons';
    icon.style.fontSize = '18px';
    icon.textContent = 'close';
    close.appendChild(icon);
    chip.appendChild(label);
    chip.appendChild(close);
    content.insertBefore(chip, input);
    return true;
  }

  /* Разделитель запятая и «Готово» (Enter) создают метку, курсор остаётся в поле. */
  D.on(document, '.pat__panel .ds-chips-input__content input, .pat__panel .ds-chips-input-2__content input', 'keydown', function (el, e) {
    if (e.key !== ',' && e.key !== 'Enter') return;
    if (addChip(el, el.value)) {
      e.preventDefault();
      el.value = '';
    }
  });

  /* Крестик снимает ровно эту метку. */
  D.on(document, '.pat__panel .ds-chips__close', 'click', function (el, e) {
    e.stopPropagation();
    var chip = el.closest('.ds-chips');
    if (chip) chip.remove();
  });

  /* «Добавить» / «Готово» / «Создать метку» превращают набранный текст в чип. */
  D.on(document, '.pat__panel .ds-btn', 'click', function (el) {
    var text = (el.textContent || '').trim();
    if (!/^(Добавить|Готово|Создать метку)/.test(text)) return;
    var panel = el.closest('.pat__panel');
    var input = panel && panel.querySelector('.ds-chips-input__content input, .ds-chips-input-2__content input');
    if (!input) return;
    if (addChip(input, input.value)) input.value = '';
  });
})();
`,

  checks: [
    { name: 'pat-0: кадр поля с паддингом 16 px, чип внутри 32 px', js: `(function(){var r=document.querySelector('#pat-chips-input-0');var fr=r.querySelector('.ds-chips-input__frame');var chip=r.querySelector('.ds-chips');return getComputedStyle(fr).paddingLeft==='16px'&&getComputedStyle(fr).paddingRight==='16px'&&Math.round(chip.getBoundingClientRect().height)===32&&!!r.querySelector('input');})()` },
    { name: 'pat-0: подпись поля 16 px, поле тянется по колонке', js: `(function(){var r=document.querySelector('#pat-chips-input-0');var box=r.querySelector('.ds-chips-input');var fr=r.querySelector('.ds-chips-input__frame');return getComputedStyle(r.querySelector('.ds-chips-input__label')).fontSize==='16px'&&Math.abs(box.getBoundingClientRect().width-fr.getBoundingClientRect().width)<=1;})()` },
    { name: 'pat-3: строки списка значений не ниже 48 px', js: `(function(){var r=document.querySelector('#pat-chips-input-3');var its=r.querySelectorAll('.ds-menu-item');return its.length===2&&Math.round(its[0].getBoundingClientRect().height)>=48;})()` },
    { name: 'pat-6: заглушка «+5» с иконкой unfold_more — кнопка набора', js: `(function(){var r=document.querySelector('#pat-chips-input-6');var chip=[].filter.call(r.querySelectorAll('.ds-chips'),function(c){return /\\+5/.test(c.textContent);})[0];return !!chip&&!!chip.querySelector('.i-unfold_more');})()` },
    { name: 'pat-8: выбранная с клавиатуры метка помечена галочкой', js: `(function(){var r=document.querySelector('#pat-chips-input-8 .ds-chips--filled');return !!r&&!!r.querySelector('.i-check');})()` },
    { name: 'ввод: запятая превращает текст в чип', js: `(function(){var r=document.querySelector('#pat-chips-input-4');var input=r.querySelector('.ds-chips-input__content input');var content=input.closest('.ds-chips-input__content');var before=content.querySelectorAll('.ds-chips').length;input.value='Бекон';input.dispatchEvent(new KeyboardEvent('keydown',{key:',',bubbles:true}));var chips=content.querySelectorAll('.ds-chips');var chip=chips[before];var ok=chips.length===before+1&&!!chip&&/Бекон/.test(chip.textContent)&&input.value==='';if(chip)chip.remove();input.value='';return ok;})()` },
    { name: 'крестик снимает метку из поля', js: `(function(){var r=document.querySelector('#pat-chips-input-9');var content=r.querySelector('.ds-chips-input__content');var input=content.querySelector('input');var chip=content.querySelector('.ds-chips');var close=chip.querySelector('.ds-chips__close');var before=content.querySelectorAll('.ds-chips').length;close.click();var ok=content.querySelectorAll('.ds-chips').length===before-1&&!chip.isConnected;if(ok)content.insertBefore(chip,input);return ok;})()` },
    { name: 'кнопка «Добавить» превращает набранное в чип', js: `(function(){var r=document.querySelector('#pat-chips-input-14');var input=r.querySelector('.ds-chips-input__content input');var content=input.closest('.ds-chips-input__content');var before=content.querySelectorAll('.ds-chips').length;var value=input.value;r.querySelector('.ds-btn--accent').click();var chips=content.querySelectorAll('.ds-chips');var ok=chips.length===before+1&&/Сыр козий/.test(chips[before].textContent)&&input.value==='';if(ok)chips[before].remove();input.value=value;return ok;})()` }
  ],

  leadCatalog: 'Поле меток на мобиле: кадр 16, чип 32 и цель 48, ввод запятой, снятие крестиком, кнопка «Добавить».',
  required: ['ds-chips-input__frame', 'ds-chips-input__content', 'ds-chips__close'],
  thumb: thumbOf('Chips-Input_DS')
};
