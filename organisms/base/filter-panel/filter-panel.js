/* filter-panel — базовый организм DSBlocks: правая панель фильтров.
   Единственный источник HTML, CSS и поведения: organisms/base/filter-panel/.
   Каркас панели — organisms.base.right-panel (.rp); поля — Select/Input ДС.
   Публичный API: window.FilterPanel
     render/mount/update(host, config, slots), open(host), close(host), isOpen(host),
     getValues(host), getDraft(host), setValues(host, values), reset(host), getConfig(host).
   События (bubbles): filter-panel-apply {values,blockId}, filter-panel-reset {blockId},
     filter-panel-cancel {blockId}, filter-panel-change {id,value,values,blockId},
     filter-panel-open, filter-panel-close {reason}. */
(function () {
  'use strict';

  if (window.FilterPanel && window.FilterPanel.__impl === 'filter-panel') return;

  var IMPL = 'filter-panel';
  var BASE_ID = 'organisms.base.filter-panel';
  var hasOwn = Object.prototype.hasOwnProperty;

  var U = window.DSBlockUtil;
  var isEl = U.isEl, toList = U.toList, clone = U.clone, merge = U.merge, esc = U.esc;
  function baseConfig() { return U.config(BASE_ID); }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    if (Object.prototype.toString.call(cfg.fields) !== '[object Array]') cfg.fields = [];
    cfg.fields = cfg.fields.filter(function (f) { return f && typeof f === 'object' && f.id !== undefined; });
    if (!cfg.values || typeof cfg.values !== 'object') cfg.values = {};
    if (!cfg.labels || typeof cfg.labels !== 'object') cfg.labels = {};
    if (!cfg.labels.reset) cfg.labels.reset = 'Сбросить фильтры';
    if (!cfg.labels.cancel) cfg.labels.cancel = 'Отмена';
    if (!cfg.labels.apply) cfg.labels.apply = 'Применить';
    if (!cfg.actions || typeof cfg.actions !== 'object') cfg.actions = { reset: true, cancel: true, apply: true };
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = { close: true, footer: true };
    cfg.resetAlwaysVisible = cfg.resetAlwaysVisible === true;
    cfg.clearable = cfg.clearable === true;
    cfg.selectAll = cfg.selectAll === true;
    if (!cfg.ids || typeof cfg.ids !== 'object') cfg.ids = {};
    if (!cfg.title) cfg.title = 'Фильтры';
    if (!cfg.ariaLabel) cfg.ariaLabel = cfg.title;
    if (!cfg.width) cfg.width = '500px';
    return cfg;
  }

  function isMulti(field) { return field && (field.multiple === true || field.type === 'multiselect'); }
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
  function emptyValue(field) { return isMulti(field) ? [] : ''; }
  function isFilled(v) {
    if (v === null || v === undefined) return false;
    if (Object.prototype.toString.call(v) === '[object Array]') return v.length > 0;
    return String(v) !== '';
  }
  function draftFromValues(cfg, values) {
    var out = {};
    for (var i = 0; i < cfg.fields.length; i++) {
      var f = cfg.fields[i];
      var v = values ? values[f.id] : undefined;
      if (v === undefined || v === null) v = f.value !== undefined ? f.value : emptyValue(f);
      out[f.id] = isMulti(f) ? (Object.prototype.toString.call(v) === '[object Array]' ? v.slice() : (v === '' ? [] : [String(v)])) : String(v);
    }
    return out;
  }
  function valuesForEmit(draft) {
    var out = {};
    for (var k in draft) if (hasOwn.call(draft, k)) out[k] = clone(draft[k]);
    return out;
  }

  function fieldDisplay(field, value) {
    if (isMulti(field)) {
      var opts = optionsOf(field);
      var vals = Object.prototype.toString.call(value) === '[object Array]' ? value : [];
      if (!vals.length) return field.placeholder || field.label || 'Выберите значение';
      /* выбран один — его подпись, несколько — «Выбрано: N» (как в чипсах ДС) */
      if (vals.length > 1) return 'Выбрано: ' + vals.length;
      for (var i = 0; i < opts.length; i++) if (opts[i].value === String(vals[0])) return opts[i].label;
      return String(vals[0]);
    }
    var opts2 = optionsOf(field);
    for (var j = 0; j < opts2.length; j++) if (opts2[j].value === String(value)) return opts2[j].label;
    return value !== undefined && value !== null && String(value) !== '' ? String(value) : (field.placeholder || field.label || 'Выберите значение');
  }

  function fieldHtml(field, value, cfg) {
    var id = String(field.id);
    var clearable = !!(cfg && cfg.clearable);
    var selectAll = !!(cfg && cfg.selectAll && isMulti(field));
    var type = isMulti(field) ? 'multiselect' : (field.type || 'select');
    if (type === 'input' || type === 'text') {
      var inpVal = value === undefined || value === null ? '' : String(value);
      var phInput = field.placeholder || field.label || '';
      return '<div class="fp__field" data-fp-field-wrap="' + esc(id) + '">' +
        '<div class="ds-input ds-input--m ' + (inpVal ? 'ds-input--populated' : 'ds-input--empty') + '">' +
          '<div class="ds-input__frame"><div class="ds-input__content">' +
            '<label class="ds-input__label" for="fp-in-' + esc(id) + '">' + esc(field.label || '') + '</label>' +
            '<input class="ds-input__field" id="fp-in-' + esc(id) + '" type="text" data-fp-input="' + esc(id) + '" value="' + esc(inpVal) + '"' +
              (phInput ? ' placeholder="' + esc(phInput) + '"' : '') +
              ' aria-label="' + esc(field.label || id) + '" autocomplete="off">' +
          '</div></div>' +
        '</div>' +
      '</div>';
    }
    var filled = isFilled(value);
    var opts = optionsOf(field);
    var listHtml = '';
    if (selectAll) {
      var allOn = isMulti(field) && Object.prototype.toString.call(value) === '[object Array]' && opts.length > 0 && opts.every(function (o) { return value.indexOf(o.value) !== -1; });
      listHtml += '<div class="ds-select-item fp__opt-all" role="option" tabindex="-1" data-fp-all="' + esc(id) + '" aria-selected="' + (allOn ? 'true' : 'false') + '">' +
        '<span class="ds-select-item__element-left"><label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox" tabindex="-1"' + (allOn ? ' checked' : '') + '><span class="ds-checkbox__box"></span></label></span>' +
        '<span class="ds-select-item__label">Все</span></div>' +
        '<div class="ds-divider"></div>';
    }
    for (var i = 0; i < opts.length; i++) {
      var o = opts[i];
      var selected = isMulti(field) ? (Object.prototype.toString.call(value) === '[object Array]' && value.indexOf(o.value) !== -1) : String(value) === o.value;
      if (isMulti(field)) {
        listHtml += '<div class="ds-select-item ds-select-item--false" role="option" tabindex="-1" data-fp-option="' + esc(o.value) + '" data-fp-multi="true" aria-selected="' + (selected ? 'true' : 'false') + '">' +
          '<span class="ds-select-item__element-left"><label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox" tabindex="-1"' + (selected ? ' checked' : '') + '><span class="ds-checkbox__box"></span></label></span>' +
          '<span class="ds-select-item__label">' + esc(o.label) + '</span></div>';
      } else {
        listHtml += '<div class="ds-select-item ds-select-item--' + (selected ? 'true' : 'false') + '" role="option" tabindex="-1" data-fp-option="' + esc(o.value) + '" aria-selected="' + (selected ? 'true' : 'false') + '">' +
          '<span class="ds-select-item__label">' + esc(o.label) + '</span></div>';
      }
    }
    return '<div class="fp__field" data-fp-field-wrap="' + esc(id) + '">' +
      '<div class="fp__anchor">' +
        '<div class="ds-select-form ds-select-form--m ' + (filled ? 'ds-select-form--populated' : 'ds-select-form--empty') + '" role="combobox" tabindex="0" aria-haspopup="listbox" aria-expanded="false" aria-label="' + esc(field.label || id) + '" data-fp-select="' + esc(id) + '">' +
          '<div class="ds-input ds-input--m ' + (filled ? 'ds-input--populated' : 'ds-input--empty') + '">' +
            '<div class="ds-input__frame"><div class="ds-input__content">' +
              '<span class="ds-input__label" data-fp-label>' + esc(field.label || '') + '</span>' +
              '<span class="ds-input__field" data-fp-value>' + esc(fieldDisplay(field, value)) + '</span>' +
            '</div>' +
            (clearable
              ? '<span class="ds-input__icon ds-icon-group">' +
                  '<span class="ds-icon-group__icon" role="button" tabindex="0" data-fp-clear="' + esc(id) + '" aria-label="Сбросить фильтр «' + esc(field.label || id) + '»"' + (filled ? '' : ' hidden') + '>' +
                    '<span class="ds-icon-size ds-icon-size--5x ds-icon-size--state"><span class="material-icons" aria-hidden="true">close</span></span>' +
                  '</span>' +
                  '<span class="ds-icon-group__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" data-fp-arrow aria-hidden="true">arrow_drop_down</span></span></span>' +
                '</span>'
              : '<span class="ds-input__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" data-fp-arrow aria-hidden="true">arrow_drop_down</span></span></span>') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ds-select-container" role="listbox" aria-label="' + esc(field.label || id) + '" data-fp-list="' + esc(id) + '"' + (isMulti(field) ? ' aria-multiselectable="true"' : '') + ' hidden>' + listHtml + '</div>' +
      '</div>' +
    '</div>';
  }

  function bodyHtml(cfg, draft) {
    var fieldsHtml = '';
    for (var i = 0; i < cfg.fields.length; i++) fieldsHtml += fieldHtml(cfg.fields[i], draft[cfg.fields[i].id], cfg);
    var resetHtml = cfg.actions.reset !== false
      ? '<div class="fp__reset-row"><button type="button" class="ds-btn ds-btn--s ds-btn--neutral ds-btn--text fp__reset" data-fp-reset>' +
          '<span class="ds-btn__label">' + esc(cfg.labels.reset) + '</span>' +
          '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">close</span></span></span>' +
        '</button></div>'
      : '';
    return '<div class="fp" data-fp-root>' +
      '<div class="fp__fields" data-fp-fields>' + fieldsHtml + '</div>' +
      resetHtml +
    '</div>';
  }
  function footerHtml(cfg) {
    if (cfg.actions.cancel === false && cfg.actions.apply === false) return '';
    return '<div class="fp__footer">' +
      (cfg.actions.cancel !== false ? '<button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined" data-fp-cancel><span class="ds-btn__label">' + esc(cfg.labels.cancel) + '</span></button>' : '') +
      (cfg.actions.apply !== false ? '<button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" data-fp-apply><span class="ds-btn__label">' + esc(cfg.labels.apply) + '</span></button>' : '') +
    '</div>';
  }

  function anyDraft(host) {
    var st = host.__fpState;
    if (!st) return false;
    for (var i = 0; i < host.__fpConfig.fields.length; i++) {
      var f = host.__fpConfig.fields[i];
      if (isFilled(st.draft[f.id])) return true;
    }
    return false;
  }
  function syncReset(host) {
    var btn = host.querySelector('[data-fp-reset]');
    var cfg = host.__fpConfig || {};
    if (btn) btn.hidden = !(cfg.resetAlwaysVisible === true || anyDraft(host));
  }
  function syncField(host, field) {
    var id = String(field.id);
    var st = host.__fpState;
    var wrap = host.querySelector('[data-fp-field-wrap="' + id + '"]');
    if (!wrap) return;
    var value = st.draft[id];
    if (isMulti(field) || field.type === 'select' || field.type === 'multiselect' || !field.type) {
      var filled = isFilled(value);
      var display = wrap.querySelector('[data-fp-value]');
      if (display) display.textContent = fieldDisplay(field, value);
      var label = wrap.querySelector('[data-fp-label]');
      if (label) label.hidden = false;
      var form = wrap.querySelector('[data-fp-select]');
      if (form) {
        form.classList.toggle('ds-select-form--populated', filled);
        form.classList.toggle('ds-select-form--empty', !filled);
        var input = form.querySelector('.ds-input');
        if (input) {
          input.classList.toggle('ds-input--populated', filled);
          input.classList.toggle('ds-input--empty', !filled);
        }
        var clearBtn = wrap.querySelector('[data-fp-clear]');
        if (clearBtn) clearBtn.hidden = !filled;
      }
      if (isMulti(field)) {
        var opts = toList(wrap.querySelectorAll('[data-fp-option]'));
        var pickedCount = 0;
        for (var i = 0; i < opts.length; i++) {
          var on = Object.prototype.toString.call(value) === '[object Array]' && value.indexOf(opts[i].getAttribute('data-fp-option')) !== -1;
          if (on) pickedCount++;
          opts[i].setAttribute('aria-selected', on ? 'true' : 'false');
          var cb = opts[i].querySelector('.ds-checkbox__input');
          if (cb) cb.checked = on;
        }
        var allBox = wrap.querySelector('[data-fp-all] .ds-checkbox__input');
        if (allBox) {
          allBox.checked = opts.length > 0 && pickedCount === opts.length;
          allBox.indeterminate = pickedCount > 0 && pickedCount < opts.length;
        }
      } else {
        var opts2 = toList(wrap.querySelectorAll('[data-fp-option]'));
        for (var j = 0; j < opts2.length; j++) {
          var on2 = String(value) === opts2[j].getAttribute('data-fp-option');
          opts2[j].setAttribute('aria-selected', on2 ? 'true' : 'false');
          opts2[j].classList.toggle('ds-select-item--true', on2);
          opts2[j].classList.toggle('ds-select-item--false', !on2);
        }
      }
    } else {
      var inputEl = wrap.querySelector('[data-fp-input]');
      if (inputEl && inputEl.value !== String(value === undefined || value === null ? '' : value)) inputEl.value = String(value === undefined || value === null ? '' : value);
      var inpWrap = wrap.querySelector('.ds-input');
      if (inpWrap) {
        var inpFilled = isFilled(value);
        inpWrap.classList.toggle('ds-input--populated', inpFilled);
        inpWrap.classList.toggle('ds-input--empty', !inpFilled);
        var inpLbl = inpWrap.querySelector('.ds-input__label');
        if (inpLbl) inpLbl.hidden = false;
      }
    }
  }
  function redraw(host) {
    var cfg = host.__fpConfig;
    var body = host.querySelector('[data-rp-slot="body"]');
    var footer = host.querySelector('[data-rp-slot="footer"]');
    if (body) body.innerHTML = bodyHtml(cfg, host.__fpState.draft);
    if (footer) footer.innerHTML = footerHtml(cfg);
    syncReset(host);
  }
  function closeLists(host, exceptId) {
    var lists = toList(host.querySelectorAll('[data-fp-list]'));
    for (var i = 0; i < lists.length; i++) {
      var id = lists[i].getAttribute('data-fp-list');
      if (exceptId && id === exceptId) continue;
      if (!lists[i].hidden) {
        lists[i].hidden = true;
        var form = host.querySelector('[data-fp-select="' + id + '"]');
        if (form) {
          form.setAttribute('aria-expanded', 'false');
          var arrow = form.querySelector('[data-fp-arrow]');
          if (arrow) arrow.textContent = 'arrow_drop_down';
        }
      }
    }
  }

  function render(host, config, slots) {
    if (!host) return null;
    var RP = window.RightPanel;
    if (!RP || typeof RP.render !== 'function') return null;
    var cfg = normalizeConfig(config);
    var values = cfg.values || {};
    host.__fpCommitted = clone(values);
    host.__fpState = { draft: draftFromValues(cfg, values) };
    host.__fpConfig = cfg;
    host.setAttribute('data-fp-rendered', '1');
    var rpCfg = {
      title: cfg.title, ariaLabel: cfg.ariaLabel, width: cfg.width, open: !!cfg.open, fixed: !!cfg.fixed,
      closeOnEsc: cfg.closeOnEsc !== false, closeOnBackdrop: cfg.closeOnBackdrop !== false,
      parts: { close: cfg.parts.close !== false, footer: cfg.parts.footer !== false },
      hooks: {}
    };
    RP.render(host, rpCfg, {
      body: bodyHtml(cfg, host.__fpState.draft),
      footer: footerHtml(cfg)
    });
    bindHost(host);
    syncReset(host);
    emit(host, 'filter-panel-rendered', { blockId: host.getAttribute('data-ds-block') || BASE_ID, config: cfg });
    if (cfg.open) emit(host, 'filter-panel-open', { blockId: host.getAttribute('data-ds-block') || BASE_ID });
    return cfg;
  }
  function update(host, config, slots) { return render(host, config, slots); }

  function bindHost(host) {
    if (host.__fpBound) return;
    host.__fpBound = true;
    host.addEventListener('right-panel-close', function (e) {
      var d = e.detail || {};
      if (host.__fpState) host.__fpState.draft = draftFromValues(host.__fpConfig, host.__fpCommitted);
      emit(host, 'filter-panel-close', { reason: d.reason || 'close', blockId: host.getAttribute('data-ds-block') || BASE_ID });
    });
  }

  function open(host) {
    if (!host || !host.__fpConfig) return;
    host.__fpState.draft = draftFromValues(host.__fpConfig, host.__fpCommitted);
    redraw(host);
    if (window.RightPanel) window.RightPanel.open(host);
    emit(host, 'filter-panel-open', { blockId: host.getAttribute('data-ds-block') || BASE_ID });
  }
  function close(host, reason) {
    if (!host) return;
    if (window.RightPanel) window.RightPanel.close(host, reason || 'close');
  }
  function isOpen(host) { return !!(host && !host.hidden); }
  function getValues(host) { return host && host.__fpCommitted ? clone(host.__fpCommitted) : {}; }
  function getDraft(host) { return host && host.__fpState ? clone(host.__fpState.draft) : {}; }
  function setValues(host, values) {
    if (!host || !host.__fpConfig) return null;
    host.__fpCommitted = values && typeof values === 'object' ? clone(values) : {};
    host.__fpConfig.values = clone(host.__fpCommitted);
    host.__fpState.draft = draftFromValues(host.__fpConfig, host.__fpCommitted);
    redraw(host);
    return clone(host.__fpCommitted);
  }
  function reset(host) {
    if (!host || !host.__fpConfig) return null;
    var cfg = host.__fpConfig;
    var draft = {};
    for (var i = 0; i < cfg.fields.length; i++) draft[cfg.fields[i].id] = emptyValue(cfg.fields[i]);
    host.__fpState.draft = draft;
    redraw(host);
    emit(host, 'filter-panel-reset', { blockId: host.getAttribute('data-ds-block') || BASE_ID });
    var hooks = cfg.hooks;
    if (hooks && typeof hooks.onReset === 'function') { try { hooks.onReset({ values: valuesForEmit(draft) }, host); } catch (e) { /* hook */ } }
    return valuesForEmit(draft);
  }
  function getConfig(host) { return host && host.__fpConfig ? clone(host.__fpConfig) : null; }

  function emit(host, name, detail) {
    return window.DSBlockUtil.emit(host, name, detail, host.getAttribute('data-ds-block') || BASE_ID);
  }
  function emitChange(host, field, value) {
    var cfg = host.__fpConfig;
    var detail = { id: String(field.id), value: clone(value), values: valuesForEmit(host.__fpState.draft), blockId: host.getAttribute('data-ds-block') || BASE_ID };
    emit(host, 'filter-panel-change', detail);
    var hooks = cfg.hooks;
    if (hooks && typeof hooks.onChange === 'function') { try { hooks.onChange(detail, host); } catch (e) { /* hook */ } }
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('.rp[data-fp-rendered]');
      if (!host || !host.__fpConfig) return;
      var cfg = host.__fpConfig;
      if (t.closest('[data-fp-reset]')) { e.preventDefault(); reset(host); return; }
      if (t.closest('[data-fp-cancel]')) {
        e.preventDefault();
        host.__fpState.draft = draftFromValues(cfg, host.__fpCommitted);
        emit(host, 'filter-panel-cancel', { blockId: host.getAttribute('data-ds-block') || BASE_ID });
        var hk = cfg.hooks;
        if (hk && typeof hk.onCancel === 'function') { try { hk.onCancel({}, host); } catch (er) { /* hook */ } }
        close(host, 'cancel');
        return;
      }
      if (t.closest('[data-fp-apply]')) {
        e.preventDefault();
        host.__fpCommitted = valuesForEmit(host.__fpState.draft);
        cfg.values = clone(host.__fpCommitted);
        var detail = { values: clone(host.__fpCommitted), blockId: host.getAttribute('data-ds-block') || BASE_ID };
        emit(host, 'filter-panel-apply', detail);
        var hooks = cfg.hooks;
        if (hooks && typeof hooks.onApply === 'function') { try { hooks.onApply(detail, host); } catch (er) { /* hook */ } }
        if (cfg.closeOnApply !== false) close(host, 'apply');
        return;
      }
      var clr = t.closest('[data-fp-clear]');
      if (clr && host.contains(clr)) {
        e.preventDefault();
        e.stopPropagation();
        var cid = clr.getAttribute('data-fp-clear');
        var cfield = null;
        for (var ci = 0; ci < cfg.fields.length; ci++) if (String(cfg.fields[ci].id) === String(cid)) cfield = cfg.fields[ci];
        if (!cfield) return;
        host.__fpState.draft[cid] = emptyValue(cfield);
        syncField(host, cfield);
        syncReset(host);
        emitChange(host, cfield, host.__fpState.draft[cid]);
        var cform = host.querySelector('[data-fp-select="' + cid + '"]');
        if (cform) { try { cform.focus(); } catch (er) { /* focus */ } }
        return;
      }
      var allItem = t.closest('[data-fp-all]');
      if (allItem && host.contains(allItem)) {
        var alist = allItem.closest('[data-fp-list]');
        var aid = alist ? alist.getAttribute('data-fp-list') : null;
        var afield = null;
        for (var ai2 = 0; ai2 < cfg.fields.length; ai2++) if (String(cfg.fields[ai2].id) === String(aid)) afield = cfg.fields[ai2];
        if (!afield) return;
        var aopts = toList(alist.querySelectorAll('[data-fp-option]'));
        var allVals = [];
        for (var ao = 0; ao < aopts.length; ao++) allVals.push(aopts[ao].getAttribute('data-fp-option'));
        var curVals = Object.prototype.toString.call(host.__fpState.draft[aid]) === '[object Array]' ? host.__fpState.draft[aid] : [];
        var allOn = allVals.length > 0 && allVals.every(function (v) { return curVals.indexOf(v) !== -1; });
        host.__fpState.draft[aid] = allOn ? [] : allVals;
        syncField(host, afield);
        syncReset(host);
        emitChange(host, afield, host.__fpState.draft[aid]);
        return;
      }
      var form = t.closest('[data-fp-select]');
      if (form && host.contains(form)) {
        var sid = form.getAttribute('data-fp-select');
        var list = host.querySelector('[data-fp-list="' + sid + '"]');
        if (list) {
          var willOpen = list.hidden;
          closeLists(host, willOpen ? sid : null);
          list.hidden = !willOpen;
          form.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
          var arrow = form.querySelector('[data-fp-arrow]');
          if (arrow) arrow.textContent = willOpen ? 'arrow_drop_up' : 'arrow_drop_down';
        }
        return;
      }
      var opt = t.closest('[data-fp-option]');
      if (opt && host.contains(opt)) {
        var list2 = opt.closest('[data-fp-list]');
        var fid = list2 ? list2.getAttribute('data-fp-list') : null;
        var field = null;
        for (var i = 0; i < cfg.fields.length; i++) if (String(cfg.fields[i].id) === String(fid)) field = cfg.fields[i];
        if (!field) return;
        var val = opt.getAttribute('data-fp-option');
        if (isMulti(field)) {
          var arr = Object.prototype.toString.call(host.__fpState.draft[fid]) === '[object Array]' ? host.__fpState.draft[fid] : [];
          var ix = arr.indexOf(val);
          if (ix === -1) arr.push(val); else arr.splice(ix, 1);
          host.__fpState.draft[fid] = arr;
          syncField(host, field);
        } else {
          host.__fpState.draft[fid] = val;
          syncField(host, field);
          closeLists(host, null);
        }
        syncReset(host);
        emitChange(host, field, host.__fpState.draft[fid]);
        return;
      }
      if (!t.closest('[data-fp-list]')) closeLists(host, null);
    });
    document.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var inp = t.closest('[data-fp-input]');
      if (!inp) return;
      var host = inp.closest('.rp[data-fp-rendered]');
      if (!host || !host.__fpConfig) return;
      var fid = inp.getAttribute('data-fp-input');
      host.__fpState.draft[fid] = inp.value;
      var field = null;
      var cfg = host.__fpConfig;
      for (var i = 0; i < cfg.fields.length; i++) if (String(cfg.fields[i].id) === String(fid)) field = cfg.fields[i];
      if (field) syncField(host, field);
      syncReset(host);
      if (field) emitChange(host, field, inp.value);
    });
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var form = t.closest('[data-fp-select]');
      if (!form) return;
      var host = form.closest('.rp[data-fp-rendered]');
      var sid = form.getAttribute('data-fp-select');
      var list = host ? host.querySelector('[data-fp-list="' + sid + '"]') : null;
      var isOpen = !!(list && !list.hidden);
      var opts = list ? toList(list.querySelectorAll('[data-fp-option]')) : [];
      function activeIndex() {
        for (var i = 0; i < opts.length; i++) if (opts[i].classList.contains('fp__opt--active')) return i;
        return -1;
      }
      function setActive(idx) {
        for (var i = 0; i < opts.length; i++) opts[i].classList.toggle('fp__opt--active', i === idx);
        if (opts[idx] && opts[idx].scrollIntoView) { try { opts[idx].scrollIntoView({ block: 'nearest' }); } catch (er) { /* scroll */ } }
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        if (!isOpen) {
          form.click();
          list = host ? host.querySelector('[data-fp-list="' + sid + '"]') : list;
          opts = list ? toList(list.querySelectorAll('[data-fp-option]')) : [];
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
        if (isOpen) { closeLists(host, null); form.focus(); return; }
        form.click(); form.focus();
      }
    });
    /* подпись поля Select показывается только когда поле в фокусе, открыто или заполнено */
    document.addEventListener('focusin', function (e) {
      var f = e.target && e.target.closest ? e.target.closest('[data-fp-select]') : null;
      if (f) f.classList.add('is-focused');
    });
    document.addEventListener('focusout', function (e) {
      var f = e.target && e.target.closest ? e.target.closest('[data-fp-select]') : null;
      if (f) f.classList.remove('is-focused');
    });
  }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-fp-config');
    if (raw) { try { var parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') cfg = merge(cfg, parsed); } catch (e) { /* дефолты */ } }
    var fieldsRaw = host.getAttribute('data-fp-fields');
    if (fieldsRaw) { try { var fields = JSON.parse(fieldsRaw); if (Object.prototype.toString.call(fields) === '[object Array]') cfg.fields = fields; } catch (e) { /* дефолты */ } }
    var valsRaw = host.getAttribute('data-fp-values');
    if (valsRaw) { try { var vals = JSON.parse(valsRaw); if (vals && typeof vals === 'object') cfg.values = vals; } catch (e) { /* дефолты */ } }
    if (host.hasAttribute('data-fp-title')) cfg.title = host.getAttribute('data-fp-title');
    if (host.hasAttribute('data-fp-width')) cfg.width = host.getAttribute('data-fp-width');
    if (host.hasAttribute('data-fp-open')) cfg.open = true;
    if (host.hasAttribute('data-fp-fixed')) cfg.fixed = true;
    if (host.hasAttribute('data-fp-reset')) cfg.actions = merge(cfg.actions || {}, { reset: !(String(host.getAttribute('data-fp-reset')) === 'off' || String(host.getAttribute('data-fp-reset')) === 'false') });
    return normalizeConfig(cfg);
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-fp-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-fp-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], readHostConfig(list[i]));
  }

  function init() { bind(); mountHosts(document); }

  window.FilterPanel = {
    __impl: IMPL,
    id: BASE_ID,
    render: render,
    mount: render,
    update: update,
    open: open,
    close: close,
    isOpen: isOpen,
    getValues: getValues,
    getDraft: getDraft,
    setValues: setValues,
    reset: reset,
    getConfig: getConfig
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
