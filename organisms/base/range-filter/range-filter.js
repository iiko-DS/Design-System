/* range-filter — базовый организм DSBlocks: диапазонный фильтр числового столбца.
   Единственный источник HTML, CSS и поведения: organisms/base/range-filter/.
   Контракт (docs/blocks-architecture.md, раздел 12):
     • разметку строит RangeFilter.render(host, config) / mount / update;
     • страница задаёт пустой хост [data-ds-block="organisms.base.range-filter"] и открывает
       RangeFilter.open(host, anchor, config); закрытие — «Применить», «Сбросить», Esc, клик снаружи.
   Публичный API: window.RangeFilter
     render/mount/update(host, config), open(host, anchor, config), close(host, reason), isOpen(host),
     getConfig(host).
   События (bubbles): range-filter-open {blockId}, range-filter-close {reason,blockId},
                       range-filter-apply {zero,from,to,fromRaw,toRaw,blockId},
                       range-filter-reset {blockId}. */
(function () {
  'use strict';

  if (window.RangeFilter && window.RangeFilter.__impl === 'range-filter') return;

  var IMPL = 'range-filter';
  var BASE_ID = 'organisms.base.range-filter';
  var hasOwn = Object.prototype.hasOwnProperty;
  var U = window.DSBlockUtil;
  if (!U) throw new Error('range-filter: DSBlockUtil не загружен');
  var esc = U.esc, clone = U.clone, merge = U.merge, toList = U.toList, isEl = U.isEl;

  function baseConfig() { return U.config(BASE_ID); }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    if (!cfg.labels || typeof cfg.labels !== 'object') cfg.labels = {};
    var def = {
      from: 'От', to: 'До', fromAria: 'Значение от', toAria: 'Значение до', zero: 'Нулевая сумма',
      reset: 'Сбросить', apply: 'Применить', errorNumber: 'Введите число', errorRange: 'Больше «До»'
    };
    for (var k in def) if (hasOwn.call(def, k) && !cfg.labels[k]) cfg.labels[k] = def[k];
    if (!cfg.footer || typeof cfg.footer !== 'object') cfg.footer = {};
    cfg.footer = merge({ reset: cfg.labels.reset, apply: cfg.labels.apply, resetStyle: 'neutral-outlined', applyStyle: 'accent-filled' }, cfg.footer);
    cfg.ariaLabel = cfg.ariaLabel || 'Фильтр';
    cfg.width = cfg.width || '240px';
    cfg.align = cfg.align === 'end' ? 'end' : 'start';
    cfg.gap = cfg.gap === undefined || cfg.gap === null ? 4 : Number(cfg.gap) || 0;
    cfg.zIndex = cfg.zIndex === undefined || cfg.zIndex === null ? 440 : Number(cfg.zIndex) || 440;
    cfg.zero = !!cfg.zero;
    cfg.fromRaw = cfg.fromRaw === null || cfg.fromRaw === undefined ? '' : String(cfg.fromRaw);
    cfg.toRaw = cfg.toRaw === null || cfg.toRaw === undefined ? '' : String(cfg.toRaw);
    cfg.from = cfg.from === undefined ? null : cfg.from;
    cfg.to = cfg.to === undefined ? null : cfg.to;
    cfg.closeOnApply = cfg.closeOnApply !== false;
    cfg.closeOnReset = cfg.closeOnReset !== false;
    cfg.closeOnEsc = cfg.closeOnEsc !== false;
    cfg.closeOnOutside = cfg.closeOnOutside !== false;
    cfg.closeOnScroll = cfg.closeOnScroll === true;
    cfg.open = !!cfg.open;
    return cfg;
  }

  function blockId(host) { return host.getAttribute('data-ds-block') || BASE_ID; }
  function emit(host, name, detail) { return U.emit(host, name, detail || {}, blockId(host)); }
  function rootOf(host) { return host ? host.querySelector('[data-rf-root]') : null; }
  function btnClass(style) {
    var p = String(style || 'neutral-outlined').split('-');
    return 'ds-btn ds-btn--s ds-btn--' + (p[0] || 'neutral') + ' ds-btn--' + (p[1] || 'outlined');
  }
  function parseInput(raw) {
    var s = String(raw === null || raw === undefined ? '' : raw).trim().replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
    if (!s) return { empty: true, value: null, invalid: false };
    if (!/^-?\d+(?:\.\d+)?$/.test(s)) return { empty: false, value: null, invalid: true };
    var n = Number(s);
    if (!isFinite(n)) return { empty: false, value: null, invalid: true };
    return { empty: false, value: n, invalid: false };
  }

  function template(cfg) {
    function field(key) {
      var isFrom = key === 'from';
      var label = isFrom ? cfg.labels.from : cfg.labels.to;
      var aria = isFrom ? cfg.labels.fromAria : cfg.labels.toAria;
      return '<div class="ds-input-number ds-input-number--s rf__num" data-rf-field="' + key + '">' +
        '<div class="ds-input ds-input--s" data-rf-box="' + key + '">' +
          '<div class="ds-input__frame"><div class="ds-input__content">' +
            '<input class="ds-input__field" type="text" inputmode="decimal" data-rf-input="' + key + '" placeholder="' + esc(label) + '" aria-label="' + esc(aria) + '" autocomplete="off">' +
          '</div></div>' +
        '</div>' +
        '<div class="ds-input__support-row"><span class="ds-input__support" data-rf-support="' + key + '" hidden></span></div>' +
      '</div>';
    }
    return '<div class="rf ds-menu-container" data-rf-root role="menu" aria-label="' + esc(cfg.ariaLabel) + '" hidden>' +
      '<div class="rf__body">' +
        '<div class="rf__nums">' + field('from') + field('to') + '</div>' +
      '</div>' +
      '<div class="ds-menu-item rf__zero" data-rf-zero role="menuitemcheckbox" aria-checked="false">' +
        '<span class="ds-menu-item__checkbox"><label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox" data-rf-zero-input tabindex="-1"><span class="ds-checkbox__box"></span></label></span>' +
        '<span class="ds-menu-item__label">' + esc(cfg.labels.zero) + '</span>' +
      '</div>' +
      '<div class="ds-divider"></div>' +
      '<div class="ds-menu-container__button-group rf__buttons">' +
        '<button type="button" class="' + btnClass(cfg.footer.resetStyle) + '" data-rf-reset><span class="ds-btn__label">' + esc(cfg.footer.reset) + '</span></button>' +
        '<button type="button" class="' + btnClass(cfg.footer.applyStyle) + '" data-rf-apply><span class="ds-btn__label">' + esc(cfg.footer.apply) + '</span></button>' +
      '</div>' +
    '</div>';
  }

  function setError(host, key, on, msg) {
    var cfg = host.__rfConfig;
    var root = rootOf(host);
    if (!root) return;
    var box = root.querySelector('[data-rf-box="' + key + '"]');
    var inp = root.querySelector('[data-rf-input="' + key + '"]');
    var sup = root.querySelector('[data-rf-support="' + key + '"]');
    if (box) box.classList.toggle('ds-input--error', !!on);
    if (inp) inp.setAttribute('aria-invalid', on ? 'true' : 'false');
    if (sup) {
      sup.textContent = on && msg ? msg : cfg.labels.errorNumber;
      sup.hidden = !on;
    }
  }
  function isDirty(host) {
    var d = host.__rfDraft, ini = host.__rfInitial;
    if (!d || !ini) return false;
    if (!!d.zero !== !!ini.zero) return true;
    if (d.zero) return false;
    return (d.fromRaw || '') !== (ini.fromRaw || '') || (d.toRaw || '') !== (ini.toRaw || '');
  }
  function sync(host) {
    var cfg = host.__rfConfig;
    var root = rootOf(host);
    if (!cfg || !root) return;
    root.hidden = !cfg.open;
    root.setAttribute('aria-label', cfg.ariaLabel);
    root.style.width = cfg.width;
    root.style.zIndex = String(cfg.zIndex);
    var d = host.__rfDraft || { zero: false, fromRaw: '', toRaw: '' };
    var zeroInp = root.querySelector('[data-rf-zero-input]');
    var zeroRow = root.querySelector('[data-rf-zero]');
    if (zeroInp) zeroInp.checked = !!d.zero;
    if (zeroRow) {
      zeroRow.classList.toggle('ds-menu-item--checked', !!d.zero);
      zeroRow.setAttribute('aria-checked', d.zero ? 'true' : 'false');
    }
    ['from', 'to'].forEach(function (k) {
      var inp = root.querySelector('[data-rf-input="' + k + '"]');
      var box = root.querySelector('[data-rf-box="' + k + '"]');
      var val = k === 'from' ? (d.fromRaw || '') : (d.toRaw || '');
      if (inp && inp.value !== val) inp.value = val;
      if (inp) inp.disabled = !!d.zero;
      if (box) box.classList.toggle('ds-input--disabled', !!d.zero);
      if (d.zero) setError(host, k, false);
    });
    var applyBtn = root.querySelector('[data-rf-apply]');
    if (applyBtn) applyBtn.disabled = !isDirty(host);
  }

  function position(host, anchor) {
    var cfg = host.__rfConfig;
    var root = rootOf(host);
    if (!cfg || !root || !anchor || !anchor.getBoundingClientRect) return;
    root.style.width = cfg.width;
    root.style.zIndex = String(cfg.zIndex);
    var ar = anchor.getBoundingClientRect();
    var w = root.offsetWidth || parseInt(cfg.width, 10) || 240;
    var h = root.offsetHeight || 240;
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

  function build(host) {
    var cfg = host.__rfConfig;
    host.innerHTML = template(cfg);
    host.setAttribute('data-rf-rendered', '1');
    host.classList.add('rf-host');
    var root = rootOf(host);
    if (!root) return;
    root.__rfHost = host;
    root.addEventListener('click', function (e) { onRootClick(host, e); });
    ['from', 'to'].forEach(function (k) {
      var inp = root.querySelector('[data-rf-input="' + k + '"]');
      if (!inp) return;
      inp.addEventListener('input', function () {
        if (k === 'from') host.__rfDraft.fromRaw = inp.value; else host.__rfDraft.toRaw = inp.value;
        setError(host, k, false);
        ['from', 'to'].forEach(function (k2) {
          var sup = root.querySelector('[data-rf-support="' + k2 + '"]');
          if (sup && !sup.hidden && sup.textContent === host.__rfConfig.labels.errorRange) setError(host, k2, false);
        });
        sync(host);
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); apply(host); }
      });
    });
    var zeroInp = root.querySelector('[data-rf-zero-input]');
    if (zeroInp) zeroInp.addEventListener('change', function () { setZero(host, zeroInp.checked); });
  }

  function setZero(host, checked) {
    host.__rfDraft.zero = !!checked;
    if (checked) { host.__rfDraft.fromRaw = ''; host.__rfDraft.toRaw = ''; }
    sync(host);
  }

  function render(host, config) {
    if (!host) return null;
    var cfg = normalizeConfig(config);
    host.__rfConfig = cfg;
    host.__rfRaw = config === undefined ? {} : config;
    host.__rfDraft = { zero: !!cfg.zero, fromRaw: cfg.fromRaw || '', toRaw: cfg.toRaw || '' };
    host.__rfInitial = clone(host.__rfDraft);
    build(host);
    sync(host);
    return cfg;
  }
  function mount(host, config) { return render(host, config); }
  function update(host, config) { return render(host, config); }

  function open(host, anchor, config) {
    if (!host) return null;
    var raw = merge(host.__rfRaw || {}, config || {});
    host.__rfRaw = raw;
    var cfg = normalizeConfig(raw);
    host.__rfConfig = cfg;
    host.__rfDraft = { zero: !!cfg.zero, fromRaw: cfg.fromRaw || '', toRaw: cfg.toRaw || '' };
    host.__rfInitial = clone(host.__rfDraft);
    host.__rfAnchor = anchor && anchor.nodeType === 1 ? anchor : null;
    cfg.open = false;
    build(host);
    cfg.open = true;
    sync(host);
    position(host, host.__rfAnchor);
    if (host.__rfAnchor) host.__rfAnchor.setAttribute('aria-expanded', 'true');
    emit(host, 'range-filter-open', {});
    return cfg;
  }
  function close(host, reason) {
    if (!host || !host.__rfConfig) return null;
    var cfg = host.__rfConfig;
    if (!cfg.open) return cfg;
    cfg.open = false;
    sync(host);
    var anchor = host.__rfAnchor;
    if (anchor && anchor.setAttribute && anchor.nodeType === 1) anchor.setAttribute('aria-expanded', 'false');
    host.__rfAnchor = null;
    emit(host, 'range-filter-close', { reason: reason || 'api' });
    return cfg;
  }
  function isOpen(host) { return !!(host && host.__rfConfig && host.__rfConfig.open); }
  function getConfig(host) { return host && host.__rfConfig ? clone(host.__rfConfig) : null; }

  function apply(host) {
    var cfg = host.__rfConfig;
    var root = rootOf(host);
    if (!cfg || !root) return;
    var applyBtn = root.querySelector('[data-rf-apply]');
    if (applyBtn && applyBtn.disabled) return;
    var d = host.__rfDraft;
    var out;
    if (d.zero) {
      out = { zero: true, from: null, to: null, fromRaw: '', toRaw: '' };
    } else {
      var pf = parseInput(d.fromRaw);
      var pt = parseInput(d.toRaw);
      var bad = false;
      if (pf.invalid) { setError(host, 'from', true); bad = true; }
      if (pt.invalid) { setError(host, 'to', true); bad = true; }
      if (bad) return;
      var fromNum = pf.empty ? null : pf.value;
      var toNum = pt.empty ? null : pt.value;
      if (fromNum !== null && toNum !== null && fromNum > toNum) { setError(host, 'from', true, cfg.labels.errorRange); return; }
      out = { zero: false, from: fromNum, to: toNum, fromRaw: d.fromRaw || '', toRaw: d.toRaw || '' };
    }
    emit(host, 'range-filter-apply', out);
    if (cfg.closeOnApply) close(host, 'apply');
  }
  function reset(host) {
    if (!host || !host.__rfConfig) return;
    emit(host, 'range-filter-reset', {});
    if (host.__rfConfig.closeOnReset) close(host, 'reset');
  }
  function onRootClick(host, e) {
    var t = e.target;
    if (!t || !t.closest || !host.__rfConfig) return;
    e.stopPropagation();
    if (t.closest('[data-rf-reset]')) { reset(host); return; }
    if (t.closest('[data-rf-apply]')) { apply(host); return; }
    /* клик по самому Checkbox ведёт change-обработчик нулевой суммы */
    if (t.closest('.ds-checkbox')) return;
    var zeroRow = t.closest('[data-rf-zero]');
    if (zeroRow) setZero(host, !host.__rfDraft.zero);
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var list = toList(document.querySelectorAll('[data-rf-root]'));
      for (var i = 0; i < list.length; i++) {
        var host = list[i].__rfHost;
        if (!host || !host.__rfConfig || !host.__rfConfig.open) continue;
        if (host.contains(t) || list[i].contains(t)) continue;
        var anchor = host.__rfAnchor;
        if (anchor && anchor.contains && anchor.contains(t)) continue;
        if (host.__rfConfig.closeOnOutside) close(host, 'outside');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var list = toList(document.querySelectorAll('[data-rf-root]'));
      for (var i = 0; i < list.length; i++) {
        var host = list[i].__rfHost;
        if (host && host.__rfConfig && host.__rfConfig.open && host.__rfConfig.closeOnEsc) close(host, 'escape');
      }
    });
    document.addEventListener('scroll', function (e) {
      var t = e.target;
      var list = toList(document.querySelectorAll('[data-rf-root]'));
      for (var i = 0; i < list.length; i++) {
        var root = list[i];
        var host = root.__rfHost;
        if (!host || !host.__rfConfig || !host.__rfConfig.open) continue;
        if (t && t.nodeType === 1 && (root.contains(t) || t.contains(root))) continue;
        if (host.__rfConfig.closeOnScroll) close(host, 'scroll');
      }
    }, true);
    window.addEventListener('resize', function () {
      var list = toList(document.querySelectorAll('[data-rf-root]'));
      for (var i = 0; i < list.length; i++) {
        var host = list[i].__rfHost;
        if (host && host.__rfConfig && host.__rfConfig.open) close(host, 'resize');
      }
    });
  }

  function rawFromHost(host) {
    var raw = {};
    var json = host.getAttribute('data-rf-config');
    if (json) { try { var parsed = JSON.parse(json); if (parsed && typeof parsed === 'object') raw = merge(raw, parsed); } catch (e) { /* дефолты */ } }
    return raw;
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-rf-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-rf-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], rawFromHost(list[i]));
  }

  function init() { bind(); mountHosts(document); }

  window.RangeFilter = {
    __impl: IMPL,
    id: BASE_ID,
    render: render,
    mount: mount,
    update: update,
    open: open,
    close: close,
    isOpen: isOpen,
    getConfig: getConfig
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
