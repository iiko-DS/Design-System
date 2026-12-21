/* linear-progress — базовая молекула DSBlocks: полоса хода операции (Linear progress Angular Material).
   Единственный источник HTML, CSS и поведения: molecules/base/linear-progress/.
   Контракт (docs/blocks-architecture.md, раздел 12):
     • разметку строит LinearProgress.render(host, config) / mount / update;
     • страница задаёт пустой хост [data-ds-block="molecules.base.linear-progress"] и параметры data-lp-*;
     • значение и показ — LinearProgress.set(host, {value, count, percentText, title}), show/hide.
   Публичный API: window.LinearProgress
     render/mount/update(host, config), set(host, opts), show(host), hide(host), isOpen(host),
     getConfig(host).
   События (bubbles): linear-progress-change {value,blockId}. */
(function () {
  'use strict';

  if (window.LinearProgress && window.LinearProgress.__impl === 'linear-progress') return;

  var IMPL = 'linear-progress';
  var BASE_ID = 'molecules.base.linear-progress';
  var hasOwn = Object.prototype.hasOwnProperty;
  var U = window.DSBlockUtil;
  if (!U) throw new Error('linear-progress: DSBlockUtil не загружен');
  var esc = U.esc, clone = U.clone, merge = U.merge, toList = U.toList, isEl = U.isEl;

  function baseConfig() { return U.config(BASE_ID); }
  function normValue(v) {
    var n = Number(v);
    if (!isFinite(n)) n = 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    cfg.value = normValue(cfg.value);
    cfg.title = cfg.title === null || cfg.title === undefined ? '' : String(cfg.title);
    cfg.count = cfg.count === null || cfg.count === undefined ? '' : String(cfg.count);
    if (cfg.percentText === undefined || cfg.percentText === null || cfg.percentText === '') cfg.percentText = null;
    else cfg.percentText = String(cfg.percentText);
    if (cfg.ariaLabel === undefined || cfg.ariaLabel === null || cfg.ariaLabel === '') cfg.ariaLabel = 'Ход операции';
    if (!cfg.ids || typeof cfg.ids !== 'object') cfg.ids = {};
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = { head: true, count: true, percent: true };
    if (cfg.parts.head === undefined) cfg.parts.head = true;
    if (cfg.parts.count === undefined) cfg.parts.count = true;
    if (cfg.parts.percent === undefined) cfg.parts.percent = true;
    cfg.open = !!cfg.open;
    return cfg;
  }

  function blockId(host) { return host.getAttribute('data-ds-block') || BASE_ID; }
  function emit(host, name, detail) { return U.emit(host, name, detail || {}, blockId(host)); }
  function idAttr(ids, key) { return ids[key] ? ' id="' + esc(ids[key]) + '"' : ''; }

  function template(cfg) {
    var ids = cfg.ids || {};
    var head = cfg.parts.head
      ? '<div class="lp__head">' +
          '<span class="lp__title ds-text-body-s-14-normal-medium" data-lp-title' + idAttr(ids, 'title') + '></span>' +
          (cfg.parts.count ? '<span class="lp__count ds-text-caption-l-12-normal-regular" data-lp-count' + idAttr(ids, 'count') + '></span>' : '') +
          (cfg.parts.percent ? '<span class="lp__pct ds-text-caption-l-12-normal-regular" data-lp-pct' + idAttr(ids, 'percent') + '></span>' : '') +
        '</div>'
      : '';
    return '<div class="lp" data-lp-root role="status" aria-live="polite"' + (cfg.open ? '' : ' hidden') + idAttr(ids, 'root') + '>' +
      head +
      '<div class="lp__bar" role="progressbar" data-lp-bar aria-label="' + esc(cfg.ariaLabel) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + cfg.value + '">' +
        '<div class="lp__buffer"><span class="lp__buffer-bar"></span></div>' +
        '<div class="lp__indicator" data-lp-indicator' + idAttr(ids, 'indicator') + '><span class="lp__indicator-inner"></span></div>' +
      '</div>' +
    '</div>';
  }

  function sync(host) {
    var cfg = host.__lpConfig;
    var root = host.querySelector('[data-lp-root]');
    if (!root) return;
    root.hidden = !cfg.open;
    var title = root.querySelector('[data-lp-title]');
    if (title) title.textContent = cfg.title;
    var count = root.querySelector('[data-lp-count]');
    if (count) count.textContent = cfg.count;
    var pct = root.querySelector('[data-lp-pct]');
    if (pct) pct.textContent = cfg.percentText !== null ? cfg.percentText : cfg.value + ' %';
    var bar = root.querySelector('[data-lp-bar]');
    if (bar) {
      bar.setAttribute('aria-label', cfg.ariaLabel);
      bar.setAttribute('aria-valuenow', String(cfg.value));
    }
    var ind = root.querySelector('[data-lp-indicator]');
    if (ind) ind.style.transform = 'scaleX(' + (cfg.value / 100) + ')';
  }

  function render(host, config) {
    if (!host) return null;
    var cfg = normalizeConfig(config);
    host.__lpConfig = cfg;
    host.innerHTML = template(cfg);
    host.setAttribute('data-lp-rendered', '1');
    host.classList.add('lp-host');
    var root = host.querySelector('[data-lp-root]');
    if (root) root.__lpHost = host;
    sync(host);
    return cfg;
  }
  function mount(host, config) { return render(host, config); }
  function update(host, config) { return render(host, config); }

  /* set — обновить значение/подписи без перерисовки; opts: {value, count, percentText, title};
     смена ids перестраивает разметку, чтобы id попали в узлы */
  function set(host, opts) {
    if (!host) return null;
    opts = opts && typeof opts === 'object' ? opts : {};
    if (!host.__lpConfig || !host.querySelector('[data-lp-root]') || (opts.ids && JSON.stringify(opts.ids) !== JSON.stringify(host.__lpConfig.ids || {}))) {
      return render(host, merge(host.__lpConfig || { open: true }, opts));
    }
    var cfg = host.__lpConfig;
    if (opts.value !== undefined) cfg.value = normValue(opts.value);
    if (opts.count !== undefined && opts.count !== null) cfg.count = String(opts.count);
    if (opts.percentText !== undefined) cfg.percentText = opts.percentText === null ? null : String(opts.percentText);
    if (opts.title !== undefined && opts.title !== null) cfg.title = String(opts.title);
    if (opts.ariaLabel !== undefined && opts.ariaLabel !== null) cfg.ariaLabel = String(opts.ariaLabel);
    sync(host);
    emit(host, 'linear-progress-change', { value: cfg.value });
    return cfg;
  }
  function show(host) {
    if (!host || !host.__lpConfig) return null;
    var was = host.__lpConfig.open;
    host.__lpConfig.open = true;
    sync(host);
    return host.__lpConfig;
  }
  function hide(host) {
    if (!host || !host.__lpConfig) return null;
    host.__lpConfig.open = false;
    sync(host);
    return host.__lpConfig;
  }
  function isOpen(host) {
    if (!host || !host.__lpConfig) return false;
    var root = host.querySelector('[data-lp-root]');
    return !!(root && !root.hidden);
  }
  function getConfig(host) { return host && host.__lpConfig ? clone(host.__lpConfig) : null; }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-lp-config');
    if (raw) { try { var parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') cfg = merge(cfg, parsed); } catch (e) { /* дефолты */ } }
    if (host.hasAttribute('data-lp-value')) cfg.value = host.getAttribute('data-lp-value');
    if (host.hasAttribute('data-lp-title')) cfg.title = host.getAttribute('data-lp-title');
    if (host.hasAttribute('data-lp-count')) cfg.count = host.getAttribute('data-lp-count');
    if (host.hasAttribute('data-lp-percent')) cfg.percentText = host.getAttribute('data-lp-percent');
    if (host.hasAttribute('data-lp-aria-label')) cfg.ariaLabel = host.getAttribute('data-lp-aria-label');
    if (host.hasAttribute('data-lp-open')) cfg.open = true;
    return normalizeConfig(cfg);
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-lp-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-lp-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], readHostConfig(list[i]));
  }

  function init() { mountHosts(document); }

  window.LinearProgress = {
    __impl: IMPL,
    id: BASE_ID,
    render: render,
    mount: mount,
    update: update,
    set: set,
    show: show,
    hide: hide,
    isOpen: isOpen,
    getConfig: getConfig
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
