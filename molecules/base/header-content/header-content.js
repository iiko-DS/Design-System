/* header-content — базовая молекула DSBlocks: «хедер контента» (шапка раздела / документа).
   Единственный источник HTML, CSS и поведения блока: molecules/base/header-content/header-content.js.
   Старый путь organisms/app-header-content/header-content.js — тонкий загрузчик этого файла (совместимость).

   Контракт блока (docs/blocks-architecture.md, раздел 12):
     - разметка блока строится здесь по config: render(host, config) / mount(host, config) / update(host, config);
     - страница передаёт только данные и параметры: data-атрибуты хоста или config объектом;
     - расширение — Settings → Slots → Hooks: settings/config (части, тексты, действия, меню),
       slots (config.slots или дочерние узлы [data-hc-slot]), hooks (config.hooks.onAction/onSearch) + события;
     - статическая разметка .hc без data-hc-rendered остаётся совместимой: иконки, set/applyConfigs и меню работают.

   Публичный API: window.HeaderContent
     render/mount/update(host, config), set(root, parts), apply(root), applyConfigs(root),
     closeMenus(), getConfig(host), parts, id.
   События (bubbles): header-content-action { action, label, kind, blockId, config },
                     header-content-search { state, value, blockId, config }.
   Клики по кнопкам/меню/стрелке и раскрытие поиска в отрендеренных блоках обслуживает сам блок;
   страница/продуктовая разновидность слушает события или задаёт hook. */
(function () {
  'use strict';

  if (window.HeaderContent && window.HeaderContent.__impl === 'header-content') return;

  var IMPL = 'header-content';
  var BASE_ID = 'molecules.base.header-content';
  var PARTS = ['arrow', 'subtitle', 'status', 'after', 'search', 'actions', 'menu'];
  var FALLBACK_PARTS = { arrow: true, subtitle: true, status: true, after: true, search: true, actions: true, menu: false };
  var hasOwn = Object.prototype.hasOwnProperty;

  /* База ассетов — по адресу самого скрипта: работает с любой страницы и по file:// */
  var cs = document.currentScript;
  if (!cs) {
    var ss = document.getElementsByTagName('script');
    for (var i = ss.length - 1; i >= 0; i--) {
      if (/molecules\/base\/header-content\/header-content\.js/.test(ss[i].src || '')) { cs = ss[i]; break; }
    }
  }
  if (!cs) {
    var ss2 = document.getElementsByTagName('script');
    for (var j = ss2.length - 1; j >= 0; j--) {
      if (/header-content\.js/.test(ss2[j].src || '')) { cs = ss2[j]; break; }
    }
  }
  var HB = (cs && cs.src) ? cs.src.replace(/header-content\.js.*$/, '') : '';

  var U = window.DSBlockUtil;
  var isEl = U.isEl, toList = U.toList, clone = U.clone, merge = U.merge, esc = U.esc;
  function baseConfig() { return U.config(BASE_ID); }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = clone(FALLBACK_PARTS);
    for (var i = 0; i < PARTS.length; i++) if (cfg.parts[PARTS[i]] === undefined) cfg.parts[PARTS[i]] = FALLBACK_PARTS[PARTS[i]];
    if (Object.prototype.toString.call(cfg.actions) !== '[object Array]') cfg.actions = [];
    if (cfg.menu && typeof cfg.menu === 'object') {
      if (Object.prototype.toString.call(cfg.menu.items) !== '[object Array]') cfg.menu.items = [];
    } else if (cfg.menu !== null) cfg.menu = null;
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
  function iconMarkup(icon, size) {
    var v = iconValue(icon);
    if (!v) return '';
    if (v.source === 'material') return '<span class="material-icons" aria-hidden="true">' + esc(v.name) + '</span>';
    var px = size === '6x' ? '24' : '20';
    return '<img data-hc-icon="' + esc(v.name) + '" width="' + px + '" height="' + px + '" alt="">';
  }

  /* Подстановка иконок: <img data-hc-icon="arrow-back"> -> HB + icon-arrow-back.svg */
  function apply(root) {
    var scope = root || document;
    if (isEl(scope) && scope.matches && scope.matches('img[data-hc-icon]')) {
      if (!scope.getAttribute('src')) scope.src = HB + 'icon-' + scope.getAttribute('data-hc-icon') + '.svg';
      return;
    }
    var list = scope.querySelectorAll ? scope.querySelectorAll('img[data-hc-icon]') : [];
    for (var k = 0; k < list.length; k++) {
      var img = list[k];
      if (img.getAttribute('src')) continue;
      img.src = HB + 'icon-' + img.getAttribute('data-hc-icon') + '.svg';
    }
  }

  function isSearchHost(host) { return !!(host && host.querySelector('.hc-search') && host.querySelector('.hc__search')); }
  function isSearchCustom(host) {
    if (!host) return false;
    if (host.hasAttribute && host.hasAttribute('data-hc-search-custom')) return true;
    var cfg = host.__hcConfig;
    return !!(cfg && cfg.search && cfg.search.custom);
  }
  /* Поиск-фильтр таблицы (data-hc-search-keep): поле не закрывается кликом вне него и Esc вне поля —
     остаётся открытым, пока пользователь отмечает строки, сортирует, работает с полем/таблицей.
     Закрывается только крестиком «Закрыть поиск» и Esc в поле ввода (и при рендере шапки заново). */
  function isSearchKeep(host) {
    return !!(host && host.hasAttribute && host.hasAttribute('data-hc-search-keep'));
  }
  function closeSearch(root, restoreFocus) {
    var host = root && root.closest ? root.closest('.hc[data-hc-rendered]') : root;
    if (!host || !isSearchHost(host)) return false;
    if (isSearchCustom(host)) return false;
    var field = host.querySelector('.hc-search');
    if (!field || field.hidden) return false;
    field.hidden = true;
    var btn = host.querySelector('.hc__search');
    if (btn) btn.hidden = false;
    var input = field.querySelector('.hc-search__input');
    if (input) input.value = '';
    var clear = field.querySelector('.hc-search__clear');
    if (clear) clear.hidden = true;
    if (restoreFocus && btn) btn.focus();
    emitSearch(host, { state: 'close', value: '' });
    return true;
  }
  function closeAllSearch(except, force) {
    var hosts = document.querySelectorAll('.hc[data-hc-rendered]');
    for (var h = 0; h < hosts.length; h++) {
      if (hosts[h] === except) continue;
      if (!force && isSearchKeep(hosts[h])) continue;
      closeSearch(hosts[h], false);
    }
  }

  /* Переключатели частей: set(root, {arrow:false, ...}) -> data-hc-*="off" */
  function set(root, parts) {
    if (!root || !parts) return;
    for (var k in parts) {
      if (PARTS.indexOf(k) === -1) continue;
      if (parts[k]) root.removeAttribute('data-hc-' + k);
      else root.setAttribute('data-hc-' + k, 'off');
    }
    if (parts.search === false) closeSearch(root, false);
    if (parts.menu === false || parts.actions === false) {
      var menus = root.querySelectorAll ? root.querySelectorAll('.hc__menu') : [];
      for (var m = 0; m < menus.length; m++) closeMenu(menus[m], false);
    }
  }

  /* Настройки разновидности для статической разметки: .hc[data-ds-block="<id>"] -> parts */
  function configFor(el) {
    if (!isEl(el) || !el.getAttribute) return null;
    var id = el.getAttribute('data-ds-block');
    if (!id || !window.DSBlocks || typeof window.DSBlocks.config !== 'function') return null;
    try { return window.DSBlocks.config(id) || null; } catch (e) { return null; }
  }

  function applyConfigs(root) {
    var scope = root || document;
    var list = [];
    if (isEl(scope) && scope.matches && scope.matches('.hc[data-ds-block]')) list.push(scope);
    if (scope.querySelectorAll) list = list.concat(toList(scope.querySelectorAll('.hc[data-ds-block]')));
    for (var c = 0; c < list.length; c++) {
      var el = list[c];
      if (el.hasAttribute('data-hc-rendered')) continue;
      var cfg = configFor(el);
      if (cfg && cfg.parts) set(el, cfg.parts);
    }
  }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-hc-config');
    if (raw) {
      try { var parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') cfg = merge(cfg, parsed); } catch (e) { /* некорректный JSON — оставляем дефолты */ }
    }
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = clone(FALLBACK_PARTS);
    for (var i = 0; i < PARTS.length; i++) {
      var p = PARTS[i];
      if (host.hasAttribute('data-hc-' + p)) {
        var v = String(host.getAttribute('data-hc-' + p));
        cfg.parts[p] = !(v === 'off' || v === 'false');
      }
    }
    if (host.hasAttribute('data-hc-title')) cfg.title = host.getAttribute('data-hc-title');
    if (host.hasAttribute('data-hc-subtitle-text')) cfg.subtitle = host.getAttribute('data-hc-subtitle-text');
    if (host.hasAttribute('data-hc-status-text') || host.hasAttribute('data-hc-status-class')) {
      if (!cfg.status || typeof cfg.status !== 'object') cfg.status = {};
      if (host.hasAttribute('data-hc-status-text')) cfg.status.label = host.getAttribute('data-hc-status-text');
      if (host.hasAttribute('data-hc-status-class')) cfg.status.className = host.getAttribute('data-hc-status-class');
    }
    if (host.hasAttribute('data-hc-after-text') || host.hasAttribute('data-hc-after-icon')) {
      if (!cfg.after || typeof cfg.after !== 'object') cfg.after = {};
      if (host.hasAttribute('data-hc-after-text')) cfg.after.text = host.getAttribute('data-hc-after-text');
      if (host.hasAttribute('data-hc-after-icon')) cfg.after.icon = host.getAttribute('data-hc-after-icon');
    }
    if (host.hasAttribute('data-hc-search-placeholder') || host.hasAttribute('data-hc-search-label') ||
        host.hasAttribute('data-hc-search-title') || host.hasAttribute('data-hc-search-id') ||
        host.hasAttribute('data-hc-search-status-id') || host.hasAttribute('data-hc-search-custom')) {
      if (!cfg.search || typeof cfg.search !== 'object') cfg.search = {};
      if (host.hasAttribute('data-hc-search-placeholder')) cfg.search.placeholder = host.getAttribute('data-hc-search-placeholder');
      if (host.hasAttribute('data-hc-search-label')) cfg.search.ariaLabel = host.getAttribute('data-hc-search-label');
      if (host.hasAttribute('data-hc-search-title')) cfg.search.title = host.getAttribute('data-hc-search-title');
      if (host.hasAttribute('data-hc-search-id')) cfg.search.fieldId = host.getAttribute('data-hc-search-id');
      if (host.hasAttribute('data-hc-search-status-id')) cfg.search.statusId = host.getAttribute('data-hc-search-status-id');
      if (host.hasAttribute('data-hc-search-custom')) cfg.search.custom = true;
    }
    return normalizeConfig(cfg);
  }

  var attrsHtml = U.attrsHtml;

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
    var icon = iconValue(a.icon);
    var iconOnly = !!a.iconOnly;
    var attrs = {};
    if (a.attrs && typeof a.attrs === 'object') for (var k in a.attrs) if (hasOwn.call(a.attrs, k)) attrs[k] = a.attrs[k];
    if (a.elId) attrs.id = a.elId;
    if (a.hidden) attrs.hidden = true;
    if (a.disabled) attrs.disabled = true;
    if (a.title) attrs.title = a.title;
    if (a.ariaLabel) attrs['aria-label'] = a.ariaLabel;
    if (iconOnly && !attrs['aria-label']) attrs['aria-label'] = a.label || key;
    if (iconOnly && !attrs.title) attrs.title = a.label || key;
    attrs['data-hc-action'] = key;
    var html = '<button type="button" class="' + esc(buttonClasses(a.style, iconOnly)) + '"' + attrsHtml(attrs) + '>';
    if (iconOnly) {
      html += '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
    } else {
      if (icon && a.iconPosition !== 'right') html += '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
      html += '<span class="ds-btn__label">' + esc(a.label || key) + '</span>';
      if (icon && a.iconPosition === 'right') html += '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
    }
    if (a.badge && a.badge.className) {
      html += '<span class="' + esc(a.badge.className) + '"' +
        (a.badge.id ? ' id="' + esc(a.badge.id) + '"' : '') +
        (a.badge.hidden ? ' hidden' : '') + ' aria-hidden="true"></span>';
    }
    html += '</button>';
    return html;
  }

  function renderMenu(menu) {
    if (!menu || typeof menu !== 'object') return '';
    var items = (Object.prototype.toString.call(menu.items) === '[object Array]') ? menu.items : [];
    var pending = menu.pendingLabel || '';
    if (!items.length && !pending) return '';
    var aria = menu.ariaLabel || 'Дополнительные действия';
    var icon = menu.icon || { source: 'base', name: 'more-vert' };
    var html = '<div class="hc__menu">';
    html += '<button type="button" class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text hc__menu-toggle" aria-haspopup="menu" aria-expanded="false" aria-label="' + esc(aria) + '" title="' + esc(aria) + '">' +
      '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(icon) + '</span></span></button>';
    html += '<div class="ds-menu-container hc__menu-popover" role="menu" hidden>';
    if (items.length) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i] || {};
        if (it.divider) { html += '<div class="ds-divider"></div>'; continue; }
        var iattrs = {};
        if (it.attrs && typeof it.attrs === 'object') for (var k in it.attrs) if (hasOwn.call(it.attrs, k)) iattrs[k] = it.attrs[k];
        if (it.action) iattrs['data-hc-action'] = it.action;
        if (it.pending) iattrs['data-hc-pending'] = 'true';
        if (it.disabled) iattrs['aria-disabled'] = 'true';
        html += '<div class="ds-menu-item hc__menu-item' + (it.negative ? ' hc__menu-item--negative' : '') + (it.accent ? ' hc__menu-item--accent' : '') + '" role="menuitem" tabindex="0"' + attrsHtml(iattrs) + '>' +
          (it.icon ? '<span class="ds-menu-item__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(it.icon) + '</span></span>' : '') +
          '<span class="ds-menu-item__label">' + esc(it.label || it.action || '') + '</span>' +
          /* иконка справа (Menu item/Element right): ей помечают пункт, который откроется в новой вкладке */
          (it.trailingIcon ? '<span class="ds-menu-item__element-right"><span class="ds-menu-item__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(it.trailingIcon) + '</span></span></span>' : '') +
          '</div>';
      }
    } else {
      html += '<div class="ds-menu-item hc__menu-item" role="menuitem" tabindex="0" aria-disabled="true" data-hc-pending="true">' +
        '<span class="ds-menu-item__label">' + esc(pending) + '</span></div>';
    }
    html += '</div></div>';
    return html;
  }

  function renderSearch(search) {
    search = (search && typeof search === 'object') ? search : {};
    var label = search.ariaLabel || search.label || 'Поиск';
    var title = search.title || label;
    var placeholder = search.placeholder || '';
    var clearLabel = search.clearLabel || 'Очистить';
    var closeLabel = search.closeLabel || 'Закрыть поиск';
    var fieldId = search.fieldId || '';
    var statusId = search.statusId || '';
    return '<span class="ds-search ds-search--xs hc__search" role="button" tabindex="0" aria-label="' + esc(label) + '" title="' + esc(title) + '">' +
        '<span class="ds-search__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup('search') + '</span></span>' +
      '</span>' +
      '<span class="ds-search ds-search--s hc-search"' + (fieldId ? ' id="' + esc(fieldId) + '"' : '') + ' hidden>' +
        '<span class="ds-search__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup('search') + '</span></span>' +
        '<input class="ds-search__label hc-search__input" type="text" placeholder="' + esc(placeholder) + '" aria-label="' + esc(label) + '" autocomplete="off">' +
        '<span class="hc-search__clear" role="button" tabindex="0" aria-label="' + esc(clearLabel) + '" hidden>' +
          '<span class="ds-icon-size ds-icon-size--5x ds-icon-size--state">' + iconMarkup('close') + '</span></span>' +
        '<span class="ds-search__right-icon"><span class="ds-divider"></span>' +
          '<span class="hc-search__close" role="button" tabindex="0" aria-label="' + esc(closeLabel) + '">' +
            '<span class="ds-icon-size ds-icon-size--5x ds-icon-size--state">' + iconMarkup('search-off') + '</span>' +
          '</span></span>' +
      '</span>' +
      (statusId ? '<span class="hc-search__status" id="' + esc(statusId) + '" role="status" aria-live="polite"></span>' : '');
  }

  function collectLightSlots(host) {
    var out = {};
    if (!host || !host.children) return out;
    var kids = toList(host.children);
    for (var i = 0; i < kids.length; i++) {
      var node = kids[i];
      var key = node.getAttribute && node.getAttribute('data-hc-slot');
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
      var target = key === 'actions' ? host.querySelector('.hc__actions') : host.querySelector('[data-hc-slot="' + String(key).replace(/"/g, '') + '"]');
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

  function template(cfg, slots) {
    var title = cfg.title === null || cfg.title === undefined ? '' : String(cfg.title);
    var subtitle = cfg.subtitle === null || cfg.subtitle === undefined ? '' : String(cfg.subtitle);
    var subtitleHtml = subtitle ? '<span class="ds-text-ui__label-up hc__subtitle">' + esc(subtitle) + '</span>' : '';
    var statusHtml = '';
    if (cfg.status && cfg.status.label) {
      var statusCls = cfg.status.className || 'ds-status ds-status--accent ds-status--filled';
      statusHtml = '<span class="' + esc(statusCls) + ' hc__status"><span class="ds-status__label">' + esc(cfg.status.label) + '</span></span>';
    }
    var afterHtml = '';
    if (cfg.after && (cfg.after.text || cfg.after.icon)) {
      var afterIcon = cfg.after.icon ? '<span class="ds-text-ui__element-right"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(cfg.after.icon) + '</span></span>' : '';
      afterHtml = '<span class="ds-text-ui hc__addition"><span class="ds-text-ui__content"><span class="ds-text-ui__list-item">' + esc(cfg.after.text || '') + '</span></span>' + afterIcon + '</span>';
    }
    var extraSlot = (slots && slots.extra && slots.extra.length) ? '<span class="hc__extra" data-hc-slot="extra"></span>' : '';
    var actionsHtml = '';
    var actions = cfg.actions || [];
    for (var i = 0; i < actions.length; i++) actionsHtml += renderAction(actions[i], i);
    return '<div class="hc__left">' +
        '<div class="ds-text-ui hc__title">' +
          '<span class="ds-text-ui__element-left hc__back" role="button" tabindex="0" aria-label="Назад">' +
            '<span class="ds-icon-size ds-icon-size--6x ds-icon-size--state">' + iconMarkup('arrow-back', '6x') + '</span>' +
          '</span>' +
          '<span class="ds-text-ui__content">' + subtitleHtml +
            '<span class="ds-text-ui__list-item hc__heading">' + esc(title) + '</span>' +
          '</span>' +
        '</div>' +
        '<div class="hc__after">' + statusHtml + afterHtml + extraSlot + '</div>' +
      '</div>' +
      '<div class="hc__right">' +
        renderSearch(cfg.search) +
        '<div class="ds-btn-group ds-btn-group--horizontal hc__actions">' + actionsHtml + renderMenu(cfg.menu) + '</div>' +
      '</div>';
  }

  function render(host, config, slots) {
    if (!host) return null;
    var lightSlots = collectLightSlots(host);
    var cfg = normalizeConfig(config);
    var allSlots = collectSlots(cfg, slots, lightSlots);
    host.innerHTML = template(cfg, allSlots);
    host.classList.add('hc');
    host.setAttribute('data-hc-rendered', '1');
    host.__hcConfig = cfg;
    host.__hcSlots = allSlots;
    set(host, cfg.parts);
    apply(host);
    fillSlots(host, allSlots);
    var detail = { blockId: host.getAttribute('data-ds-block') || BASE_ID, config: cfg };
    var ev = null;
    try { ev = new CustomEvent('header-content-rendered', { bubbles: true, detail: detail }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('header-content-rendered', true, false, detail); }
    host.dispatchEvent(ev);
    return cfg;
  }
  function update(host, config, slots) { return render(host, config, slots); }

  function isLegacyStatic(el) {
    if (el.hasAttribute('data-hc-host') || el.hasAttribute('data-hc-render')) return false;
    if (!el.classList || !el.classList.contains('hc')) return false;
    var kids = el.children;
    for (var i = 0; i < kids.length; i++) {
      if (!kids[i].hasAttribute || !kids[i].hasAttribute('data-hc-slot')) return true;
    }
    return false;
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-hc-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-hc-rendered])')));
    for (var i = 0; i < list.length; i++) {
      if (isLegacyStatic(list[i])) continue;
      render(list[i], readHostConfig(list[i]));
    }
  }

  function emitAction(host, detail) {
    detail = detail || {};
    detail.blockId = host.getAttribute('data-ds-block') || BASE_ID;
    detail.config = host.__hcConfig || null;
    var ev = null;
    try { ev = new CustomEvent('header-content-action', { bubbles: true, detail: detail }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('header-content-action', true, false, detail); }
    host.dispatchEvent(ev);
    var hooks = host.__hcConfig && host.__hcConfig.hooks;
    if (hooks && typeof hooks.onAction === 'function') { try { hooks.onAction(detail, host); } catch (e) { /* hook не должен ломать блок */ } }
  }
  function emitSearch(host, detail) {
    detail = detail || {};
    detail.blockId = host.getAttribute('data-ds-block') || BASE_ID;
    detail.config = host.__hcConfig || null;
    var ev = null;
    try { ev = new CustomEvent('header-content-search', { bubbles: true, detail: detail }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('header-content-search', true, false, detail); }
    host.dispatchEvent(ev);
    var hooks = host.__hcConfig && host.__hcConfig.hooks;
    if (hooks && typeof hooks.onSearch === 'function') { try { hooks.onSearch(detail, host); } catch (e) { /* hook не должен ломать блок */ } }
  }

  function openSearch(host) {
    if (!host || isSearchCustom(host)) return;
    var btn = host.querySelector('.hc__search');
    var field = host.querySelector('.hc-search');
    if (!btn || !field) return;
    closeAllSearch(host, true);
    btn.hidden = true;
    field.hidden = false;
    var input = field.querySelector('.hc-search__input');
    if (input) input.focus();
    emitSearch(host, { state: 'open', value: input ? input.value : '' });
  }
  function clearSearch(host) {
    if (!host || isSearchCustom(host)) return;
    var field = host.querySelector('.hc-search');
    var input = field && field.querySelector('.hc-search__input');
    if (!input) return;
    input.value = '';
    var clear = field.querySelector('.hc-search__clear');
    if (clear) clear.hidden = true;
    input.focus();
    emitSearch(host, { state: 'input', value: '' });
  }
  function syncSearchClear(host, input) {
    var clear = host.querySelector('.hc-search__clear');
    if (clear) clear.hidden = !input.value;
  }

  /* ── Меню дополнительных действий (.hc__menu) ─────────────────────────── */
  function menuHost(el) {
    var node = el;
    while (node && node !== document) {
      if (node.classList && node.classList.contains('hc__menu')) return node;
      node = node.parentNode;
    }
    return null;
  }
  function menuPopover(host) { return host ? host.querySelector('.hc__menu-popover') : null; }
  function menuToggle(host) { return host ? host.querySelector('.hc__menu-toggle') : null; }
  function menuItems(host) {
    if (!host) return [];
    return toList(host.querySelectorAll('.hc__menu-item')).filter(function (it) {
      return it.getAttribute('aria-disabled') !== 'true';
    });
  }
  function isHidden(el) { return !el || el.hasAttribute('hidden'); }
  function closeMenu(host, focusToggle) {
    if (!host) return;
    var pop = menuPopover(host), btn = menuToggle(host);
    if (!pop || isHidden(pop)) return;
    pop.hidden = true;
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      if (focusToggle) btn.focus();
    }
  }
  function closeAllMenus(except) {
    var hosts = document.querySelectorAll('.hc__menu');
    for (var h = 0; h < hosts.length; h++) if (hosts[h] !== except) closeMenu(hosts[h], false);
  }
  function openMenu(host, focusFirst) {
    var pop = menuPopover(host), btn = menuToggle(host);
    if (!pop) return;
    closeAllMenus(host);
    pop.hidden = false;
    if (btn) btn.setAttribute('aria-expanded', 'true');
    if (focusFirst) {
      var items = menuItems(host);
      if (items.length) items[0].focus();
      else if (btn) btn.focus();
    }
  }
  function toggleMenu(host) {
    var pop = menuPopover(host);
    if (!pop) return;
    if (isHidden(pop)) openMenu(host, true);
    else closeMenu(host, true);
  }

  var menusBound = false;
  function bindMenus() {
    if (menusBound) return;
    menusBound = true;

    document.addEventListener('click', function (e) {
      var t = e.target;
      var host = menuHost(t);
      if (host) {
        var toggle = t.closest ? t.closest('.hc__menu-toggle') : null;
        if (toggle && host.contains(toggle)) { toggleMenu(host); return; }
        var item = t.closest ? t.closest('.hc__menu-item') : null;
        if (item && host.contains(item)) {
          if (item.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
          closeMenu(host, false);
          return;
        }
      }
      closeAllMenus(null);
    });

    document.addEventListener('keydown', function (e) {
      var t = e.target;
      var host = menuHost(t);
      if (host) {
        var toggle = t.closest ? t.closest('.hc__menu-toggle') : null;
        if (toggle && host.contains(toggle)) {
          if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
            var pop0 = menuPopover(host);
            if (isHidden(pop0)) { e.preventDefault(); openMenu(host, true); }
            else if (e.key === 'ArrowDown') { e.preventDefault(); var it0 = menuItems(host); if (it0.length) it0[0].focus(); }
          }
          return;
        }
        var pop = menuPopover(host);
        if (pop && !isHidden(pop)) {
          var items = menuItems(host);
          var idx = items.indexOf(t);
          if (e.key === 'Escape') { e.preventDefault(); closeMenu(host, true); return; }
          if (e.key === 'Tab') { closeMenu(host, false); return; }
          if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) items[(idx + 1) % items.length].focus(); return; }
          if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) items[(idx - 1 + items.length) % items.length].focus(); return; }
          if (e.key === 'Home') { e.preventDefault(); if (items.length) items[0].focus(); return; }
          if (e.key === 'End') { e.preventDefault(); if (items.length) items[items.length - 1].focus(); return; }
          if ((e.key === 'Enter' || e.key === ' ') && idx !== -1) { e.preventDefault(); items[idx].click(); return; }
        }
      }
      if (e.key === 'Escape') closeAllMenus(null);
    });

    document.addEventListener('focusin', function (e) {
      if (!menuHost(e.target)) closeAllMenus(null);
    });
  }

  var behaviorBound = false;
  function bindBehavior() {
    if (behaviorBound) return;
    behaviorBound = true;

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('.hc[data-hc-rendered]');
      if (!host) { closeAllSearch(null); return; }
      var searchBtn = t.closest('.hc__search');
      var clearBtn = t.closest('.hc-search__clear');
      var closeBtn = t.closest('.hc-search__close');
      if (searchBtn || clearBtn || closeBtn) {
        if (isSearchCustom(host)) return;
        if (searchBtn && host.contains(searchBtn)) { e.preventDefault(); openSearch(host); return; }
        if (clearBtn && host.contains(clearBtn)) { e.preventDefault(); clearSearch(host); return; }
        if (closeBtn && host.contains(closeBtn)) { e.preventDefault(); closeSearch(host, true); return; }
        return;
      }
      if (!t.closest('.hc-search')) closeAllSearch(null);

      var menuItem = t.closest('.hc__menu-item');
      if (menuItem && host.contains(menuItem)) {
        if (menuItem.getAttribute('aria-disabled') === 'true') return;
        var mAction = menuItem.getAttribute('data-hc-action') || '';
        if (!mAction && menuItem.hasAttribute('data-hc-pending')) return;
        emitAction(host, { action: mAction, label: (menuItem.textContent || '').replace(/^\s+|\s+$/g, ''), kind: 'menu' });
        return;
      }
      var actionBtn = t.closest('button[data-hc-action]');
      if (actionBtn && host.contains(actionBtn)) {
        if (actionBtn.disabled || actionBtn.hasAttribute('hidden')) return;
        emitAction(host, { action: actionBtn.getAttribute('data-hc-action'), label: (actionBtn.getAttribute('aria-label') || actionBtn.textContent || '').replace(/^\s+|\s+$/g, ''), kind: 'button' });
        return;
      }
      var back = t.closest('.hc__back');
      if (back && host.contains(back)) {
        emitAction(host, { action: 'back', label: back.getAttribute('aria-label') || 'Назад', kind: 'back' });
      }
    });

    document.addEventListener('keydown', function (e) {
      var t = e.target;
      var host = t && t.closest ? t.closest('.hc[data-hc-rendered]') : null;
      if (e.key === 'Escape') {
        if (host && isSearchCustom(host)) return;
        if (host && isSearchKeep(host)) {
          if (t.closest && t.closest('.hc-search')) { closeAllSearch(host, true); closeSearch(host, true); }
          return;
        }
        closeAllSearch(null);
        return;
      }
      if (!host) return;
      if (isSearchCustom(host)) return;
      if (e.key === 'Enter' || e.key === ' ') {
        var btn = t.closest('.hc__search');
        if (btn && host.contains(btn)) { e.preventDefault(); openSearch(host); return; }
        var clear = t.closest('.hc-search__clear');
        if (clear && host.contains(clear)) { e.preventDefault(); clearSearch(host); return; }
        var close = t.closest('.hc-search__close');
        if (close && host.contains(close)) { e.preventDefault(); closeSearch(host, true); return; }
        var back = t.closest('.hc__back');
        if (back && host.contains(back)) { e.preventDefault(); emitAction(host, { action: 'back', label: back.getAttribute('aria-label') || 'Назад', kind: 'back' }); return; }
      }
    });

    document.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.classList || !t.classList.contains('hc-search__input')) return;
      var host = t.closest('.hc[data-hc-rendered]');
      if (!host || isSearchCustom(host)) return;
      syncSearchClear(host, t);
      emitSearch(host, { state: 'input', value: t.value });
    });
  }

  function init() {
    bindMenus();
    bindBehavior();
    apply(document);
    applyConfigs(document);
    mountHosts(document);
  }

  window.HeaderContent = {
    __impl: IMPL,
    id: BASE_ID,
    parts: PARTS,
    apply: apply,
    set: set,
    applyConfigs: applyConfigs,
    render: render,
    mount: render,
    update: update,
    getConfig: function (host) { return host && host.__hcConfig ? host.__hcConfig : null; },
    closeMenus: function () { closeAllMenus(null); }
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
