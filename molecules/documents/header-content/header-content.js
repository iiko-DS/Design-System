/* header-content — продуктовая конфигурация «Документы» для базовой молекулы header-content.
   Не дублирует HTML/CSS/поведение базы: читает правила из config.js (window.DocumentsHeaderContentConfig),
   передаёт вычисленные Settings в базовый HeaderContent.render(host, baseConfig), а совместимое событие
   documents-header-action получает через hook/event адаптер (header-content-action → documents-header-action).
   Публичный API: window.DocumentsHeaderContent.resolve(input), .apply(root, input), .applyAll(scope).
   Событие действия: CustomEvent 'documents-header-action' (bubbles) на корне хоста/блока. */
(function () {
  'use strict';

  if (window.DocumentsHeaderContent && window.DocumentsHeaderContent.__impl === 'documents-header-content') return;

  var ID = 'molecules.documents.header-content';
  var BASE_ID = 'molecules.base.header-content';
  var hasOwn = Object.prototype.hasOwnProperty;

  function cfg() {
    if (window.DocumentsHeaderContentConfig) return window.DocumentsHeaderContentConfig;
    if (!window.DSBlocks || typeof window.DSBlocks.config !== 'function') return null;
    try {
      var c = window.DSBlocks.config(ID);
      return (c && c.journal ? c : null);
    } catch (e) { return null; }
  }
  var clone = window.DSBlockUtil.clone;
  function norm(v) {
    return String(v === null || v === undefined ? '' : v).replace(/ё/g, 'е').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '').toLowerCase();
  }
  function addNote(res, text) {
    if (!text) return;
    if (res.needsClarification.indexOf(text) === -1) res.needsClarification.push(text);
  }
  function normalizeMode(v) {
    var s = norm(v || 'journal');
    if (s === 'journal' || s === 'list' || s === 'журнал' || s === 'список') return 'journal';
    if (s === 'create' || s === 'new' || s === 'создание') return 'create';
    if (s === 'edit' || s === 'редактирование') return 'edit';
    if (s === 'view' || s === 'read' || s === 'readonly' || s === 'просмотр') return 'view';
    return s;
  }
  function normalizeStatus(v, mode) {
    var s = norm(v);
    if (!s) return mode === 'view' ? 'posted' : 'draft';
    if (s === 'draft' || s === 'черновик') return 'draft';
    if (s === 'posted' || s === 'проведен') return 'posted';
    return s;
  }
  function findType(types, value) {
    if (value === null || value === undefined || value === '') return null;
    var v = norm(value);
    for (var key in types) {
      if (!hasOwn.call(types, key)) continue;
      var def = types[key];
      if (norm(key) === v || norm(def.label) === v) return key;
      if (def.aliases) for (var i = 0; i < def.aliases.length; i++) if (norm(def.aliases[i]) === v) return key;
    }
    return null;
  }
  function formatTitle(tpl, data) {
    return String(tpl || '{type}').replace(/\{type\}/g, data.type || '').replace(/\{number\}/g, data.number || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
  }
  function actionDefs(config, keys) {
    var defs = config.actions || {}, out = [], n = 0;
    var list = keys || [];
    for (var i = 0; i < list.length; i++) {
      var key = list[i];
      if (!hasOwn.call(defs, key)) continue;
      var a = clone(defs[key]);
      a.key = key;
      a.id = a.id || key;
      a._order = n++;
      out.push(a);
    }
    out.sort(function (x, y) {
      var px = x.priority === undefined ? 999 : Number(x.priority);
      var py = y.priority === undefined ? 999 : Number(y.priority);
      return px - py || x._order - y._order;
    });
    for (var j = 0; j < out.length; j++) delete out[j]._order;
    return out;
  }
  function safeMenu(config, enabled) {
    var m = config.menu || {};
    var items = clone(m.items || []);
    var pending = (!items.length && m.pendingLabel) ? m.pendingLabel : '';
    return {
      enabled: !!enabled,
      icon: clone((config.card && config.card.menuIcon) || { source: 'base', name: 'more-vert' }),
      items: items,
      pendingLabel: pending,
      needsClarification: !!enabled && !items.length
    };
  }

  function resolveRules(input) {
    var config = cfg();
    if (!config) return null;
    input = input || {};
    var mode = normalizeMode(input.mode);
    var res = {
      blockId: ID,
      baseId: BASE_ID,
      ok: true,
      mode: mode,
      type: null,
      typeLabel: '',
      status: null,
      number: '',
      title: '',
      subtitle: '',
      search: null,
      statusBadge: null,
      parts: {},
      actions: [],
      menu: null,
      needsClarification: []
    };

    if (mode === 'journal') {
      res.parts = clone(config.journal.parts);
      res.title = config.journal.title || 'Документы';
      res.actions = actionDefs(config, config.journal.actions || []);
      res.menu = safeMenu(config, false);
      return res;
    }

    if (mode === 'postings') {
      var pconf = config.postings || {};
      res.parts = clone(pconf.parts || { arrow: true, subtitle: true, status: false, after: false, search: true, actions: true, menu: false });
      res.title = (input.title !== null && input.title !== undefined && String(input.title).replace(/^\s+|\s+$/g, ''))
        ? String(input.title) : (pconf.title || 'Проводки по счёту');
      res.subtitle = input.subtitle ? String(input.subtitle) : '';
      res.search = pconf.search ? clone(pconf.search) : null;
      res.actions = actionDefs(config, pconf.actions || []);
      if (Object.prototype.toString.call(input.disabledActions) === '[object Array]') {
        for (var dpi = 0; dpi < res.actions.length; dpi++) {
          if (input.disabledActions.indexOf(res.actions[dpi].key) !== -1) res.actions[dpi].disabled = true;
        }
      }
      res.menu = safeMenu(config, false);
      res.parts.subtitle = !!res.subtitle;
      res.parts.actions = res.actions.length > 0;
      res.parts.menu = false;
      return res;
    }

    if (mode === 'accounts') {
      var aconf = config.accounts || {};
      res.parts = clone(aconf.parts || { arrow: false, subtitle: false, status: false, after: false, search: true, actions: true, menu: false });
      res.title = (input.title !== null && input.title !== undefined && String(input.title).replace(/^\s+|\s+$/g, ''))
        ? String(input.title) : (aconf.title || 'Счета');
      res.search = aconf.search ? clone(aconf.search) : null;
      res.actions = actionDefs(config, aconf.actions || []);
      res.menu = safeMenu(config, false);
      res.parts.actions = res.actions.length > 0;
      res.parts.menu = false;
      return res;
    }

    if (mode !== 'create' && mode !== 'edit' && mode !== 'view') {
      res.ok = false;
      addNote(res, (config.clarifications && config.clarifications.modeStatus) || 'Режим не распознан.');
      res.parts = { arrow: true, subtitle: false, status: true, after: false, search: false, actions: false, menu: false };
      res.menu = safeMenu(config, false);
      return res;
    }

    var status = normalizeStatus(input.status, mode);
    res.status = status;
    res.number = input.number === null || input.number === undefined ? '' : String(input.number).replace(/^\s+|\s+$/g, '');
    res.statusBadge = config.statuses && config.statuses[status] ? clone(config.statuses[status]) : null;
    if (!res.statusBadge) addNote(res, 'Статус «' + status + '» не описан в конфигурации — требуется уточнение.');

    var typeKey = findType(config.types || {}, input.type);
    if (!typeKey) {
      res.ok = false;
      addNote(res, 'Тип документа не распознан или не задан — конфигурация требует уточнения.');
      res.title = input.title ? String(input.title) : (res.number ? 'Документ № ' + res.number : 'Документ');
      res.parts = { arrow: true, subtitle: false, status: !!res.statusBadge, after: false, search: false, actions: false, menu: false };
      res.menu = safeMenu(config, false);
      return res;
    }
    var def = config.types[typeKey];
    res.type = typeKey;
    res.typeLabel = def.label || typeKey;

    if (def.rule === null || def.rule === undefined) {
      res.ok = false;
      addNote(res, def.needsClarification || (config.clarifications && config.clarifications.inventory) || 'Правило типа документа не задано.');
      res.title = input.title ? String(input.title) : (res.number ? formatTitle(config.title.withNumber, { type: res.typeLabel, number: res.number }) : res.typeLabel);
      res.parts = { arrow: true, subtitle: false, status: !!res.statusBadge, after: false, search: false, actions: false, menu: false };
      res.menu = safeMenu(config, false);
      return res;
    }

    var ruleKey = null;
    var modeNote = null;
    if (mode === 'create' || mode === 'edit') {
      if (status === 'draft') ruleKey = def.rule;
      else { ruleKey = 'view-posted'; modeNote = config.clarifications.modeStatus; }
    } else {
      if (status === 'posted') ruleKey = 'view-posted';
      else { ruleKey = def.rule; modeNote = config.clarifications.modeStatus; }
    }
    var rule = config.rules && config.rules[ruleKey];
    if (!rule) {
      res.ok = false;
      addNote(res, 'Правило «' + ruleKey + '» не найдено — требуется уточнение.');
      res.parts = clone(config.parts);
      res.parts.actions = false; res.parts.menu = false;
      res.menu = safeMenu(config, false);
      return res;
    }
    if (modeNote) { res.ok = false; addNote(res, modeNote); }
    if (ruleKey === 'draft-write-off' && mode === 'edit' && config.clarifications && config.clarifications.writeOffEdit) addNote(res, config.clarifications.writeOffEdit);
    if (rule.needsClarification) addNote(res, rule.needsClarification);

    res.parts = clone(config.parts);
    res.parts.arrow = true;
    res.parts.status = true;
    res.parts.subtitle = false;
    res.parts.after = false;
    res.parts.search = rule.search !== false;
    res.actions = actionDefs(config, rule.actions || []);
    if (input.primaryDisabled === true || (Object.prototype.toString.call(input.disabledActions) === '[object Array]' && input.disabledActions.length)) {
      var dis = Object.prototype.toString.call(input.disabledActions) === '[object Array]' ? input.disabledActions : [];
      for (var di = 0; di < res.actions.length; di++) {
        var act = res.actions[di];
        if ((input.primaryDisabled === true && act.primary) || dis.indexOf(act.key) !== -1) act.disabled = true;
      }
    }
    res.parts.actions = res.actions.length > 0;
    res.parts.menu = rule.menu !== false;
    res.menu = safeMenu(config, res.parts.menu);
    if (res.menu && res.menu.enabled && Object.prototype.toString.call(rule.menuItems) === '[object Array]') {
      res.menu.items = clone(rule.menuItems);
      res.menu.pendingLabel = '';
      res.menu.needsClarification = false;
    }
    if (res.menu.enabled && res.menu.needsClarification && !rule.needsClarification) addNote(res, (config.clarifications && config.clarifications.menuItems) || '');

    /* «Проводки» (PB-4641): пункт меню ⋮ у всех типов (правило `postings: 'menu'` или тип-исключение
       `def.postings === 'menu'`), кнопки в шапке нет; input.postings === false — права нет, пункта нет */
    var pIdx = -1;
    for (var pj = 0; pj < res.actions.length; pj++) {
      if (res.actions[pj].key === 'postings') { pIdx = pj; break; }
    }
    var postingsMenu = rule.postings === 'menu' || def.postings === 'menu';
    if (pIdx !== -1 && (input.postings === false || postingsMenu)) {
      var pa = res.actions.splice(pIdx, 1)[0];
      if (postingsMenu && input.postings !== false) {
        if (!res.menu) res.menu = safeMenu(config, true);
        res.menu.enabled = true;
        res.menu.pendingLabel = '';
        res.menu.needsClarification = false;
        var mitems = res.menu.items || [];
        var pitem = {
          label: pa.label, action: 'postings',
          icon: { source: 'material', name: 'account_balance_wallet' },
          /* «Проводки» открываются в новой вкладке браузера — значок внешней ссылки справа;
             иконка пункта акцентная (заказчик 27.12.2026: «иконка проводки тоже должна быть синяя») */
          trailingIcon: { source: 'material', name: 'open_in_new' },
          accent: true,
          attrs: { id: 'miPostings' }
        };
        var at = -1;
        for (var mi = 0; mi < mitems.length; mi++) {
          if (mitems[mi] && (mitems[mi].action === 'edit' || mitems[mi].label === 'Изменить')) { at = mi; break; }
        }
        if (at !== -1) mitems.splice(at + 1, 0, pitem); else mitems.push(pitem);
        res.menu.items = mitems;
      }
    }
    res.parts.actions = res.actions.length > 0;
    if (res.menu && !res.menu.enabled) res.menu = null;
    res.parts.menu = !!(res.menu && res.menu.enabled);
    /* меню ⋮ живёт в том же слоте .hc__actions: кнопок в шапке нет, а меню есть — слот оставляем видимым */
    if (res.parts.menu) res.parts.actions = true;

    var explicitTitle = (input.title !== null && input.title !== undefined && String(input.title).replace(/^\s+|\s+$/g, '')) ? String(input.title) : '';
    if (explicitTitle) res.title = explicitTitle;
    else if (mode === 'create' && rule.titleCreate && !res.number) res.title = rule.titleCreate;
    else if (res.number) res.title = formatTitle(config.title.withNumber, { type: res.typeLabel, number: res.number });
    else res.title = formatTitle(config.title.withoutNumber, { type: res.typeLabel, number: res.number });

    return res;
  }

  function resolve(input) {
    var res = resolveRules(input);
    if (!res) return null;
    input = input || {};
    if (input.parts && typeof input.parts === 'object') {
      for (var k in input.parts) {
        if (!hasOwn.call(input.parts, k)) continue;
        if (!hasOwn.call(res.parts, k)) continue;
        res.parts[k] = !!input.parts[k];
      }
      if (res.parts.menu === false) res.menu = null;
    }
    if (input.actionOverrides && typeof input.actionOverrides === 'object') {
      for (var i = 0; i < res.actions.length; i++) {
        var act = res.actions[i];
        var ov = input.actionOverrides[act.key];
        if (!ov || typeof ov !== 'object') continue;
        var next = clone(ov);
        if (next.elId && !next.domId) next.domId = next.elId;
        for (var p in next) if (hasOwn.call(next, p)) act[p] = next[p];
      }
    }
    res.parts.actions = (res.actions.length > 0 || res.parts.menu === true) && res.parts.actions !== false;
    return res;
  }

  function mapAction(a) {
    var attrs = {};
    if (a.attrs && typeof a.attrs === 'object') for (var k in a.attrs) if (hasOwn.call(a.attrs, k)) attrs[k] = a.attrs[k];
    attrs['data-doc-action'] = a.id || a.key;
    if (a.primary) attrs['data-doc-primary'] = 'true';
    var iconSource = a.iconSource === 'material' ? 'material' : (a.iconSource || 'base');
    return {
      key: a.key || a.id || '',
      label: a.label || a.id || a.key || '',
      ariaLabel: a.ariaLabel || '',
      title: a.title || '',
      icon: a.icon ? { source: iconSource, name: a.icon } : null,
      iconOnly: !!a.iconOnly,
      iconPosition: a.iconPosition === 'right' ? 'right' : 'left',
      style: a.style || (a.iconOnly ? 'neutral-outlined' : 'neutral-filled'),
      elId: a.domId || '',
      hidden: !!a.hidden,
      disabled: !!a.disabled,
      badge: a.badge ? clone(a.badge) : null,
      attrs: attrs
    };
  }
  function mapMenu(m) {
    if (!m || !m.enabled) return null;
    var items = [];
    var src = m.items || [];
    for (var i = 0; i < src.length; i++) {
      var it = src[i] || {};
      if (it.divider) { items.push({ divider: true }); continue; }
      var attrs = {};
      if (it.attrs && typeof it.attrs === 'object') for (var k in it.attrs) if (hasOwn.call(it.attrs, k)) attrs[k] = it.attrs[k];
      if (it.id || it.action) attrs['data-doc-action'] = it.id || it.action;
      items.push({
        label: it.label || it.id || it.action || '',
        action: it.action || it.id || '',
        disabled: !!it.disabled,
        icon: it.icon ? clone(it.icon) : undefined,
        trailingIcon: it.trailingIcon ? clone(it.trailingIcon) : undefined,
        negative: !!it.negative,
        accent: !!it.accent,
        attrs: attrs
      });
    }
    if (!items.length && m.pendingLabel) {
      items.push({
        label: m.pendingLabel,
        disabled: true,
        pending: true,
        attrs: { 'data-doc-pending': 'true' }
      });
    }
    return {
      icon: m.icon || { source: 'base', name: 'more-vert' },
      ariaLabel: 'Дополнительные действия',
      items: items
    };
  }
  function toBaseConfig(res, root) {
    var hostTitle = root && root.getAttribute ? root.getAttribute('data-hc-search-title') : '';
    var hostLabel = root && root.getAttribute ? root.getAttribute('data-hc-search-label') : '';
    var hostPlaceholder = root && root.getAttribute ? root.getAttribute('data-hc-search-placeholder') : '';
    var fieldId = root && root.getAttribute ? (root.getAttribute('data-hc-search-id') || '') : '';
    var statusId = root && root.getAttribute ? (root.getAttribute('data-hc-search-status-id') || '') : '';
    var custom = !!(root && root.hasAttribute && root.hasAttribute('data-hc-search-custom'));
    var sconf = res.search || {};
    var search = {
      ariaLabel: hostLabel || sconf.ariaLabel || (res.mode === 'journal' ? 'Поиск по документам' : 'Поиск по документу'),
      title: hostTitle || sconf.title || sconf.ariaLabel || (res.mode === 'journal' ? 'Поиск по документам' : 'Поиск по документу'),
      placeholder: hostPlaceholder || sconf.placeholder || 'Номер, поставщик, товар, сумма',
      clearLabel: sconf.clearLabel || 'Очистить',
      closeLabel: sconf.closeLabel || 'Закрыть поиск',
      fieldId: fieldId || sconf.fieldId || '',
      statusId: statusId,
      custom: custom
    };
    return {
      parts: res.parts,
      title: res.title,
      subtitle: res.subtitle,
      status: res.statusBadge ? { label: res.statusBadge.label, className: res.statusBadge.className } : null,
      after: null,
      search: search,
      actions: (res.actions || []).map(mapAction),
      menu: mapMenu(res.menu)
    };
  }

  function readAttrs(root) {
    return {
      mode: root.getAttribute('data-doc-mode') || 'journal',
      type: root.getAttribute('data-doc-type') || '',
      status: root.getAttribute('data-doc-status') || '',
      number: root.getAttribute('data-doc-number') || '',
      title: root.getAttribute('data-doc-title') || ''
    };
  }
  function emit(root, detail) {
    detail = detail || {};
    detail.blockId = ID;
    detail.config = root.__docHeaderResolved || null;
    var ev = null;
    try { ev = new CustomEvent('documents-header-action', { bubbles: true, detail: detail }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('documents-header-action', true, false, detail); }
    root.dispatchEvent(ev);
  }
  function bindRoot(root) {
    if (root.__docHeaderBound) return;
    root.__docHeaderBound = true;
    root.addEventListener('header-content-action', function (e) {
      var d = e.detail || {};
      emit(root, { action: d.action || '', label: d.label || '', kind: d.kind || 'button' });
    });
  }

  function apply(root, input) {
    if (!root) return null;
    var res = resolve(input || readAttrs(root));
    if (!res) return null;
    root.__docHeaderResolved = res;
    var HC = window.HeaderContent;
    if (HC && typeof HC.render === 'function') {
      HC.render(root, toBaseConfig(res, root));
    } else if (HC && typeof HC.set === 'function') {
      HC.set(root, res.parts);
    }
    bindRoot(root);
    root.setAttribute('data-doc-config', res.mode + '|' + (res.type || '') + '|' + (res.status || ''));
    return res;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + ID + '"]:not([data-hc-rendered])');
    for (var i = 0; i < list.length; i++) apply(list[i]);
  }

  window.DocumentsHeaderContent = {
    __impl: 'documents-header-content',
    id: ID,
    baseId: BASE_ID,
    resolve: resolve,
    apply: apply,
    applyAll: applyAll
  };

  function init() { applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
