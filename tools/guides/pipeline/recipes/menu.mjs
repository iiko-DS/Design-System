// Рецепт Menu item: шторка на компоненте ds-menu-container + ds-menu-item (как в стенде
// Menu_DS/demo.html: item 72 двухстрочный / 48 однострочный, чекбокс слева, иконка справа).

const CHEV = `<span class="ds-menu-item__icon"><svg class="i-chevron_right" data-ds-icon="1" aria-hidden="true" focusable="false"></svg></span>`;

function mi(text, o) {
  const op = o || {};
  const left = op.left || '';
  const right = op.right !== undefined ? op.right : '';
  const cls = `ds-menu-item${op.disabled ? ' pg-m-disabled' : ''}`;
  const attrs = `${op.disabled ? ' aria-disabled="true"' : ' role="menuitem" tabindex="0"'}${op.sub ? ' data-sub' : ''}${op.value ? ` data-value="${op.value}"` : ''}`;
  const content = `${op.up ? `<span class="ds-menu-item__label-up">${op.up}</span>` : ''}<span class="ds-menu-item__text">${text}</span>${op.down ? `<span class="ds-menu-item__label-down">${op.down}</span>` : ''}`;
  return `<div class="${cls}"${attrs}>${left ? `<div class="ds-menu-item__element-left">${left}</div>` : ''}<div class="ds-menu-item__content">${content}</div>${right !== '' ? `<div class="ds-menu-item__element-right">${right}</div>` : ''}</div>`;
}

function checkbox(checked) {
  return `<label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox"${checked ? ' checked' : ''}><span class="ds-checkbox__box"></span></label>`;
}

function sheet(o) {
  const op = o || {};
  return `<div class="ds-menu-container pg-m-sheet${op.cls ? ' ' + op.cls : ''}" role="menu" aria-label="${op.label || 'Меню'}"${op.open === false ? ' hidden' : ''}>
    ${op.title ? `<div class="ds-menu-container__title"><span class="ds-menu-container__label">${op.title}</span></div><div class="ds-divider"></div>` : ''}
    ${op.crumbs ? `<div class="pg-m-crumbs">${op.crumbs}</div>` : ''}
    <div class="ds-menu-container__content">${op.items}</div>
    ${op.footer || ''}
  </div>`;
}

export default {
  slug: 'menu',
  name: 'Menu item',
  folder: 'Menu_DS',

  lead: 'Меню действий на мобиле — шторка снизу: опасное действие за делителем, подменю одним уровнем. На этой странице только паттерны поведения; каждый пример интерактивный — нажмите пункт меню.',

  headExtra: `<link rel="stylesheet" href="../../../components-web/components/Checkbox_DS/checkbox.css">
<link rel="stylesheet" href="../../../components-web/components/Checkbox_DS/checkbox-icons.css">`,

  css: `
  /* ── демо Menu: обвязка страницы ─────────────────────────────────── */
  .pg-m-sheet { width: 100%; min-width: 0; }
  .pg-pat__phone[data-m] { position: relative; }
  /* подложка Backdrop: затемнённая полоса над шторкой, тап только закрывает */
  .pg-m-backdrop { display: flex; align-items: center; justify-content: center; min-height: 48px; border: 0; padding: 0 12px; border-radius: 8px; background: var(--ds-color-backdrop-background, rgba(0,0,0,.32)); color: #fff; font: inherit; font-size: 12px; line-height: 16px; cursor: pointer; }
  .pg-m-sheet[hidden] { display: none !important; }
  .pg-m-neg .ds-menu-item__text { color: var(--ds-color-menu-item-negative-text-color, #ff5252); }
  .pg-m-disabled { opacity: .38; pointer-events: none; }
  .pg-m-dense .ds-menu-item { min-height: 48px; padding-top: 8px; padding-bottom: 8px; }
  .pg-m-scroll .ds-menu-container__content { max-height: 190px; overflow-y: auto; }
  .pg-m-crumbs { padding: 12px 16px 4px; font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }
  .pg-m-cancel { display: block; width: 100%; }
  .pg-m-row { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border: 1px solid var(--ds-color-stroke-default, #e0e0e0); border-radius: 12px; background: #fff; font-size: 14px; line-height: 20px; }
  .pg-m-dots { margin-left: auto; }
  .pg-m-actions { display: flex; gap: 8px; }
  .pg-m-actions .ds-btn { flex: 1 1 0; }
  .pg-m-gap { display: flex; flex-direction: column; gap: 8px; }
  `,

  demo(p, i) {
    const phone = (inner) => `<div class="pg-pat__phone" data-m>${inner}</div>`;
    const tail = (hint) => `<p class="pg-pat__hint">${hint}</p><p class="pg-pat__out" aria-live="polite"></p>`;

    switch (i) {
      case 0: // шторка снизу во всю ширину
        return phone(sheet({ title: 'Действия', items: mi('Отправить') + mi('Дублировать') + mi('Распечатать') }) + tail('Меню раскрыто шторкой снизу на всю ширину: скруглены только верхние углы. Нажмите пункт.'));
      case 1: // высоты пунктов
        return phone(sheet({
          items: mi('Двухстрочный пункт', { up: 'Label up', down: 'Label down' }) + mi('Однострочный пункт')
        }) + tail('Двухстрочный пункт — 72 px, однострочный — 72 px: третьего варианта плотности нет. Нажмите пункт.'));
      case 2: // разрушительное действие отдельно
        return phone(
          `<div class="pg-m-row">Заказ №1187 · 12:40</div>` +
          `<button class="pg-m-backdrop" type="button" aria-label="Закрыть меню" data-backdrop-el data-backdrop-msg="Шторка закрыта тапом по затемнению — ничего не удалено">Затемнение — тап закрывает</button>` +
          sheet({ items: mi('Отправить') + mi('Дублировать') + `<div class="ds-divider"></div><div class="pg-m-neg">${mi('Удалить', { down: 'Без восстановления' })}</div>` }) +
          `<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--text pg-m-cancel" type="button" data-cancel>Отмена</button>` +
          tail('«Удалить» — последним пунктом за делителем и красным текстом, «Отмена» — отдельной строкой внизу. Тап по затемнению только закрывает шторку.'));
      case 3: // 5 пунктов в 3 группах без прокрутки
        return phone(sheet({
          title: 'Действия',
          items: mi('Отправить') + mi('Дублировать') + `<div class="ds-divider"></div>` + mi('Распечатать') + `<div class="ds-divider"></div>` + mi('Настройки') + mi('Справка')
        }) + tail('Пять пунктов в трёх группах — шторка не прокручивается: больше 5–6 пунктов уводим на отдельный экран.'));
      case 4: // подменю одним уровнем
        return phone(sheet({
          items: mi('Печать', { right: CHEV, sub: true }) +
            `<div class="ds-menu-container__content" hidden data-subitems>${mi('На принтер')}${mi('В PDF')}${mi('Отправить на почту')}</div>` +
            mi('Отправить') + mi('Дублировать')
        }) + `<p class="pg-dp-caption">Путь до пункта виден хлебной крошкой: Отправить → Печать → На принтер</p>` + tail('Пункт с подменю помечен шевроном 24 px, в подменю три пункта — один уровень. Нажмите «Печать».'));
      case 5: // недоступный пункт
        return phone(sheet({
          items: mi('Отправить') + mi('Дублировать', { disabled: true, down: 'Нет прав' }) + mi('Распечатать')
        }) + tail('Недоступный пункт остаётся на месте — приглушён и не кликается: список не перестраивается под пальцем.'));
      case 6: // не больше 12 пунктов
        return phone(sheet({
          title: 'Действия',
          items: mi('Отправить') + mi('Дублировать') + `<div class="ds-divider"></div>` + mi('Распечатать') + `<div class="ds-divider"></div>` + mi('Настройки')
        }) + tail('Пунктов пять — список читается без прокрутки: предел меню в ДС 12 пунктов. Нажмите пункт.'));
      case 7: // меню-кнопка до пяти
        return phone(
          `<div class="pg-m-gap"><div class="pg-m-row">Заказ №1187<button class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text pg-m-dots" type="button" aria-label="Действия" data-open="#menu7"><span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons i-more_vert" data-ds-icon="1" aria-hidden="true"></span></span></span></button></div>` +
          sheet({ cls: '', items: mi('Отправить') + mi('Дублировать') + mi('Распечатать') + mi('Удалить'), open: false }).replace('<div class="ds-menu-container pg-m-sheet', '<div id="menu7" class="ds-menu-container pg-m-sheet') +
          `</div>` + tail('Меню по кнопке — четыре пункта без прокрутки: предел для меню-кнопки в ДС пять. Нажмите «⋯».'));
      case 8: // длинное меню делим
        return phone(
          sheet({ title: 'Частые действия', items: mi('Отправить') + mi('Дублировать') + mi('Распечатать') }) +
          `<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--text pg-m-cancel" type="button" data-open="#menu8b">Остальные команды</button>` +
          sheet({ title: 'Все команды', items: mi('Настройки') + mi('Справка') + mi('История'), open: false }).replace('<div class="ds-menu-container pg-m-sheet', '<div id="menu8b" class="ds-menu-container pg-m-sheet') +
          tail('Меню разбито по смыслу: частые действия и свой заголовок, остальные команды — во второй шторке. Нажмите «Остальные команды».'));
      case 9: // подменю вместо отступов
        return phone(sheet({
          items: mi('Печать', { right: CHEV, sub: true }) +
            `<div class="ds-menu-container__content" hidden data-subitems>${mi('На принтер')}${mi('В PDF')}</div>` +
            mi('Отправить', { right: CHEV, sub: true }) +
            `<div class="ds-menu-container__content" hidden data-subitems>${mi('На почту')}${mi('На телефон')}</div>`
        }) + tail('Подпункты помечены шевроном, а не сдвигом строки вправо: связь читается. Нажмите «Печать» и «Отправить».'));
      case 10: // прокрутка внутри шторки
        return phone(
          sheet({
            title: 'Действия', cls: 'pg-m-scroll',
            items: mi('Отправить') + mi('Дублировать') + mi('Распечатать') + mi('Настройки') + mi('Справка') + mi('История') + mi('Импорт') + mi('Экспорт')
          }) +
          `<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--text pg-m-cancel" type="button" data-cancel>Отмена</button>` +
          tail('Шторка выше экрана прокручивается внутри себя: заголовок и «Отмена» на месте, последний пункт достижим.'));
      case 11: // у края экрана не обрезается
        return phone(
          `<div class="pg-m-row">Заказ №1187<button class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text pg-m-dots" type="button" aria-label="Действия" data-open="#menu11"><span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons i-more_vert" data-ds-icon="1" aria-hidden="true"></span></span></span></button></div>` +
          sheet({ items: mi('Отправить') + mi('Дублировать') + mi('Распечатать'), open: false }).replace('<div class="ds-menu-container pg-m-sheet', '<div id="menu11" class="ds-menu-container pg-m-sheet') +
          tail('У нижнего края меню раскрывается шторкой снизу — ни один пункт не обрезается краем экрана. Нажмите «⋯».'));
      case 12: // плотный режим
        return phone(sheet({ items: mi('Отправить') + mi('Дублировать') + mi('Распечатать') + mi('Настройки') }) +
          tail('Пункт в мобильном слое 72 px с кеглем подписи 14 / 20 px: отдельного плотного 48 px варианта у компонента нет.'));
      case 13: // опасный пункт отдельным состоянием
        return phone(sheet({
          items: mi('Отправить') + mi('Дублировать') + `<div class="ds-divider"></div><div class="pg-m-neg">${mi('Удалить заказ', { down: 'Нельзя отменить' })}</div>`
        }) + tail('«Удалить заказ» стоит последним пунктом за делителем и красным текстом — опасное действие не нажимается по инерции.'));
      case 14: // обрезка пункта, полный текст второй строкой
        return phone(sheet({
          items: mi('Отправить в бухгалтерию и закрыть смену', { down: 'Полный текст: отправка закрывает смену и уходит в бухгалтерию' }) + mi('Дублировать')
        }) + tail('Полный текст — второй строкой пункта 12 / 16 px, а не в тултипе: на телефоне подпись читается целиком без жеста.'));
      case 15: // глаголы
        return phone(sheet({ items: mi('Отправить') + mi('Распечатать') + mi('Закрыть') }) +
          tail('Каждый пункт назван глаголом — человек понимает результат нажатия до тапа. Нажмите пункт.'));
      case 16: // компактные раскладки
        return phone(sheet({ items: mi('Первая') + mi('Вторая') + mi('Третья') + mi('Четвёртая') }) +
          tail('Четыре однотипных пункта без иконок и подписей: одинаковый по смыслу выбор занимает меньше места. Нажмите пункт.'));
      case 17: // меню вверх от пальца
        return phone(
          sheet({ items: mi('Дублировать') + mi('Отправить') + mi('Распечатать'), open: false }).replace('<div class="ds-menu-container pg-m-sheet', '<div id="menu17" class="ds-menu-container pg-m-sheet') +
          `<div class="pg-m-row">Заказ №1187<button class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text pg-m-dots" type="button" aria-label="Действия" data-open="#menu17"><span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons i-more_vert" data-ds-icon="1" aria-hidden="true"></span></span></span></button></div>` +
          tail('Меню у нижнего края раскрывается вверх, и частое «Дублировать» стоит ближайшим к месту касания. Нажмите «⋯».'));
      case 18: // «⋯» вместо только долгого нажатия
        return phone(
          `<div class="pg-m-row" data-row>Заказ №1187<button class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text pg-m-dots" type="button" aria-label="Действия" data-open="#menu18"><span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons i-more_vert" data-ds-icon="1" aria-hidden="true"></span></span></span></button></div>` +
          sheet({ items: mi('Отправить') + mi('Дублировать') + mi('Распечатать'), open: false }).replace('<div class="ds-menu-container pg-m-sheet', '<div id="menu18" class="ds-menu-container pg-m-sheet') +
          tail('Действия открываются видимой кнопкой «⋯» (и долгим нажатием по строке): у каждого заказа есть заметный вход в то же меню.'));
      case 19: // хлебные крошки и Отмена/Готово
        return phone(`<div class="pg-m-row">Меню · категория «Пицца»</div><button class="pg-m-backdrop" type="button" aria-label="Закрыть меню" data-backdrop-el data-backdrop-msg="Шторка закрыта тапом вне — путь сохранён">Затемнение — тап закрывает</button>` + sheet({
          crumbs: 'Меню / Пицца',
          items: mi('Маргарита') + mi('Пепперони') + mi('Четыре сыра'),
          footer: `<div class="ds-divider"></div><div class="ds-select-container__button-group pg-m-actions"><button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined ds-select-container__button" type="button" data-cancel>Отмена</button><button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled ds-select-container__button" type="button" data-done>Готово</button></div>`
        }) + tail('В шторке видны хлебные крошки «Меню / Пицца» и явные «Отмена» с «Готово»: путь по подкатегориям сохранён. Нажмите «Готово».'));
      default:
        return phone(sheet({ items: mi('Пункт') }) + tail('Пример.'));
    }
  },

  script: `
(function () {
  [].forEach.call(document.querySelectorAll('[data-m]'), function (root) {
    var out = root.querySelector('.pg-pat__out');
    function say(t) { if (out) out.textContent = t || ''; }
    function show(sel) {
      var el = sel ? root.querySelector(sel) : root.querySelector('.pg-m-sheet[hidden]') || root.querySelector('.pg-m-sheet');
      if (el) el.hidden = false;
    }
    function hide(el) { if (el) el.hidden = true; }

    root.addEventListener('click', function (e) {
      var bd = e.target.closest('[data-backdrop-el]');
      if (bd) {
        [].forEach.call(root.querySelectorAll('.pg-m-sheet'), function (s) { s.hidden = true; });
        say(bd.getAttribute('data-backdrop-msg') || 'Закрыто');
        return;
      }
      var open = e.target.closest('[data-open]');
      if (open) { show(open.getAttribute('data-open')); say('Меню открыто'); return; }

      var cancel = e.target.closest('[data-cancel]');
      if (cancel) {
        var s = cancel.closest('.pg-m-sheet') || root.querySelector('.pg-m-sheet');
        hide(s); say('Закрыто без действия'); return;
      }
      var done = e.target.closest('[data-done]');
      if (done) {
        var sh = done.closest('.pg-m-sheet');
        hide(sh);
        say('Выбор подтверждён: путь сохранён');
        return;
      }

      var item = e.target.closest('.ds-menu-item');
      if (!item || item.classList.contains('pg-m-disabled')) return;
      if (item.hasAttribute('data-sub')) {
        var sub = item.nextElementSibling;
        if (sub && sub.hasAttribute('data-subitems')) {
          sub.hidden = !sub.hidden;
          say(sub.hidden ? 'Подменю свёрнуто' : 'Подменю раскрыто: три пункта');
        }
        return;
      }
      say('Выбрано: «' + item.querySelector('.ds-menu-item__text').textContent + '»');
    });

    var row = root.querySelector('[data-row]');
    if (row) row.addEventListener('contextmenu', function (e) { e.preventDefault(); show(); say('Меню открыто долгим нажатием — тот же список'); });
  });
})();
`,

  checks: [
    { name: 'pat-0: шторка во всю ширину и скруглена сверху, выбор пункта', js: `(function(){var r=document.querySelector('#pat-menu-0 [data-m]');var s=r.querySelector('.pg-m-sheet');var b=s.getBoundingClientRect();var rad=parseFloat(getComputedStyle(s).borderTopLeftRadius);r.querySelector('.ds-menu-item').click();return b.width>=330 && rad>=8 && /Выбрано/.test(r.querySelector('.pg-pat__out').textContent);})()` },
    { name: 'pat-1: оба пункта 72 по компоненту (min-height)', js: `(function(){var r=document.querySelector('#pat-menu-1 [data-m]');var it=r.querySelectorAll('.ds-menu-item');return Math.abs(it[0].getBoundingClientRect().height-72)<1.5 && Math.abs(it[1].getBoundingClientRect().height-72)<1.5;})()` },
    { name: 'pat-2: «Удалить» последним и красным, «Отмена» закрывает', js: `(function(){var r=document.querySelector('#pat-menu-2 [data-m]');var neg=r.querySelector('.pg-m-neg .ds-menu-item');var last=neg===r.querySelectorAll('.ds-menu-item')[r.querySelectorAll('.ds-menu-item').length-1];var color=getComputedStyle(neg.querySelector('.ds-menu-item__text')).color;r.querySelector('[data-cancel]').click();return last && color==='rgb(255, 82, 82)' && /Закрыто/.test(r.querySelector('.pg-pat__out').textContent);})()` },
    { name: 'pat-3: пять пунктов в трёх группах', js: `(function(){var r=document.querySelector('#pat-menu-3 [data-m]');var items=r.querySelectorAll('.ds-menu-item').length;var groups=r.querySelectorAll('.ds-menu-container__content .ds-divider').length;return items===5 && groups===2;})()` },
    { name: 'pat-4: подменю раскрывается тремя пунктами', js: `(function(){var r=document.querySelector('#pat-menu-4 [data-m]');var sub=r.querySelector('[data-subitems]');var before=sub.hidden;r.querySelector('[data-sub]').click();return before && !sub.hidden && sub.querySelectorAll('.ds-menu-item').length===3;})()` },
    { name: 'pat-5: недоступный пункт не кликается', js: `(function(){var r=document.querySelector('#pat-menu-5 [data-m]');var dis=r.querySelector('.pg-m-disabled');dis.click();return getComputedStyle(dis).opacity<1 && (r.querySelector('.pg-pat__out').textContent||'')==='';})()` },
    { name: 'pat-7: меню-кнопка — четыре пункта, открывается по «⋯»', js: `(function(){var r=document.querySelector('#pat-menu-7 [data-m]');var s=r.querySelector('#menu7');var before=s.hidden;r.querySelector('[data-open]').click();return before && !s.hidden && s.querySelectorAll('.ds-menu-item').length===4;})()` },
    { name: 'pat-8: вторая шторка открывается, в первой три действия', js: `(function(){var r=document.querySelector('#pat-menu-8 [data-m]');var sheets=r.querySelectorAll('.pg-m-sheet');r.querySelector('[data-open="#menu8b"]').click();return r.querySelector('.pg-m-sheet:not([hidden])').querySelectorAll('.ds-menu-item').length===3 && !sheets[1].hidden;})()` },
    { name: 'pat-9: шевроны у пунктов с подменю, подпункты без сдвига', js: `(function(){var r=document.querySelector('#pat-menu-9 [data-m]');var subs=r.querySelectorAll('[data-sub]');var chev=subs.length===2 && Array.prototype.every.call(subs,function(s){return !!s.querySelector('.ds-menu-item__icon');});var parent=subs[0].querySelector('.ds-menu-item__content').getBoundingClientRect().left;subs[0].click();var child=r.querySelector('[data-subitems]:not([hidden]) .ds-menu-item__content').getBoundingClientRect().left;return chev && Math.abs(parent-child)<=1;})()` },
    { name: 'pat-10: шторка прокручивается, «Отмена» видна', js: `(function(){var r=document.querySelector('#pat-menu-10 [data-m]');var c=r.querySelector('.ds-menu-container__content');var cancel=r.querySelector('[data-cancel]');return c.scrollHeight>c.clientHeight && cancel.getBoundingClientRect().height>0;})()` },
    { name: 'pat-11: шторка целиком в пределах экрана', js: `(function(){var r=document.querySelector('#pat-menu-11 [data-m]');r.querySelector('[data-open]').click();var sh=r.querySelector('#menu11');var pr=r.getBoundingClientRect(),sr=sh.getBoundingClientRect();return sr.bottom<=pr.bottom+1 && !sh.hidden;})()` },
    { name: 'pat-12: плотный пункт 72 и кегль подписи 14', js: `(function(){var r=document.querySelector('#pat-menu-12 [data-m]');var it=r.querySelector('.ds-menu-item');return Math.abs(it.getBoundingClientRect().height-72)<1.5 && parseFloat(getComputedStyle(it.querySelector('.ds-menu-item__text')).fontSize)===14;})()` },
    { name: 'pat-14: полный текст второй строкой', js: `(function(){var r=document.querySelector('#pat-menu-14 [data-m]');var down=r.querySelector('.ds-menu-item__label-down');return !!down && down.getBoundingClientRect().height>0;})()` },
    { name: 'pat-16: четыре пункта без иконок, по 72', js: `(function(){var r=document.querySelector('#pat-menu-16 [data-m]');var its=r.querySelectorAll('.ds-menu-item');var hs=[].slice.call(its).map(function(x){return Math.round(x.getBoundingClientRect().height);});return its.length===4 && hs.every(function(h){return h===72;}) && !r.querySelector('.ds-menu-item__icon');})()` },
    { name: 'pat-17: меню выше строки, частое действие ближайшим', js: `(function(){var r=document.querySelector('#pat-menu-17 [data-m]');r.querySelector('[data-open]').click();var sheet=r.querySelector('#menu17').getBoundingClientRect();var row=r.querySelector('.pg-m-row').getBoundingClientRect();var first=r.querySelector('#menu17 .ds-menu-item__text').textContent;return sheet.bottom<=row.top && first==='Дублировать';})()` },
    { name: 'pat-18: видимая кнопка «⋯» и долгое нажатие открывают одно меню', js: `(function(){var r=document.querySelector('#pat-menu-18 [data-m]');var s=r.querySelector('#menu18');r.querySelector('[data-open]').click();var viaButton=!s.hidden;s.hidden=true;r.querySelector('[data-row]').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true}));var viaLong=!s.hidden;return viaButton && viaLong;})()` },
    { name: 'pat-19: крошки и «Готово» подтверждают путь', js: `(function(){var r=document.querySelector('#pat-menu-19 [data-m]');var crumbs=/Меню \\/ Пицца/.test(r.querySelector('.pg-m-crumbs').textContent);r.querySelector('[data-done]').click();return crumbs && /подтверждён/.test(r.querySelector('.pg-pat__out').textContent);})()` },
    { name: 'pat-2: тап по затемнению только закрывает, ничего не удаляет', js: `(function(){var r=document.querySelector('#pat-menu-2 [data-m]');r.querySelector('[data-backdrop-el]').click();return r.querySelector('.pg-m-sheet').hidden && /ничего не удалено/.test(r.querySelector('.pg-pat__out').textContent);})()` },
    { name: 'pat-19: тап вне закрывает и сохраняет путь', js: `(function(){var r=document.querySelector('#pat-menu-19 [data-m]');r.querySelector('[data-backdrop-el]').click();return r.querySelector('.pg-m-sheet').hidden && /путь сохранён/.test(r.querySelector('.pg-pat__out').textContent);})()` }
  ],

  leadCatalog: 'Меню действий на мобиле: шторка снизу, пункт 72, опасное действие за делителем, подменю одним уровнем; здесь — только паттерны поведения.',
  required: ['class="ds-menu-container', 'class="ds-menu-item"'],
  thumb: '<i class="idx-pv-field idx-pv-field--sel"><i class="idx-pv-bar idx-pv-w40"></i><i class="idx-pv-chev"></i></i>'
};
