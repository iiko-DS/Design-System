/* requisites — базовый организм DSBlocks: форма реквизитов документа.
   Единственный источник HTML, CSS и поведения: organisms/base/requisites/.
   Поля — компоненты ДС Input/Select/Textarea/Checkbox; ссылки и действия — кнопки ДС.
   Публичный API: window.Requisites
     render/mount/update(host, config, slots), getValues(host), setValues(host, values),
     getField(host, id), setField(host, id, value), setReadonly(host, flag), getConfig(host).
   События (bubbles): requisites-change {id,value,values,blockId},
     requisites-action {action,label,field,value,blockId}. */
(function () {
  'use strict';

  if (window.Requisites && window.Requisites.__impl === 'requisites') return;

  var IMPL = 'requisites';
  var BASE_ID = 'organisms.base.requisites';
  var hasOwn = Object.prototype.hasOwnProperty;

  var U = window.DSBlockUtil;
  var isEl = U.isEl, toList = U.toList, clone = U.clone, merge = U.merge, esc = U.esc;
  function baseConfig() { return U.config(BASE_ID); }
  function optionsOf(field) {
    var out = [];
    var list = field && Object.prototype.toString.call(field.options) === '[object Array]' ? field.options : [];
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (o === null || o === undefined) continue;
      if (typeof o === 'object') out.push({ value: o.value !== undefined ? String(o.value) : String(o.id !== undefined ? o.id : i), label: o.label !== undefined ? String(o.label) : String(o.value !== undefined ? o.value : o.id) });
      else out.push({ value: String(o), label: String(o) });
    }
    return out;
  }
  function normalizeType(t) {
    t = String(t || 'input').toLowerCase();
    if (t === 'multiselect') return 'select';
    if (t === 'text' || t === 'string') return 'input';
    if (t === 'datetime' || t === 'date') return t;
    if (t === 'select' || t === 'textarea' || t === 'checkbox' || t === 'link' || t === 'static') return t;
    return 'input';
  }
  function normalizeField(f, cfgValues, globalReadonly) {
    if (!f || typeof f !== 'object' || f.id === undefined) return null;
    var id = String(f.id);
    var type = normalizeType(f.type);
    var value = cfgValues && hasOwn.call(cfgValues, id) ? cfgValues[id] : f.value;
    if (type === 'checkbox') value = !!value;
    else if (value === undefined || value === null) value = '';
    else value = String(value);
    var field = {
      id: id, type: type,
      label: f.label !== undefined ? String(f.label) : '',
      placeholder: f.placeholder !== undefined ? String(f.placeholder) : '',
      value: value,
      options: optionsOf(f),
      required: !!f.required,
      readonly: !!(globalReadonly || f.readonly || f.disabled || f.readOnly),
      span: (f.span === 2 || f.full === true || f.wide === true || type === 'textarea') ? 2 : 1,
      hint: f.hint !== undefined ? String(f.hint) : '',
      linkText: f.linkText !== undefined ? String(f.linkText) : '',
      icon: f.icon !== undefined ? String(f.icon) : '',
      trailingIcon: f.trailingIcon !== undefined ? String(f.trailingIcon) : ((type === 'date' || type === 'datetime') ? 'calendar_today' : ''),
      rows: f.rows || 3,
      raw: clone(f)
    };
    if (type === 'select' && field.value !== '' && !field.options.length) field.options = [{ value: field.value, label: field.value }];
    return field;
  }
  function normalizeSections(cfg, cfgValues) {
    var src = cfg.sections;
    if (Object.prototype.toString.call(src) !== '[object Array]') {
      src = Object.prototype.toString.call(cfg.fields) === '[object Array]' ? [{ key: 'main', title: '', fields: cfg.fields }] : [];
    }
    var out = [];
    for (var i = 0; i < src.length; i++) {
      var s = src[i];
      if (!s || typeof s !== 'object') continue;
      var fieldsSrc = Object.prototype.toString.call(s.fields) === '[object Array]' ? s.fields : [];
      var fields = [];
      for (var j = 0; j < fieldsSrc.length; j++) {
        var nf = normalizeField(fieldsSrc[j], cfgValues, !!cfg.readonly);
        if (nf) fields.push(nf);
      }
      out.push({
        key: s.key !== undefined ? String(s.key) : ('section-' + i),
        title: s.title !== undefined ? String(s.title) : '',
        note: s.note !== undefined ? String(s.note) : '',
        fields: fields
      });
    }
    return out;
  }
  function normalizeActions(list) {
    var out = [];
    if (Object.prototype.toString.call(list) !== '[object Array]') return out;
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      if (!a || typeof a !== 'object') continue;
      out.push({
        key: a.key !== undefined ? String(a.key) : ('action-' + i),
        label: a.label !== undefined ? String(a.label) : '',
        icon: a.icon !== undefined ? String(a.icon) : '',
        style: a.style !== undefined ? String(a.style) : 'neutral-outlined',
        size: a.size !== undefined ? String(a.size) : 's',
        disabled: !!a.disabled
      });
    }
    return out;
  }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    if (!cfg.labels || typeof cfg.labels !== 'object') cfg.labels = {};
    if (!cfg.slots || typeof cfg.slots !== 'object') cfg.slots = {};
    if (!cfg.ids || typeof cfg.ids !== 'object') cfg.ids = {};
    if (cfg.columns !== 1) cfg.columns = 2;
    cfg.readonly = !!cfg.readonly;
    cfg.flat = !!cfg.flat;
    cfg.actionsPlacement = cfg.actionsPlacement === 'top' ? 'top' : 'bottom';
    cfg.actions = normalizeActions(cfg.actions);
    cfg.values = cfg.values && typeof cfg.values === 'object' ? clone(cfg.values) : {};
    cfg.sections = normalizeSections(cfg, cfg.values);
    cfg.__fields = [];
    for (var i = 0; i < cfg.sections.length; i++) for (var j = 0; j < cfg.sections[i].fields.length; j++) cfg.__fields.push(cfg.sections[i].fields[j]);
    return cfg;
  }
  function findField(cfg, id) {
    for (var i = 0; i < cfg.__fields.length; i++) if (cfg.__fields[i].id === String(id)) return cfg.__fields[i];
    return null;
  }
  function findFieldWrap(host, id) {
    var wraps = toList(host.querySelectorAll('[data-rq-field]'));
    for (var i = 0; i < wraps.length; i++) if (wraps[i].getAttribute('data-rq-field') === String(id)) return wraps[i];
    return null;
  }
  function isFilled(v) {
    if (v === null || v === undefined) return false;
    if (typeof v === 'boolean') return v;
    return String(v) !== '';
  }
  function fieldDisplay(field, value) {
    if (isFilled(value)) {
      for (var i = 0; i < field.options.length; i++) if (field.options[i].value === String(value)) return field.options[i].label;
      return String(value);
    }
    return field.placeholder || field.label || (field.type === 'date' ? 'дд.мм.гггг' : (field.type === 'datetime' ? 'дд.мм.гггг, чч:мм' : ''));
  }
  function btnStyleClasses(style) {
    var map = {
      'accent-filled': 'ds-btn--accent ds-btn--filled',
      'accent-outlined': 'ds-btn--accent ds-btn--outlined',
      'accent-text': 'ds-btn--accent ds-btn--text',
      'neutral-filled': 'ds-btn--neutral ds-btn--filled',
      'neutral-outlined': 'ds-btn--neutral ds-btn--outlined',
      'neutral-text': 'ds-btn--neutral ds-btn--text',
      'positive-filled': 'ds-btn--positive ds-btn--filled',
      'negative-filled': 'ds-btn--negative ds-btn--filled',
      'negative-text': 'ds-btn--negative ds-btn--text'
    };
    return map[style] || map['neutral-outlined'];
  }
  function actionHtml(a) {
    var size = a.size === 'm' ? 'm' : (a.size === 'xs' ? 'xs' : 's');
    var icon = a.icon ? '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">' + esc(a.icon) + '</span></span></span>' : '';
    return '<button type="button" class="ds-btn ds-btn--' + size + ' ' + btnStyleClasses(a.style) + '" data-rq-action="' + esc(a.key) + '" data-rq-action-label="' + esc(a.label) + '"' + (a.disabled ? ' disabled aria-disabled="true"' : '') + '>' + icon + '<span class="ds-btn__label">' + esc(a.label) + '</span></button>';
  }
  function labelHtml(field, forId) {
    var star = field.required ? '<span class="rq__req">*</span>' : '';
    return '<label class="ds-input__label" for="' + esc(forId) + '" data-rq-label>' + esc(field.label) + star + '</label>';
  }
  function fieldHtml(field, hostIdPrefix) {
    var id = field.id;
    var domId = hostIdPrefix + '-' + id;
    var cls = 'rq__field' + (field.span === 2 ? ' rq__field--full' : '');
    var hint = field.hint ? '<p class="rq__hint ds-text-caption-l-12-normal-regular">' + esc(field.hint) + '</p>' : '';
    var ro = field.readonly;
    if (field.type === 'input' || field.type === 'date' || field.type === 'datetime') {
      var val = field.value === undefined || field.value === null ? '' : String(field.value);
      var filled = val !== '';
      var ph = field.placeholder || field.label || (field.type === 'date' ? 'дд.мм.гггг' : (field.type === 'datetime' ? 'дд.мм.гггг, чч:мм' : ''));
      var iconHtml = field.icon ? '<span class="ds-input__icon rq__lead-icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">' + esc(field.icon) + '</span></span></span>' : '';
      var trailHtml = field.trailingIcon ? '<span class="ds-input__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">' + esc(field.trailingIcon) + '</span></span></span>' : '';
      return '<div class="' + cls + '" data-rq-field="' + esc(id) + '">' +
        '<div class="ds-input ds-input--m ' + (filled ? 'ds-input--populated' : 'ds-input--empty') + (ro ? ' ds-input--disabled' : '') + '">' +
          '<div class="ds-input__frame">' + iconHtml +
            '<div class="ds-input__content">' +
              '<label class="ds-input__label" for="' + esc(domId) + '"' + (filled ? '' : ' hidden') + '>' + esc(field.label) + (field.required ? '<span class="rq__req">*</span>' : '') + '</label>' +
              '<input class="ds-input__field" id="' + esc(domId) + '" type="text" data-rq-input="' + esc(id) + '" value="' + esc(val) + '"' +
                (ph ? ' placeholder="' + esc(ph) + '"' : '') +
                ' aria-label="' + esc(field.label) + '"' + (field.required ? ' aria-required="true"' : '') +
                (ro ? ' readonly aria-readonly="true"' : '') + ' autocomplete="off">' +
            '</div>' + trailHtml +
          '</div>' +
        '</div>' + hint +
      '</div>';
    }
    if (field.type === 'textarea') {
      var taVal = field.value === undefined || field.value === null ? '' : String(field.value);
      var taFilled = taVal !== '';
      return '<div class="' + cls + '" data-rq-field="' + esc(id) + '">' +
        '<div class="ds-textarea ' + (taFilled ? 'ds-textarea--populated' : 'ds-textarea--empty') + (ro ? ' ds-textarea--disabled' : '') + '">' +
          '<div class="ds-textarea__input-frame"><div class="ds-textarea__input-content">' +
            '<label class="ds-textarea__label" for="' + esc(domId) + '"' + (taFilled ? '' : ' hidden') + '>' + esc(field.label) + (field.required ? '<span class="rq__req">*</span>' : '') + '</label>' +
            '<textarea id="' + esc(domId) + '" data-rq-input="' + esc(id) + '" placeholder="' + esc(field.placeholder || field.label || '') + '" aria-label="' + esc(field.label) + '"' + (ro ? ' readonly aria-readonly="true"' : '') + '>' + esc(taVal) + '</textarea>' +
          '</div></div>' +
        '</div>' + hint +
      '</div>';
    }
    if (field.type === 'select') {
      var filledS = isFilled(field.value);
      var optsHtml = '';
      for (var i = 0; i < field.options.length; i++) {
        var o = field.options[i];
        var sel = String(field.value) === o.value;
        optsHtml += '<div class="ds-select-item ds-select-item--' + (sel ? 'true' : 'false') + '" role="option" tabindex="-1" data-rq-option="' + esc(o.value) + '" aria-selected="' + (sel ? 'true' : 'false') + '"><span class="ds-select-item__label">' + esc(o.label) + '</span></div>';
      }
      var selLead = field.icon ? '<span class="ds-input__icon rq__lead-icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">' + esc(field.icon) + '</span></span></span>' : '';
      return '<div class="' + cls + '" data-rq-field="' + esc(id) + '">' +
        '<div class="rq__anchor"' + (ro ? ' data-rq-disabled="1"' : '') + '>' +
          '<div class="ds-select-form ds-select-form--m ' + (filledS ? 'ds-select-form--populated' : 'ds-select-form--empty') + (ro ? ' ds-select-form--disabled' : '') + '" role="combobox" tabindex="' + (ro ? '-1' : '0') + '" aria-haspopup="listbox" aria-expanded="false" aria-label="' + esc(field.label) + '"' + (ro ? ' aria-disabled="true"' : '') + (field.required ? ' aria-required="true"' : '') + ' data-rq-select="' + esc(id) + '">' +
            '<div class="ds-input ds-input--m ' + (filledS ? 'ds-input--populated' : 'ds-input--empty') + (ro ? ' ds-input--disabled' : '') + '">' +
              '<div class="ds-input__frame">' + selLead + '<div class="ds-input__content">' +
                '<span class="ds-input__label"' + (filledS ? '' : ' hidden') + ' data-rq-label>' + esc(field.label) + (field.required ? '<span class="rq__req">*</span>' : '') + '</span>' +
                '<span class="ds-input__field" data-rq-value>' + esc(fieldDisplay(field, field.value)) + '</span>' +
              '</div>' +
              '<span class="ds-input__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" data-rq-arrow aria-hidden="true">arrow_drop_down</span></span></span></div>' +
            '</div>' +
          '</div>' +
          '<div class="ds-select-container" role="listbox" aria-label="' + esc(field.label) + '" data-rq-list="' + esc(id) + '" hidden>' + optsHtml + '</div>' +
        '</div>' + hint +
      '</div>';
    }
    if (field.type === 'checkbox') {
      return '<div class="' + cls + '" data-rq-field="' + esc(id) + '">' +
        '<label class="ds-checkbox rq__check-row">' +
          '<input class="ds-checkbox__input" type="checkbox" data-rq-check="' + esc(id) + '"' + (field.value ? ' checked' : '') + (ro ? ' disabled' : '') + ' aria-label="' + esc(field.label) + '">' +
          '<span class="ds-checkbox__box"></span>' +
          '<span class="rq__check-label ds-text-body-s-14-normal-regular">' + esc(field.label) + (field.required ? '<span class="rq__req">*</span>' : '') + '</span>' +
        '</label>' + hint +
      '</div>';
    }
    if (field.type === 'link') {
      var linkText = field.linkText || (isFilled(field.value) ? String(field.value) : field.label);
      return '<div class="' + cls + '" data-rq-field="' + esc(id) + '">' +
        '<span class="rq__hint ds-text-caption-l-12-normal-regular">' + esc(field.label) + (field.required ? '<span class="rq__req">*</span>' : '') + '</span>' +
        '<button type="button" class="rq__link-value ds-text-body-s-14-normal-medium" data-rq-link="' + esc(id) + '">' +
          (field.icon ? '<span class="ds-icon-size ds-icon-size--5x rq__link-icon"><span class="material-icons" aria-hidden="true">' + esc(field.icon) + '</span></span>' : '') +
          esc(linkText) + '</button>' +
        hint +
      '</div>';
    }
    return '<div class="' + cls + '" data-rq-field="' + esc(id) + '">' +
      '<span class="rq__hint ds-text-caption-l-12-normal-regular">' + esc(field.label) + (field.required ? '<span class="rq__req">*</span>' : '') + '</span>' +
      '<span class="rq__static-value ds-text-body-s-14-normal-regular" data-rq-static-value="' + esc(id) + '">' + esc(isFilled(field.value) ? field.value : '—') + '</span>' +
      hint +
    '</div>';
  }
  function tableToolbarReady() { return !!(window.TableToolbar && typeof window.TableToolbar.render === 'function'); }
  function sectionHtml(sec, hostIdPrefix, extraHead) {
    var fieldsHtml = '';
    for (var i = 0; i < sec.fields.length; i++) fieldsHtml += fieldHtml(sec.fields[i], hostIdPrefix);
    var head = '';
    if (sec.title && tableToolbarReady()) {
      /* шапка секции — общий компонент ДС «Title actions table» (molecules.base.table-toolbar) */
      head = '<div class="rq__section-head" data-rq-head></div>';
    } else if (sec.title || extraHead) {
      head = '<div class="rq__section-head">' +
          (sec.title ? '<h3 class="rq__section-title ds-text-body-m-16-normal-medium">' + esc(sec.title) + '</h3>' : '<span></span>') +
          (extraHead || '') +
        '</div>';
    }
    var note = sec.note ? '<p class="rq__note ds-text-body-s-14-normal-regular">' +
      '<span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">info</span></span>' +
      '<span>' + esc(sec.note) + '</span></p>' : '';
    return '<section class="rq__section" data-rq-section="' + esc(sec.key) + '">' + head +
      '<div class="rq__card"><div class="rq__grid">' + fieldsHtml + '</div></div>' + note +
    '</section>';
  }
  function ttAction(a) {
    var o = { key: a.key, label: a.label, style: a.style };
    if (a.icon) o.icon = { source: 'material', name: a.icon };
    if (a.disabled) o.disabled = true;
    return o;
  }
  function hydrateSectionHeads(host) {
    if (!tableToolbarReady()) return;
    var cfg = host.__rqConfig;
    var heads = toList(host.querySelectorAll('[data-rq-head]'));
    for (var i = 0; i < heads.length; i++) {
      var head = heads[i];
      var secEl = head.parentNode;
      var key = secEl && secEl.getAttribute ? secEl.getAttribute('data-rq-section') : '';
      var sec = null, idx = -1;
      for (var s = 0; s < cfg.sections.length; s++) if (cfg.sections[s].key === key) { sec = cfg.sections[s]; idx = s; break; }
      if (!sec) continue;
      var actions = [];
      if (cfg.actionsPlacement === 'top' && idx === 0) for (var a = 0; a < cfg.actions.length; a++) actions.push(ttAction(cfg.actions[a]));
      window.TableToolbar.render(head, {
        title: sec.title || '',
        mode: 'default',
        parts: { title: true, after: true, filters: false, chips: false, selection: false, actions: true },
        actions: actions
      });
      var slot = head.querySelector('.tha__actions');
      if (slot) slot.setAttribute('data-rq-slot', 'actions');
    }
  }
  function template(host) {
    var cfg = host.__rqConfig;
    var tt = tableToolbarReady();
    var prefix = cfg.ids && cfg.ids.prefix ? String(cfg.ids.prefix) : ('rq-' + (host.__rqUid || (host.__rqUid = String(Math.random()).slice(2, 8))));
    var actionsHtml = '';
    for (var j = 0; j < cfg.actions.length; j++) actionsHtml += actionHtml(cfg.actions[j]);
    var actionsRow = '<div class="rq__actions" data-rq-actions-row>' + actionsHtml + '<span data-rq-slot="actions"></span></div>';
    var top = cfg.actionsPlacement === 'top';
    var sections = '';
    for (var i = 0; i < cfg.sections.length; i++) sections += sectionHtml(cfg.sections[i], prefix, (top && !tt && i === 0) ? actionsRow : '');
    return '<div class="rq rq--cols-' + cfg.columns + (cfg.flat ? ' rq--flat' : '') + '" data-rq-root>' +
      '<div data-rq-slot="before"></div>' +
      sections +
      (top && cfg.sections.length ? '' : actionsRow) +
      '<div data-rq-slot="after"></div>' +
    '</div>';
  }

  function collectLightSlots(host) {
    var out = {};
    if (!host || !host.children) return out;
    var kids = toList(host.children);
    for (var i = 0; i < kids.length; i++) {
      var node = kids[i];
      var key = node.getAttribute && node.getAttribute('data-rq-slot');
      if (!key) continue;
      host.removeChild(node);
      if (!out[key]) out[key] = [];
      out[key].push(node);
    }
    return out;
  }
  function collectSlots(cfg, passed, light) {
    var out = {};
    function add(key, value) {
      if (value === undefined || value === null) return;
      if (!out[key]) out[key] = [];
      if (Object.prototype.toString.call(value) === '[object Array]') {
        for (var i = 0; i < value.length; i++) out[key].push(value[i]);
      } else out[key].push(value);
    }
    var sources = [cfg && cfg.slots, passed, light];
    for (var s = 0; s < sources.length; s++) {
      var src = sources[s];
      if (!src || typeof src !== 'object') continue;
      for (var k in src) if (hasOwn.call(src, k)) add(k, src[k]);
    }
    return out;
  }
  function fillSlots(host, slots) {
    for (var key in slots) {
      if (!hasOwn.call(slots, key)) continue;
      var target = host.querySelector('[data-rq-slot="' + String(key).replace(/"/g, '') + '"]');
      if (!target) continue;
      var values = slots[key];
      for (var i = 0; i < values.length; i++) {
        var v = values[i];
        if (v && v.nodeType) target.appendChild(v);
        else if (typeof v === 'string') target.insertAdjacentHTML('beforeend', v);
        else if (v !== null && v !== undefined) target.appendChild(document.createTextNode(String(v)));
      }
    }
  }

  function buildState(cfg) {
    var values = {};
    for (var i = 0; i < cfg.__fields.length; i++) {
      var f = cfg.__fields[i];
      values[f.id] = clone(f.value);
    }
    return { values: values };
  }
  function valuesForEmit(host) { return clone(host.__rqState.values); }
  function emit(host, name, detail) {
    return window.DSBlockUtil.emit(host, name, detail, host.getAttribute('data-ds-block') || BASE_ID);
  }
  function emitChange(host, field) {
    var detail = { id: field.id, value: clone(host.__rqState.values[field.id]), values: valuesForEmit(host), blockId: host.getAttribute('data-ds-block') || BASE_ID };
    emit(host, 'requisites-change', detail);
    var hk = host.__rqConfig.hooks;
    if (hk && typeof hk.onChange === 'function') { try { hk.onChange(detail, host); } catch (e) { /* hook */ } }
  }

  function syncFieldDom(host, field) {
    var wrap = findFieldWrap(host, field.id);
    if (!wrap) return;
    var val = host.__rqState.values[field.id];
    if (field.type === 'input' || field.type === 'date' || field.type === 'datetime') {
      var inp = wrap.querySelector('[data-rq-input]');
      if (inp && inp.value !== String(val === undefined || val === null ? '' : val)) inp.value = String(val === undefined || val === null ? '' : val);
      var box = wrap.querySelector('.ds-input');
      if (box) {
        var filled = isFilled(val);
        box.classList.toggle('ds-input--populated', filled);
        box.classList.toggle('ds-input--empty', !filled);
        var lbl = box.querySelector('.ds-input__label');
        if (lbl) lbl.hidden = !filled;
      }
      return;
    }
    if (field.type === 'textarea') {
      var ta = wrap.querySelector('[data-rq-input]');
      var taVal = String(val === undefined || val === null ? '' : val);
      if (ta && ta.value !== taVal) ta.value = taVal;
      var taBox = wrap.querySelector('.ds-textarea');
      if (taBox) {
        var taFilled = taVal !== '';
        taBox.classList.toggle('ds-textarea--populated', taFilled);
        taBox.classList.toggle('ds-textarea--empty', !taFilled);
        var taLbl = taBox.querySelector('.ds-textarea__label');
        if (taLbl) taLbl.hidden = !taFilled;
      }
      return;
    }
    if (field.type === 'checkbox') {
      var cb = wrap.querySelector('[data-rq-check]');
      if (cb) cb.checked = !!val;
      return;
    }
    if (field.type === 'select') {
      var filledS = isFilled(val);
      var valueEl = wrap.querySelector('[data-rq-value]');
      if (valueEl) valueEl.textContent = fieldDisplay(field, val);
      var sLbl = wrap.querySelector('[data-rq-label]');
      if (sLbl) sLbl.hidden = !filledS;
      var form = wrap.querySelector('[data-rq-select]');
      if (form) {
        form.classList.toggle('ds-select-form--populated', filledS);
        form.classList.toggle('ds-select-form--empty', !filledS);
        var sBox = form.querySelector('.ds-input');
        if (sBox) {
          sBox.classList.toggle('ds-input--populated', filledS);
          sBox.classList.toggle('ds-input--empty', !filledS);
        }
      }
      var opts = toList(wrap.querySelectorAll('[data-rq-option]'));
      for (var i = 0; i < opts.length; i++) {
        var on = String(val) === opts[i].getAttribute('data-rq-option');
        opts[i].setAttribute('aria-selected', on ? 'true' : 'false');
        opts[i].classList.toggle('ds-select-item--true', on);
        opts[i].classList.toggle('ds-select-item--false', !on);
      }
      return;
    }
    if (field.type === 'link') {
      var btn = wrap.querySelector('[data-rq-link]');
      if (btn) btn.textContent = field.linkText || (isFilled(val) ? String(val) : field.label);
      return;
    }
    if (field.type === 'static') {
      var sv = wrap.querySelector('[data-rq-static-value]');
      if (sv) sv.textContent = isFilled(val) ? String(val) : '—';
    }
  }
  function closeLists(host, exceptId) {
    var lists = toList(host.querySelectorAll('[data-rq-list]'));
    for (var i = 0; i < lists.length; i++) {
      var id = lists[i].getAttribute('data-rq-list');
      if (exceptId && id === exceptId) continue;
      if (!lists[i].hidden) {
        lists[i].hidden = true;
        var form = host.querySelector('[data-rq-select="' + id + '"]');
        if (form) {
          form.setAttribute('aria-expanded', 'false');
          var arrow = form.querySelector('[data-rq-arrow]');
          if (arrow) arrow.textContent = 'arrow_drop_down';
        }
      }
    }
  }

  function render(host, config, slots) {
    if (!host) return null;
    var freshLight = collectLightSlots(host);
    if (Object.keys(freshLight).length) host.__rqLightSlots = freshLight;
    var lightSlots = host.__rqLightSlots || freshLight;
    var cfg = normalizeConfig(config);
    host.__rqConfig = cfg;
    host.__rqState = buildState(cfg);
    var allSlots = collectSlots(cfg, slots, lightSlots);
    host.__rqSlots = allSlots;
    if (!host.__rqUid) host.__rqUid = String(Math.random()).slice(2, 8);
    host.classList.add('rq-host');
    host.setAttribute('data-rq-rendered', '1');
    host.innerHTML = template(host);
    hydrateSectionHeads(host);
    fillSlots(host, allSlots);
    var row = host.querySelector('[data-rq-actions-row]');
    if (row) {
      var hasBtn = row.querySelectorAll('[data-rq-action]').length > 0;
      var slotEl = row.querySelector('[data-rq-slot="actions"]');
      var hasSlot = slotEl && slotEl.childNodes.length > 0;
      row.hidden = !hasBtn && !hasSlot;
    }
    emit(host, 'requisites-rendered', { blockId: host.getAttribute('data-ds-block') || BASE_ID, config: cfg });
    return cfg;
  }
  function update(host, config, slots) { return render(host, config, slots); }
  function getValues(host) { return host && host.__rqState ? clone(host.__rqState.values) : {}; }
  function setValues(host, values) {
    if (!host || !host.__rqConfig) return null;
    if (values && typeof values === 'object') {
      for (var k in values) if (hasOwn.call(values, k)) {
        var f = findField(host.__rqConfig, k);
        if (!f) continue;
        host.__rqState.values[k] = f.type === 'checkbox' ? !!values[k] : (values[k] === null || values[k] === undefined ? '' : String(values[k]));
        syncFieldDom(host, f);
      }
    }
    return getValues(host);
  }
  function getField(host, id) { return host && host.__rqState ? clone(host.__rqState.values[String(id)]) : undefined; }
  function setField(host, id, value) {
    if (!host || !host.__rqConfig) return;
    var f = findField(host.__rqConfig, id);
    if (!f) return;
    host.__rqState.values[f.id] = f.type === 'checkbox' ? !!value : (value === null || value === undefined ? '' : String(value));
    syncFieldDom(host, f);
    emitChange(host, f);
  }
  function setReadonly(host, flag) {
    if (!host || !host.__rqConfig) return;
    var cfg = merge(host.__rqConfig, { values: valuesForEmit(host), readonly: !!flag });
    render(host, cfg);
  }
  function getConfig(host) { return host && host.__rqConfig ? clone(host.__rqConfig) : null; }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('.rq-host[data-rq-rendered]');
      if (!host || !host.__rqConfig) return;
      var cfg = host.__rqConfig;
      var actionBtn = t.closest('[data-rq-action]');
      if (actionBtn && host.contains(actionBtn)) {
        e.preventDefault();
        if (actionBtn.disabled) return;
        var act = actionBtn.getAttribute('data-rq-action');
        var label = actionBtn.getAttribute('data-rq-action-label') || actionBtn.textContent.trim();
        var detail = { action: act, label: label, blockId: host.getAttribute('data-ds-block') || BASE_ID };
        emit(host, 'requisites-action', detail);
        var hk = cfg.hooks;
        if (hk && typeof hk.onAction === 'function') { try { hk.onAction(detail, host); } catch (er) { /* hook */ } }
        return;
      }
      var linkBtn = t.closest('[data-rq-link]');
      if (linkBtn && host.contains(linkBtn)) {
        e.preventDefault();
        var fid = linkBtn.getAttribute('data-rq-link');
        var lf = findField(cfg, fid);
        var ldetail = { action: 'link', field: fid, label: linkBtn.textContent.trim(), value: lf ? host.__rqState.values[fid] : '', blockId: host.getAttribute('data-ds-block') || BASE_ID };
        emit(host, 'requisites-action', ldetail);
        var lhk = cfg.hooks;
        if (lhk && typeof lhk.onAction === 'function') { try { lhk.onAction(ldetail, host); } catch (er2) { /* hook */ } }
        return;
      }
      var form = t.closest('[data-rq-select]');
      if (form && host.contains(form)) {
        if (form.getAttribute('aria-disabled') === 'true' || form.classList.contains('ds-select-form--disabled') || cfg.readonly) return;
        var sid = form.getAttribute('data-rq-select');
        var list = host.querySelector('[data-rq-list="' + sid + '"]');
        if (list) {
          var willOpen = list.hidden;
          closeLists(host, willOpen ? sid : null);
          list.hidden = !willOpen;
          form.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
          var arrow = form.querySelector('[data-rq-arrow]');
          if (arrow) arrow.textContent = willOpen ? 'arrow_drop_up' : 'arrow_drop_down';
        }
        return;
      }
      var opt = t.closest('[data-rq-option]');
      if (opt && host.contains(opt)) {
        var list2 = opt.closest('[data-rq-list]');
        var fieldId = list2 ? list2.getAttribute('data-rq-list') : null;
        var field = findField(cfg, fieldId);
        if (!field || field.readonly || cfg.readonly) return;
        var of = field.id;
        host.__rqState.values[of] = opt.getAttribute('data-rq-option');
        syncFieldDom(host, field);
        closeLists(host, null);
        emitChange(host, field);
        return;
      }
      if (!t.closest('[data-rq-list]')) closeLists(host, null);
    });
    document.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var inp = t.closest('[data-rq-input]');
      if (!inp) return;
      var host = inp.closest('.rq-host[data-rq-rendered]');
      if (!host || !host.__rqConfig) return;
      var id = inp.getAttribute('data-rq-input');
      var field = findField(host.__rqConfig, id);
      if (!field) return;
      host.__rqState.values[field.id] = inp.value;
      syncFieldDom(host, field);
      emitChange(host, field);
    });
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (!t || !t.hasAttribute || !t.hasAttribute('data-rq-check')) return;
      var host = t.closest('.rq-host[data-rq-rendered]');
      if (!host || !host.__rqConfig) return;
      var field = findField(host.__rqConfig, t.getAttribute('data-rq-check'));
      if (!field) return;
      host.__rqState.values[field.id] = !!t.checked;
      emitChange(host, field);
    });
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var form = t.closest('[data-rq-select]');
      if (form) {
        var host = form.closest('.rq-host[data-rq-rendered]');
        var sid = form.getAttribute('data-rq-select');
        var list = host ? host.querySelector('[data-rq-list="' + sid + '"]') : null;
        var isOpen = !!(list && !list.hidden);
        var opts = list ? toList(list.querySelectorAll('[data-rq-option]')) : [];
        function activeIndex() {
          for (var i = 0; i < opts.length; i++) if (opts[i].classList.contains('rq__opt--active')) return i;
          return -1;
        }
        function setActive(idx) {
          for (var i = 0; i < opts.length; i++) opts[i].classList.toggle('rq__opt--active', i === idx);
          if (opts[idx] && opts[idx].scrollIntoView) { try { opts[idx].scrollIntoView({ block: 'nearest' }); } catch (er) { /* scroll */ } }
        }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
          e.preventDefault();
          if (form.getAttribute('aria-disabled') === 'true' || form.classList.contains('ds-select-form--disabled')) return;
          if (!isOpen) {
            form.click();
            list = host ? host.querySelector('[data-rq-list="' + sid + '"]') : list;
            opts = list ? toList(list.querySelectorAll('[data-rq-option]')) : [];
            isOpen = !!(list && !list.hidden);
          }
          if (!isOpen || !opts.length) return;
          var cur = activeIndex();
          var next = cur;
          if (e.key === 'ArrowDown') next = cur < opts.length - 1 ? cur + 1 : 0;
          else if (e.key === 'ArrowUp') next = cur > 0 ? cur - 1 : opts.length - 1;
          else if (e.key === 'Home') next = 0;
          else next = opts.length - 1;
          setActive(next);
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (isOpen) {
            var idx = activeIndex();
            if (idx >= 0 && opts[idx]) { opts[idx].click(); return; }
          }
          form.click();
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          if (host) closeLists(host, null);
          form.focus();
        }
        return;
      }
      var row = t.closest('.rq__link-value');
      if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); row.click(); }
    });
  }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-rq-config');
    if (raw) { try { var p = JSON.parse(raw); if (p && typeof p === 'object') cfg = merge(cfg, p); } catch (e) { /* дефолты */ } }
    var sections = host.getAttribute('data-rq-sections');
    if (sections) { try { var s = JSON.parse(sections); if (Object.prototype.toString.call(s) === '[object Array]') cfg.sections = s; } catch (e) { /* дефолты */ } }
    var values = host.getAttribute('data-rq-values');
    if (values) { try { var v = JSON.parse(values); if (v && typeof v === 'object') cfg.values = v; } catch (e) { /* дефолты */ } }
    var actions = host.getAttribute('data-rq-actions');
    if (actions) { try { var a = JSON.parse(actions); if (Object.prototype.toString.call(a) === '[object Array]') cfg.actions = a; } catch (e) { /* дефолты */ } }
    if (host.hasAttribute('data-rq-columns')) cfg.columns = Number(host.getAttribute('data-rq-columns')) === 1 ? 1 : 2;
    if (host.hasAttribute('data-rq-readonly')) {
      var ro = String(host.getAttribute('data-rq-readonly'));
      if (ro !== 'off' && ro !== 'false') cfg.readonly = true;
    }
    if (host.hasAttribute('data-rq-flat')) {
      var fl = String(host.getAttribute('data-rq-flat'));
      if (fl !== 'off' && fl !== 'false') cfg.flat = true;
    }
    return cfg;
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-rq-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-rq-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], readHostConfig(list[i]));
  }

  function init() { bind(); mountHosts(document); }

  window.Requisites = {
    __impl: IMPL,
    id: BASE_ID,
    render: render,
    mount: render,
    update: update,
    getValues: getValues,
    setValues: setValues,
    getField: getField,
    setField: setField,
    setReadonly: setReadonly,
    getConfig: getConfig
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
