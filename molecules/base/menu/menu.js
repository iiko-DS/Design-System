/* menu — базовая молекула DSBlocks: всплывающее меню на Menu container ДС.
   Единственный источник HTML, CSS и поведения: molecules/base/menu/.
   Контракт (docs/blocks-architecture.md, раздел 12):
     • разметку строит Menu.render(host, config) / mount / update;
     • страница задаёт пустой хост [data-ds-block="molecules.base.menu"] и открывает
       Menu.open(host, anchor, config) с данными меню (items);
     • закрытие — выбор пункта, клик снаружи, Esc, прокрутка, resize (настройки closeOn*).
   Режимы: список действий; чек-лист (checkable) с поиском, «Выбрать все», группами, перетаскиванием
   (reorderable) и футером «Сбросить / Применить» (applyDisabled — пока не изменили).
   Публичный API: window.Menu
     render/mount/update(host, config), open(host, anchor, config), close(host, reason), isOpen(host),
     setItems(host, items), setQuery(host, query), getValue(host), getOrder(host), getConfig(host),
     closeAll(except).
   События (bubbles): menu-open {blockId}, menu-close {reason,blockId},
                       menu-select {key,label,item,blockId},
                       menu-change {value,order,blockId},
                       menu-apply {value,order,items,blockId}, menu-reset {value,order,blockId}. */
(function () {
  'use strict';

  if (window.Menu && window.Menu.__impl === 'menu') return;

  var IMPL = 'menu';
  var BASE_ID = 'molecules.base.menu';
  var hasOwn = Object.prototype.hasOwnProperty;
  var U = window.DSBlockUtil;
  if (!U) throw new Error('menu: DSBlockUtil не загружен');
  var esc = U.esc, clone = U.clone, merge = U.merge, toList = U.toList, isEl = U.isEl;

  function baseConfig() { return U.config(BASE_ID); }
  function normSearch(v) { return String(v === null || v === undefined ? '' : v).toLowerCase().replace(/ё/g, 'е'); }
  function normItems(list) {
    var out = [];
    if (Object.prototype.toString.call(list) !== '[object Array]') return out;
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (o === null || o === undefined) continue;
      if (typeof o !== 'object') o = { key: String(o), label: String(o) };
      var key = o.key !== undefined ? o.key : (o.id !== undefined ? o.id : i);
      var label = o.label !== undefined ? o.label : (o.title !== undefined ? o.title : key);
      var disabled = o.disabled === true;
      out.push({
        key: String(key),
        label: String(label),
        /* нижний лейбл пункта (Menu item / label-down, caption 12): пояснение под названием */
        hint: o.hint === undefined || o.hint === null ? '' : String(o.hint),
        group: o.group === undefined || o.group === null ? '' : String(o.group),
        checked: disabled ? true : o.checked === true,
        disabled: disabled,
        icon: o.icon || null
      });
    }
    return out;
  }
  function strList(v) {
    if (Object.prototype.toString.call(v) !== '[object Array]') return null;
    var out = [];
    for (var i = 0; i < v.length; i++) out.push(String(v[i]));
    return out;
  }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    cfg.items = normItems(cfg.items);
    cfg.title = cfg.title === null || cfg.title === undefined ? '' : String(cfg.title);
    cfg.ariaLabel = cfg.ariaLabel === null || cfg.ariaLabel === undefined || cfg.ariaLabel === '' ? 'Меню' : String(cfg.ariaLabel);
    cfg.width = cfg.width || '240px';
    cfg.align = cfg.align === 'end' ? 'end' : 'start';
    cfg.gap = cfg.gap === undefined || cfg.gap === null ? 4 : Number(cfg.gap) || 0;
    cfg.zIndex = cfg.zIndex === undefined || cfg.zIndex === null ? 440 : Number(cfg.zIndex) || 440;
    cfg.checkable = !!cfg.checkable;
    cfg.reorderable = !!cfg.reorderable;
    cfg.markChecked = !!cfg.markChecked;
    cfg.groupDividers = !!cfg.groupDividers;
    cfg.search = !!cfg.search;
    cfg.searchPick = !!cfg.searchPick;
    cfg.keyboardNav = !!cfg.keyboardNav || cfg.searchPick;
    cfg.selectAll = !!cfg.selectAll;
    cfg.searchPlaceholder = cfg.searchPlaceholder || 'Поиск';
    cfg.emptyText = cfg.emptyText || 'Ничего не найдено';
    if (!cfg.labels || typeof cfg.labels !== 'object') cfg.labels = {};
    if (!cfg.labels.selectAll) cfg.labels.selectAll = 'Выбрать все';
    if (!cfg.labels.reset) cfg.labels.reset = 'Сбросить';
    if (!cfg.labels.apply) cfg.labels.apply = 'Применить';
    if (!cfg.labels.drag) cfg.labels.drag = 'Перетащить';
    if (!cfg.labels.dragItem) cfg.labels.dragItem = 'Перетащить «{label}»';
    if (cfg.footer && typeof cfg.footer === 'object') {
      cfg.footer = merge({ reset: cfg.labels.reset, apply: cfg.labels.apply, resetStyle: 'neutral-outlined', applyStyle: 'accent-filled' }, cfg.footer);
    } else cfg.footer = null;
    if (cfg.defaults && typeof cfg.defaults === 'object') {
      cfg.defaults = { value: strList(cfg.defaults.value), order: strList(cfg.defaults.order) };
    } else cfg.defaults = null;
    cfg.parts = merge({ title: !!cfg.title, search: cfg.search, selectAll: cfg.selectAll, footer: !!cfg.footer, scrollbar: false }, cfg.parts || {});
    cfg.requireOne = !!cfg.requireOne;
    cfg.closeOnApply = cfg.closeOnApply !== false;
    cfg.closeOnSelect = cfg.closeOnSelect !== false;
    cfg.closeOnReset = cfg.closeOnReset === true;
    cfg.closeOnEsc = cfg.closeOnEsc !== false;
    cfg.closeOnOutside = cfg.closeOnOutside !== false;
    cfg.closeOnScroll = cfg.closeOnScroll === true;
    cfg.open = !!cfg.open;
    return cfg;
  }

  function blockId(host) { return host.getAttribute('data-ds-block') || BASE_ID; }
  function emit(host, name, detail) { return U.emit(host, name, detail || {}, blockId(host)); }
  function rootOf(host) { return host ? host.querySelector('[data-mn-root]') : null; }
  function listOf(host) { return host ? host.querySelector('[data-mn-list]') : null; }
  function itemByKey(host, key) {
    var items = host && host.__mnItems ? host.__mnItems : [];
    for (var i = 0; i < items.length; i++) if (items[i].key === key) return items[i];
    return null;
  }
  function btnClass(style) {
    var p = String(style || 'neutral-outlined').split('-');
    return 'ds-btn ds-btn--s ds-btn--' + (p[0] || 'neutral') + ' ds-btn--' + (p[1] || 'outlined');
  }
  function dragText(host, item) {
    var tpl = host.__mnConfig.labels.dragItem || 'Перетащить «{label}»';
    return tpl.replace('{label}', item.label);
  }

  function template(cfg) {
    var html = '<div class="mn ds-menu-container' + (cfg.parts.scrollbar ? ' mn--custom-scroll' : '') + '" data-mn-root role="menu" aria-label="' + esc(cfg.ariaLabel) + '" hidden>';
    if (cfg.parts.title) html += '<div class="ds-menu-container__title" data-mn-title></div>';
    if (cfg.parts.search) {
      html += '<div class="ds-menu-container__search mn__search">' +
        '<div class="ds-search ds-search--s mn__search-box">' +
          '<span class="ds-search__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">search</span></span></span>' +
          '<input class="ds-search__label mn__search-input" type="text" data-mn-search placeholder="' + esc(cfg.searchPlaceholder) + '" aria-label="' + esc(cfg.ariaLabel + ': ' + cfg.searchPlaceholder) + '" autocomplete="off">' +
        '</div>' +
      '</div>';
    }
    if (cfg.parts.selectAll) {
      html += '<div class="ds-menu-item mn__all" data-mn-all role="menuitemcheckbox" aria-checked="false"' + (cfg.keyboardNav ? ' tabindex="0"' : '') + '>' +
        '<span class="ds-menu-item__checkbox"><label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox" tabindex="-1" data-mn-all-input><span class="ds-checkbox__box"></span></label></span>' +
        '<span class="ds-menu-item__label">' + esc(cfg.labels.selectAll) + '</span>' +
      '</div>' +
      '<div class="ds-divider" data-mn-all-divider></div>';
    }
    html += '<div class="mn__row">' +
      '<div class="ds-menu-container__content mn__list" data-mn-list></div>' +
      (cfg.parts.scrollbar ? '<div class="ds-scroll ds-scroll--v mn__scroll" aria-hidden="true" hidden><div class="ds-scroll__background"><div class="ds-scroll__knob"></div></div></div>' : '') +
    '</div>';
    if (cfg.parts.footer) {
      html += '<div class="ds-divider"></div>' +
        '<div class="ds-menu-container__button-group mn__buttons">' +
          (cfg.footer.reset !== false ? '<button type="button" class="' + btnClass(cfg.footer.resetStyle) + '" data-mn-reset><span class="ds-btn__label">' + esc(cfg.footer.reset) + '</span></button>' : '') +
          (cfg.footer.apply !== false ? '<button type="button" class="' + btnClass(cfg.footer.applyStyle) + '" data-mn-apply><span class="ds-btn__label">' + esc(cfg.footer.apply) + '</span></button>' : '') +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function checkedKeys(host) {
    var d = host.__mnDraft;
    var out = [];
    for (var i = 0; i < d.order.length; i++) if (d.checked[d.order[i]]) out.push(d.order[i]);
    return out;
  }
  function visibleItems(host) {
    var d = host.__mnDraft;
    var q = normSearch(host.__mnQuery || '').trim();
    var out = [];
    for (var i = 0; i < d.order.length; i++) {
      var it = itemByKey(host, d.order[i]);
      if (!it) continue;
      if (q && normSearch(it.label).indexOf(q) === -1 && normSearch(it.key).indexOf(q) === -1) continue;
      out.push(it);
    }
    return out;
  }
  function structureDirty(host) {
    var d = host.__mnDraft, ini = host.__mnInitial;
    if (!ini) return false;
    for (var k in d.checked) if (hasOwn.call(d.checked, k) && !!d.checked[k] !== !!ini.checked[k]) return true;
    if (d.order.length !== ini.order.length) return true;
    for (var i = 0; i < d.order.length; i++) if (d.order[i] !== ini.order[i]) return true;
    return false;
  }
  function isDirty(host) { return !!(host.__mnForceDirty || structureDirty(host)); }

  function rowHtml(host, it) {
    var cfg = host.__mnConfig;
    if (!cfg.checkable) {
      var ico = it.icon ? '<span class="ds-menu-item__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">' + esc(it.icon) + '</span></span></span>' : '';
      var lblHtml = it.hint
        ? '<span class="ds-menu-item__content"><span class="ds-menu-item__text">' + esc(it.label) + '</span>' +
          '<span class="ds-menu-item__label-down">' + esc(it.hint) + '</span></span>'
        : '<span class="ds-menu-item__label">' + esc(it.label) + '</span>';
      return '<div class="ds-menu-item' + (it.disabled ? ' ds-menu-item--disabled' : '') + '" role="menuitem" tabindex="-1" data-mn-key="' + esc(it.key) + '"' + (it.disabled ? ' aria-disabled="true"' : '') + '>' +
        ico + lblHtml + '</div>';
    }
    /* режим поиска с мгновенным выбором: чекбоксы скрыты, пункт — menuitem, клик выбирает значение */
    var pickMode = !!(cfg.searchPick && String(host.__mnQuery || '').trim());
    var checked = !!host.__mnDraft.checked[it.key];
    var cls = 'ds-menu-item mn__opt' + (!pickMode && cfg.markChecked && checked ? ' ds-menu-item--checked' : '') + (it.disabled ? ' ds-menu-item--disabled' : '');
    var kb = cfg.keyboardNav ? ' tabindex="0"' : '';
    var html = '<div class="' + cls + '" role="' + (pickMode ? 'menuitem' : 'menuitemcheckbox') + '"' +
      (pickMode ? '' : ' aria-checked="' + (checked ? 'true' : 'false') + '"') +
      ' data-mn-key="' + esc(it.key) + '"' + kb + (it.disabled ? ' aria-disabled="true"' : '') + '>' +
      '<span class="ds-menu-item__element-left"><span class="ds-menu-item__checkbox"' + (pickMode ? ' hidden' : '') + '><label class="ds-checkbox' + (it.disabled ? ' ds-checkbox--disabled' : '') + '">' +
        '<input class="ds-checkbox__input" type="checkbox" tabindex="-1"' + (checked ? ' checked' : '') + (it.disabled ? ' disabled' : '') + '>' +
        '<span class="ds-checkbox__box"></span></label></span></span>' +
      '<span class="ds-menu-item__label">' + esc(it.label) + '</span>';
    if (cfg.reorderable && !it.disabled) {
      html += '<span class="ds-menu-item__element-right">' +
        '<button type="button" class="ds-btn-icon ds-btn-icon--xs ds-btn-icon--neutral ds-btn-icon--text" data-mn-drag="' + esc(it.key) + '" title="' + esc(cfg.labels.drag) + '" aria-label="' + esc(dragText(host, it)) + '">' +
          '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">drag_indicator</span></span></span>' +
        '</button></span>';
    }
    return html + '</div>';
  }

  function listHtml(host) {
    var cfg = host.__mnConfig;
    var vis = visibleItems(host);
    var q = normSearch(host.__mnQuery || '').trim();
    if (!vis.length) {
      return q ? '<div class="ds-menu-item mn__empty" role="presentation"><span class="ds-menu-item__label">' + esc(cfg.emptyText) + '</span></div>' : '';
    }
    var html = '';
    var prevGroup = null;
    for (var i = 0; i < vis.length; i++) {
      var it = vis[i];
      if (cfg.groupDividers && i > 0 && it.group !== prevGroup) html += '<div class="ds-divider" data-mn-group-divider></div>';
      html += rowHtml(host, it);
      prevGroup = it.group;
    }
    return html;
  }

  function sync(host) {
    var cfg = host.__mnConfig;
    var root = rootOf(host);
    if (!cfg || !root) return;
    var listEl = listOf(host);
    if (listEl) listEl.innerHTML = listHtml(host);
    var q = normSearch(host.__mnQuery || '').trim();
    var allRow = root.querySelector('[data-mn-all]');
    if (allRow) {
      allRow.hidden = !!q;
      var divider = root.querySelector('[data-mn-all-divider]');
      if (divider) divider.hidden = !!q;
      var vis = visibleItems(host);
      var n = 0;
      for (var i = 0; i < vis.length; i++) if (host.__mnDraft.checked[vis[i].key]) n++;
      var inp = root.querySelector('[data-mn-all-input]');
      if (inp) {
        inp.checked = vis.length > 0 && n === vis.length;
        inp.indeterminate = n > 0 && n < vis.length;
      }
      allRow.setAttribute('aria-checked', vis.length > 0 && n === vis.length ? 'true' : 'false');
    }
    var applyBtn = root.querySelector('[data-mn-apply]');
    if (applyBtn) {
      var disabled = !isDirty(host) || (cfg.requireOne && checkedKeys(host).length === 0);
      applyBtn.disabled = disabled;
      /* режим поиска с мгновенным выбором: «Применить» не нужна — значение применяется кликом */
      applyBtn.hidden = !!(cfg.searchPick && q);
    }
    root.hidden = !cfg.open;
    if (cfg.parts.scrollbar && host.__mnScrollSync) { try { host.__mnScrollSync(); } catch (e) { /* полоса */ } }
  }

  function position(host, anchor) {
    var cfg = host.__mnConfig;
    var root = rootOf(host);
    if (!cfg || !root || !anchor || !anchor.getBoundingClientRect) return;
    root.style.width = cfg.width;
    root.style.zIndex = String(cfg.zIndex);
    var ar = anchor.getBoundingClientRect();
    var w = root.offsetWidth || parseInt(cfg.width, 10) || 240;
    var h = root.offsetHeight || 300;
    var m = 8;
    var left, top;
    if (cfg.align === 'end') {
      left = Math.min(Math.max(m, ar.right - w), window.innerWidth - w - m);
      top = ar.bottom + cfg.gap;
      if (top + h > window.innerHeight - m) top = Math.max(m, ar.top - h - cfg.gap);
    } else {
      left = Math.min(Math.max(m, ar.left), window.innerWidth - w - m);
      top = ar.bottom + cfg.gap;
      if (top + h > window.innerHeight - m) top = Math.max(m, window.innerHeight - h - m);
    }
    root.style.left = Math.round(left) + 'px';
    root.style.top = Math.round(top) + 'px';
  }

  function resetDraft(host) {
    var items = host.__mnItems;
    var order = [], checked = {};
    for (var i = 0; i < items.length; i++) { order.push(items[i].key); checked[items[i].key] = items[i].disabled ? true : !!items[i].checked; }
    host.__mnDraft = { order: order, checked: checked };
    host.__mnInitial = { order: order.slice(), checked: clone(checked) };
  }
  function resetDraftToDefaults(host) {
    var cfg = host.__mnConfig;
    var items = host.__mnItems;
    var hasKey = {};
    for (var i = 0; i < items.length; i++) hasKey[items[i].key] = true;
    var def = cfg.defaults || { order: host.__mnInitial ? host.__mnInitial.order : null, value: null };
    var order = (def && def.order ? def.order : items.map(function (it) { return it.key; })).filter(function (k) { return hasKey[k]; });
    for (var j = 0; j < items.length; j++) if (order.indexOf(items[j].key) === -1) order.push(items[j].key);
    var value = def && def.value ? def.value : items.map(function (it) { return it.key; });
    var checked = {};
    for (var k = 0; k < items.length; k++) checked[items[k].key] = items[k].disabled ? true : value.indexOf(items[k].key) !== -1;
    host.__mnDraft.order = order;
    host.__mnDraft.checked = checked;
  }

  function build(host) {
    var cfg = host.__mnConfig;
    host.innerHTML = template(cfg);
    host.setAttribute('data-mn-rendered', '1');
    host.classList.add('mn-host');
    var root = rootOf(host);
    if (!root) return;
    root.__mnHost = host;
    root.style.width = cfg.width;
    root.style.zIndex = String(cfg.zIndex);
    root.addEventListener('click', function (e) { onRootClick(host, e); });
    root.addEventListener('change', function (e) { onRootChange(host, e); });
    root.addEventListener('keydown', function (e) { onRootKeyDown(host, e); });
    root.addEventListener('pointerdown', function (e) { onRootPointerDown(host, e); });
    var searchInput = root.querySelector('[data-mn-search]');
    if (searchInput) searchInput.addEventListener('input', function () {
      host.__mnQuery = searchInput.value || '';
      sync(host);
    });
    var titleEl = root.querySelector('[data-mn-title]');
    if (titleEl) titleEl.textContent = cfg.title;
    host.__mnScrollSync = null;
    if (cfg.parts.scrollbar && window.DSPatterns && typeof window.DSPatterns.initScroll === 'function') {
      var listEl = listOf(host), strip = root.querySelector('.mn__scroll');
      if (listEl && strip) { host.__mnScrollSync = window.DSPatterns.initScroll(listEl, strip); }
    }
    if (cfg.parts.search && window.DSPatterns && typeof window.DSPatterns.initSearchClear === 'function') {
      try { window.DSPatterns.initSearchClear(root); } catch (e) { /* крестик поиска */ }
    }
  }

  function render(host, config) {
    if (!host) return null;
    host.__mnRaw = config === undefined ? rawFromHost(host) : config;
    var cfg = normalizeConfig(host.__mnRaw);
    host.__mnConfig = cfg;
    host.__mnItems = cfg.items.slice();
    host.__mnQuery = '';
    resetDraft(host);
    build(host);
    sync(host);
    return cfg;
  }
  function mount(host, config) { return render(host, config); }
  function update(host, config) { return render(host, config); }

  /* open — открыть меню у якоря; config (необязательно) — данные меню на это открытие */
  function open(host, anchor, config) {
    if (!host) return null;
    var raw = merge(host.__mnRaw || rawFromHost(host), config || {});
    host.__mnRaw = raw;
    var cfg = normalizeConfig(raw);
    host.__mnConfig = cfg;
    host.__mnItems = cfg.items.slice();
    host.__mnQuery = '';
    host.__mnForceDirty = false;
    host.__mnAnchor = anchor && anchor.nodeType === 1 ? anchor : null;
    resetDraft(host);
    cfg.open = false;
    build(host);
    var searchInput = rootOf(host).querySelector('[data-mn-search]');
    if (searchInput) searchInput.value = '';
    cfg.open = true;
    sync(host);
    position(host, host.__mnAnchor);
    if (host.__mnAnchor) host.__mnAnchor.setAttribute('aria-expanded', 'true');
    emit(host, 'menu-open', {});
    return cfg;
  }

  function close(host, reason) {
    if (!host || !host.__mnConfig) return null;
    var cfg = host.__mnConfig;
    if (!cfg.open) return cfg;
    cfg.open = false;
    sync(host);
    var anchor = host.__mnAnchor;
    if (anchor && anchor.setAttribute && anchor.nodeType === 1) anchor.setAttribute('aria-expanded', 'false');
    host.__mnAnchor = null;
    emit(host, 'menu-close', { reason: reason || 'api' });
    return cfg;
  }
  function isOpen(host) { return !!(host && host.__mnConfig && host.__mnConfig.open); }

  function closeAll(exceptHost) {
    var list = toList(document.querySelectorAll('[data-mn-root]'));
    for (var i = 0; i < list.length; i++) {
      var h = list[i].__mnHost;
      if (h && h !== exceptHost && isOpen(h)) close(h, 'other');
    }
  }

  function setItems(host, items) {
    if (!host || !host.__mnConfig) return null;
    host.__mnConfig.items = normItems(items);
    if (host.__mnRaw && typeof host.__mnRaw === 'object') host.__mnRaw.items = normItems(items);
    host.__mnItems = host.__mnConfig.items.slice();
    resetDraft(host);
    sync(host);
    return host.__mnConfig.items.slice();
  }
  function setQuery(host, q) {
    if (!host || !host.__mnConfig) return null;
    host.__mnQuery = q === null || q === undefined ? '' : String(q);
    var input = rootOf(host).querySelector('[data-mn-search]');
    if (input && input.value !== host.__mnQuery) input.value = host.__mnQuery;
    sync(host);
    return host.__mnQuery;
  }
  function getValue(host) { return host && host.__mnDraft ? checkedKeys(host) : []; }
  function getOrder(host) { return host && host.__mnDraft ? host.__mnDraft.order.slice() : []; }
  function getConfig(host) { return host && host.__mnConfig ? clone(host.__mnConfig) : null; }

  function emitChange(host) {
    host.__mnQuery = host.__mnQuery || '';
    emit(host, 'menu-change', { value: checkedKeys(host), order: getOrder(host) });
  }
  function toggleItem(host, key, checked) {
    var cfg = host.__mnConfig;
    var it = itemByKey(host, key);
    if (!it || it.disabled) return;
    host.__mnDraft.checked[key] = !!checked;
    sync(host);
    emitChange(host);
  }
  function apply(host) {
    var cfg = host.__mnConfig;
    if (!cfg) return;
    var root = rootOf(host);
    var applyBtn = root && root.querySelector('[data-mn-apply]');
    if (applyBtn && applyBtn.disabled) return;
    emit(host, 'menu-apply', { value: checkedKeys(host), order: getOrder(host), items: host.__mnItems.slice() });
    if (cfg.closeOnApply) close(host, 'apply');
  }
  function reset(host) {
    var cfg = host.__mnConfig;
    if (!cfg) return;
    resetDraftToDefaults(host);
    host.__mnForceDirty = true;
    emit(host, 'menu-reset', { value: checkedKeys(host), order: getOrder(host) });
    if (cfg.closeOnReset) close(host, 'reset');
    else { sync(host); emitChange(host); }
  }

  function onRootClick(host, e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!host.__mnConfig) return;
    e.stopPropagation();
    if (t.closest('[data-mn-reset]')) { reset(host); return; }
    if (t.closest('[data-mn-apply]')) { apply(host); return; }
    /* клики по самому Checkbox (label/input) ведёт change-обработчик — иначе переключение сработает дважды */
    if (t.closest('.ds-checkbox')) return;
    var allRow = t.closest('[data-mn-all]');
    if (allRow) {
      var allInp = allRow.querySelector('[data-mn-all-input]');
      var on = !(allInp && allInp.checked);
      var vis = visibleItems(host);
      for (var i = 0; i < vis.length; i++) if (!vis[i].disabled) host.__mnDraft.checked[vis[i].key] = !!on;
      sync(host);
      emitChange(host);
      return;
    }
    if (t.closest('[data-mn-drag]')) return;
    var row = t.closest('[data-mn-key]');
    if (!row) return;
    var key = row.getAttribute('data-mn-key');
    var item = itemByKey(host, key);
    if (!item || item.disabled) return;
    if (host.__mnConfig.checkable) {
      if (host.__mnConfig.searchPick && String(host.__mnQuery || '').trim()) {
        emit(host, 'menu-select', { key: key, label: item.label, item: item });
        if (host.__mnConfig.closeOnSelect !== false) close(host, 'select');
        return;
      }
      toggleItem(host, key, !host.__mnDraft.checked[key]);
    } else {
      emit(host, 'menu-select', { key: key, label: item.label, item: item });
      if (host.__mnConfig.closeOnSelect) close(host, 'select');
    }
  }

  function onRootKeyDown(host, e) {
    var cfg = host.__mnConfig;
    if (!cfg || !cfg.keyboardNav) return;
    var root = rootOf(host);
    if (!root) return;
    var t = e.target;
    if (!t || !t.closest) return;
    var rows = toList(root.querySelectorAll('.ds-menu-item[data-mn-key]'));
    var allRow = root.querySelector('[data-mn-all]');
    var searchInput = root.querySelector('[data-mn-search]');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var list = [];
      if (searchInput) list.push(searchInput);
      if (allRow && !allRow.hidden) list.push(allRow);
      for (var i = 0; i < rows.length; i++) list.push(rows[i]);
      var idx = list.indexOf(t);
      if (idx === -1) return;
      var next = list[idx + (e.key === 'ArrowDown' ? 1 : -1)];
      if (next) { e.preventDefault(); next.focus(); }
      return;
    }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (searchInput && t === searchInput) {
      if (e.key === 'Enter' && cfg.searchPick && String(host.__mnQuery || '').trim() && rows.length) {
        e.preventDefault();
        rows[0].click();
      }
      return;
    }
    if (allRow && t === allRow) { e.preventDefault(); allRow.click(); return; }
    var row = t.closest('.ds-menu-item[data-mn-key]');
    if (row) { e.preventDefault(); row.click(); }
  }

  function onRootChange(host, e) {
    var t = e.target;
    if (!t || t.type !== 'checkbox' || !t.closest) return;
    if (!host.__mnConfig || !host.__mnConfig.checkable) return;
    if (t.hasAttribute('data-mn-all-input')) {
      var vis = visibleItems(host);
      for (var i = 0; i < vis.length; i++) if (!vis[i].disabled) host.__mnDraft.checked[vis[i].key] = !!t.checked;
      sync(host);
      emitChange(host);
      return;
    }
    var row = t.closest('[data-mn-key]');
    if (!row) return;
    var key = row.getAttribute('data-mn-key');
    var item = itemByKey(host, key);
    if (!item || item.disabled) return;
    toggleItem(host, key, !!t.checked);
  }

  function onRootPointerDown(host, ev) {
    var handle = ev.target && ev.target.closest ? ev.target.closest('[data-mn-drag]') : null;
    if (!handle) return;
    var cfg = host.__mnConfig;
    if (!cfg || !cfg.reorderable) return;
    ev.preventDefault();
    ev.stopPropagation();
    var root = rootOf(host);
    if (!root) return;
    var key = handle.getAttribute('data-mn-drag');
    var item = itemByKey(host, key);
    if (!item || item.disabled) return;
    var startRow = handle.closest('.ds-menu-item');
    if (startRow) startRow.classList.add('is-dragging');
    function rows() { return toList(root.querySelectorAll('.ds-menu-item[data-mn-key]')); }
    function clearMarks() { rows().forEach(function (n) { n.classList.remove('is-drop'); }); }
    function rowUnder(x, y) {
      var el = document.elementFromPoint(x, y);
      var row = el && el.closest ? el.closest('.ds-menu-item[data-mn-key]') : null;
      return row && root.contains(row) ? row : null;
    }
    function move(e2) {
      clearMarks();
      var row = rowUnder(e2.clientX, e2.clientY);
      if (!row || row === startRow) return;
      var tgt = itemByKey(host, row.getAttribute('data-mn-key'));
      if (tgt && !tgt.disabled) row.classList.add('is-drop');
    }
    function up(e2) {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      clearMarks();
      if (startRow) startRow.classList.remove('is-dragging');
      var row = rowUnder(e2.clientX, e2.clientY);
      if (!row || row === startRow) return;
      var targetKey = row.getAttribute('data-mn-key');
      var tgt = itemByKey(host, targetKey);
      if (!tgt || tgt.disabled) return;
      var r = row.getBoundingClientRect();
      var before = e2.clientY < r.top + r.height / 2;
      var order = host.__mnDraft.order;
      var from = order.indexOf(key);
      if (from >= 0) order.splice(from, 1);
      var ti = order.indexOf(targetKey);
      if (ti >= 0) order.splice(before ? ti : ti + 1, 0, key);
      sync(host);
      emitChange(host);
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var list = toList(document.querySelectorAll('[data-mn-root]'));
      for (var i = 0; i < list.length; i++) {
        var host = list[i].__mnHost;
        if (!host || !host.__mnConfig || !host.__mnConfig.open) continue;
        if (host.contains(t)) continue;
        if (list[i].contains(t)) continue;
        var anchor = host.__mnAnchor;
        if (anchor && anchor.contains && anchor.contains(t)) continue;
        if (host.__mnConfig.closeOnOutside) close(host, 'outside');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var list = toList(document.querySelectorAll('[data-mn-root]'));
      for (var i = 0; i < list.length; i++) {
        var host = list[i].__mnHost;
        if (host && host.__mnConfig && host.__mnConfig.open && host.__mnConfig.closeOnEsc) close(host, 'escape');
      }
    });
    document.addEventListener('scroll', function (e) {
      var t = e.target;
      var list = toList(document.querySelectorAll('[data-mn-root]'));
      for (var i = 0; i < list.length; i++) {
        var root = list[i];
        var host = root.__mnHost;
        if (!host || !host.__mnConfig || !host.__mnConfig.open) continue;
        if (t && t.nodeType === 1 && (root.contains(t) || t.contains(root))) continue;
        if (host.__mnConfig.closeOnScroll) close(host, 'scroll');
      }
    }, true);
    window.addEventListener('resize', function () {
      var list = toList(document.querySelectorAll('[data-mn-root]'));
      for (var i = 0; i < list.length; i++) {
        var host = list[i].__mnHost;
        if (host && host.__mnConfig && host.__mnConfig.open) close(host, 'resize');
      }
    });
  }

  function rawFromHost(host) {
    var raw = {};
    var json = host.getAttribute('data-mn-config');
    if (json) { try { var parsed = JSON.parse(json); if (parsed && typeof parsed === 'object') raw = merge(raw, parsed); } catch (e) { /* дефолты */ } }
    if (host.hasAttribute('data-mn-title')) raw.title = host.getAttribute('data-mn-title');
    if (host.hasAttribute('data-mn-aria-label')) raw.ariaLabel = host.getAttribute('data-mn-aria-label');
    if (host.hasAttribute('data-mn-items')) { try { raw.items = JSON.parse(host.getAttribute('data-mn-items')); } catch (e) { /* дефолты */ } }
    return raw;
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-mn-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-mn-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], rawFromHost(list[i]));
  }

  function init() { bind(); mountHosts(document); }

  window.Menu = {
    __impl: IMPL,
    id: BASE_ID,
    render: render,
    mount: mount,
    update: update,
    open: open,
    close: close,
    isOpen: isOpen,
    closeAll: closeAll,
    setItems: setItems,
    setQuery: setQuery,
    getValue: getValue,
    getOrder: getOrder,
    getConfig: getConfig
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
