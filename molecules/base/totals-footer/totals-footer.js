/* totals-footer — базовая молекула DSBlocks: подвал таблицы/страницы с итогами.
   Единственный источник HTML, CSS и поведения: molecules/base/totals-footer/.
   Контракт (docs/blocks-architecture.md, раздел 12):
     • разметку строит TotalsFooter.render(host, config, slots) / mount / update;
     • страница задаёт пустой хост [data-ds-block="molecules.base.totals-footer"] и параметры data-tf-*;
     • расширение — Settings → Slots → Hooks: items (ячейки/блоки), actions, slots, hooks.
   Публичный API: window.TotalsFooter
     render/mount/update(host, config, slots), setItems(host, items), setActions(host, actions),
     setAlign(host, align), setVariant(host, variant), getConfig(host), apply(root).
   События (bubbles): totals-footer-action {action,label,kind,blockId}, totals-footer-rendered. */
(function () {
  'use strict';

  if (window.TotalsFooter && window.TotalsFooter.__impl === 'totals-footer') return;

  var IMPL = 'totals-footer';
  var BASE_ID = 'molecules.base.totals-footer';
  var PARTS = ['divider', 'totals', 'actions'];
  var FALLBACK_PARTS = { divider: true, totals: true, actions: true };
  var hasOwn = Object.prototype.hasOwnProperty;

  var cs = document.currentScript;
  if (!cs) {
    var ss = document.getElementsByTagName('script');
    for (var i = ss.length - 1; i >= 0; i--) {
      if (/molecules\/base\/totals-footer\/totals-footer\.js/.test(ss[i].src || '')) { cs = ss[i]; break; }
    }
  }
  var TB = (cs && cs.src) ? cs.src.replace(/totals-footer\.js.*$/, '') : '';

  var U = window.DSBlockUtil;
  var isEl = U.isEl, toList = U.toList, clone = U.clone, merge = U.merge, esc = U.esc;
  function baseConfig() { return U.config(BASE_ID); }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = clone(FALLBACK_PARTS);
    for (var i = 0; i < PARTS.length; i++) if (cfg.parts[PARTS[i]] === undefined) cfg.parts[PARTS[i]] = FALLBACK_PARTS[PARTS[i]];
    if (Object.prototype.toString.call(cfg.items) !== '[object Array]') cfg.items = [];
    if (Object.prototype.toString.call(cfg.actions) !== '[object Array]') cfg.actions = [];
    if (cfg.variant !== 'blocks') cfg.variant = 'cells';
    if (cfg.align !== 'start' && cfg.align !== 'center') cfg.align = 'end';
    if (!cfg.ids || typeof cfg.ids !== 'object') cfg.ids = {};
    return cfg;
  }

  function iconValue(icon) {
    if (!icon) return null;
    if (typeof icon === 'string') return { source: 'base', name: icon };
    if (typeof icon === 'object') {
      var source = icon.source || icon.iconSource || 'base';
      var name = icon.name || icon.icon || '';
      if (!name) return null;
      return { source: source === 'material' ? 'material' : 'base', name: String(name) };
    }
    return null;
  }
  function iconMarkup(icon) {
    var v = iconValue(icon);
    if (!v) return '';
    if (v.source === 'material') return '<span class="material-icons" aria-hidden="true">' + esc(v.name) + '</span>';
    return '<img data-tf-icon="' + esc(v.name) + '" width="24" height="24" alt="">';
  }
  function buttonClasses(style, iconOnly) {
    var p = String(style || (iconOnly ? 'neutral-outlined' : 'neutral-filled')).split('-');
    var color = p[0] || 'neutral';
    var kind = p[1] || (iconOnly ? 'outlined' : 'filled');
    return iconOnly
      ? 'ds-btn-icon ds-btn-icon--m ds-btn-icon--' + color + ' ds-btn-icon--' + kind
      : 'ds-btn ds-btn--m ds-btn--' + color + ' ds-btn--' + kind;
  }
  function renderAction(a, index) {
    if (!a || typeof a !== 'object') return '';
    var key = a.key || a.action || ('action-' + index);
    var iconOnly = !!a.iconOnly;
    var attrs = {};
    if (a.attrs && typeof a.attrs === 'object') for (var k in a.attrs) if (hasOwn.call(a.attrs, k)) attrs[k] = a.attrs[k];
    if (a.elId) attrs.id = a.elId;
    if (a.disabled) attrs.disabled = true;
    if (a.title) attrs.title = a.title;
    if (a.ariaLabel) attrs['aria-label'] = a.ariaLabel;
    if (iconOnly && !attrs['aria-label']) attrs['aria-label'] = a.label || key;
    if (iconOnly && !attrs.title) attrs.title = a.label || key;
    attrs['data-tf-action'] = key;
    var html = '<button type="button" class="' + esc(buttonClasses(a.style, iconOnly)) + '"' + attrsHtml(attrs) + '>';
    if (iconOnly) {
      html += '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
    } else {
      if (iconValue(a.icon) && a.iconPosition !== 'right') html += '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
      html += '<span class="ds-btn__label">' + esc(a.label || key) + '</span>';
      if (iconValue(a.icon) && a.iconPosition === 'right') html += '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
    }
    html += '</button>';
    return html;
  }

  function renderItem(it) {
    if (!it || typeof it !== 'object') return '';
    var idAttr = it.id ? ' data-tf-item="' + esc(it.id) + '"' : (it.col ? ' data-total-col="' + esc(it.col) + '"' : '');
    var valueCls = 'pf__value' + (it.valueClass ? ' ' + esc(it.valueClass) : '') + (it.negative ? ' pf__value--negative' : '');
    if (it.kind === 'block') {
      var lines = '';
      if (it.label !== undefined && it.label !== null && it.label !== '') lines += '<span class="pf__label">' + esc(it.label) + '</span>';
      if (it.text !== undefined && it.text !== null && it.text !== '') lines += '<span class="pf__text">' + esc(it.text) + '</span>';
      if (it.value !== undefined && it.value !== null && it.value !== '') lines += '<span class="' + valueCls + '">' + esc(it.value) + '</span>';
      return '<div class="pf__block"' + idAttr + '>' + lines + '</div>';
    }
    if (it.kind === 'head' || (it.label === undefined && it.value === undefined && it.text !== undefined)) {
      var headCls = 'pf__value' + (it.valueClass ? ' ' + esc(it.valueClass) : '');
      var head = '<div class="pf__cell"' + idAttr + '><span class="' + headCls + '">' + esc(it.text !== undefined ? it.text : it.value) + '</span></div>';
      return head;
    }
    var inner = '';
    if (it.label !== undefined && it.label !== null && it.label !== '') inner += '<span class="pf__label">' + esc(it.label) + '</span>';
    inner += '<span class="' + valueCls + '">' + esc(it.value === undefined || it.value === null ? '' : it.value) + '</span>';
    /* подсказка ячейки итога (it.hint → title): что именно считает цифра */
    var hintAttr = it.hint ? ' title="' + esc(it.hint) + '"' : '';
    return '<div class="pf__cell"' + idAttr + hintAttr + '>' + inner + '</div>';
  }

  function collectLightSlots(host) {
    var out = {};
    if (!host || !host.children) return out;
    var kids = toList(host.children);
    for (var i = 0; i < kids.length; i++) {
      var node = kids[i];
      var key = node.getAttribute && node.getAttribute('data-tf-slot');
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
      var target = host.querySelector('[data-tf-slot="' + String(key).replace(/"/g, '') + '"]');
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

  function template(cfg) {
    var ids = cfg.ids || {};
    var idAttr = function (key) { return ids[key] ? ' id="' + esc(ids[key]) + '"' : ''; };
    var listCls = cfg.variant === 'blocks' ? 'pf__blocks' : 'pf__totals';
    var itemsHtml = '';
    for (var i = 0; i < cfg.items.length; i++) itemsHtml += renderItem(cfg.items[i]);
    var actionsHtml = '';
    for (var j = 0; j < cfg.actions.length; j++) actionsHtml += renderAction(cfg.actions[j], j);
    return '<div class="ds-table-footer__divider pf__divider"><div class="ds-divider"></div></div>' +
      '<div class="ds-table-footer__content pf__content">' +
        '<div class="' + listCls + '"' + idAttr('totals') + ' data-tf-slot="totals">' + itemsHtml + '</div>' +
        '<div class="pf__actions"' + idAttr('actions') + ' data-tf-slot="actions">' + actionsHtml + '</div>' +
      '</div>';
  }

  function applyIcons(root) {
    var scope = root || document;
    var list = scope.querySelectorAll ? scope.querySelectorAll('img[data-tf-icon]') : [];
    for (var i = 0; i < list.length; i++) {
      var img = list[i];
      if (img.getAttribute('src')) continue;
      img.src = TB + 'icon-' + img.getAttribute('data-tf-icon') + '.svg';
    }
  }

  function sync(host) {
    var cfg = host.__tfConfig;
    if (!cfg) return;
    host.classList.add('ds-table-footer', 'pf');
    host.classList.toggle('pf--cells', cfg.variant === 'cells');
    host.classList.toggle('pf--blocks', cfg.variant === 'blocks');
    host.classList.toggle('pf--end', cfg.align === 'end');
    host.classList.toggle('pf--center', cfg.align === 'center');
    host.classList.toggle('pf--start', cfg.align === 'start');
    for (var i = 0; i < PARTS.length; i++) {
      if (cfg.parts[PARTS[i]]) host.removeAttribute('data-tf-' + PARTS[i]);
      else host.setAttribute('data-tf-' + PARTS[i], 'off');
    }
  }

  function render(host, config, slots) {
    if (!host) return null;
    var freshLight = collectLightSlots(host);
    if (Object.keys(freshLight).length) host.__tfLightSlots = freshLight;
    var lightSlots = host.__tfLightSlots || freshLight;
    var cfg = normalizeConfig(config);
    var allSlots = collectSlots(cfg, slots, lightSlots);
    host.innerHTML = template(cfg);
    host.setAttribute('data-tf-rendered', '1');
    host.__tfConfig = cfg;
    host.__tfSlots = allSlots;
    sync(host);
    fillSlots(host, allSlots);
    applyIcons(host);
    emit(host, 'totals-footer-rendered', { blockId: host.getAttribute('data-ds-block') || BASE_ID, config: cfg });
    return cfg;
  }
  function update(host, config, slots) { return render(host, config, slots); }

  function setItems(host, items) {
    if (!host || !host.__tfConfig) return null;
    host.__tfConfig.items = Object.prototype.toString.call(items) === '[object Array]' ? clone(items) : [];
    var cfg = host.__tfConfig;
    var slots = host.__tfSlots || {};
    host.innerHTML = template(cfg);
    sync(host);
    fillSlots(host, slots);
    applyIcons(host);
    return clone(cfg.items);
  }
  function setActions(host, actions) {
    if (!host || !host.__tfConfig) return null;
    host.__tfConfig.actions = Object.prototype.toString.call(actions) === '[object Array]' ? clone(actions) : [];
    return setItems(host, host.__tfConfig.items);
  }
  function setAlign(host, align) {
    if (!host || !host.__tfConfig) return null;
    host.__tfConfig.align = (align === 'start' || align === 'center') ? align : 'end';
    sync(host);
    return host.__tfConfig.align;
  }
  function setVariant(host, variant) {
    if (!host || !host.__tfConfig) return null;
    host.__tfConfig.variant = variant === 'blocks' ? 'blocks' : 'cells';
    return setItems(host, host.__tfConfig.items);
  }
  function getConfig(host) { return host && host.__tfConfig ? clone(host.__tfConfig) : null; }

  function emit(host, name, detail) {
    return window.DSBlockUtil.emit(host, name, detail, host.getAttribute('data-ds-block') || BASE_ID);
  }
  function emitAction(host, detail) {
    var cfg = host.__tfConfig;
    detail.blockId = host.getAttribute('data-ds-block') || BASE_ID;
    detail.config = cfg || null;
    emit(host, 'totals-footer-action', detail);
    var hooks = cfg && cfg.hooks;
    if (hooks && typeof hooks.onAction === 'function') { try { hooks.onAction(detail, host); } catch (e) { /* hook */ } }
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var btn = t.closest('[data-tf-action]');
      if (!btn) return;
      var host = btn.closest('.pf[data-tf-rendered]');
      if (!host || !host.contains(btn)) return;
      if (btn.disabled) return;
      var lbl = btn.querySelector('.ds-btn__label');
      emitAction(host, {
        action: btn.getAttribute('data-tf-action') || '',
        label: (lbl ? lbl.textContent : (btn.getAttribute('aria-label') || btn.textContent || '')).replace(/^\s+|\s+$/g, ''),
        kind: 'action'
      });
    });
  }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-tf-config');
    if (raw) {
      try { var parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') cfg = merge(cfg, parsed); } catch (e) { /* дефолты */ }
    }
    if (host.hasAttribute('data-tf-variant')) cfg.variant = host.getAttribute('data-tf-variant');
    if (host.hasAttribute('data-tf-align')) cfg.align = host.getAttribute('data-tf-align');
    var itemsRaw = host.getAttribute('data-tf-items');
    if (itemsRaw) {
      try { var items = JSON.parse(itemsRaw); if (Object.prototype.toString.call(items) === '[object Array]') cfg.items = items; } catch (e) { /* дефолты */ }
    }
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = clone(FALLBACK_PARTS);
    for (var i = 0; i < PARTS.length; i++) {
      var p = PARTS[i];
      if (host.hasAttribute('data-tf-' + p)) {
        var v = String(host.getAttribute('data-tf-' + p));
        cfg.parts[p] = !(v === 'off' || v === 'false');
      }
    }
    return normalizeConfig(cfg);
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-tf-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-tf-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], readHostConfig(list[i]));
  }

  function init() { bind(); applyIcons(document); mountHosts(document); }

  window.TotalsFooter = {
    __impl: IMPL,
    id: BASE_ID,
    parts: PARTS,
    render: render,
    mount: render,
    update: update,
    setItems: setItems,
    setActions: setActions,
    setAlign: setAlign,
    setVariant: setVariant,
    getConfig: getConfig,
    apply: applyIcons
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
