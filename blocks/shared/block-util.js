/* DSBlockUtil — общие утилиты блоков DSBlocks (без DOM-библиотек, работает по file://).
   Один источник clone/merge/esc/config/emit для всех блоков: устраняет дублирование
   одинаковых helper-функций в каждом блоке. Подключается первым в resources.js манифеста:
   '../../../blocks/shared/block-util.js' (три уровня вверх от molecules/<scope>/<name>/ или
   organisms/<scope>/<name>/). Публичный API: window.DSBlockUtil. */
(function () {
  'use strict';

  if (window.DSBlockUtil && window.DSBlockUtil.__impl === 'block-util') return;

  var hasOwn = Object.prototype.hasOwnProperty;

  function isEl(v) { return !!v && v.nodeType === 1; }
  function toList(nodeList) { return Array.prototype.slice.call(nodeList || []); }
  function clone(v) {
    if (Object.prototype.toString.call(v) === '[object Array]') {
      var a = []; for (var i = 0; i < v.length; i++) a.push(clone(v[i])); return a;
    }
    if (v && typeof v === 'object') {
      var o = {}; for (var k in v) if (hasOwn.call(v, k)) o[k] = clone(v[k]); return o;
    }
    return v;
  }
  function merge(base, over) {
    if (over === undefined) return clone(base);
    if (over === null || typeof over !== 'object' || Object.prototype.toString.call(over) === '[object Array]') return clone(over);
    var out = (base && typeof base === 'object' && Object.prototype.toString.call(base) !== '[object Array]') ? clone(base) : {};
    for (var k in over) if (hasOwn.call(over, k)) out[k] = merge(out[k], over[k]);
    return out;
  }
  function esc(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function attrsHtml(attrs) {
    var out = '';
    if (!attrs || typeof attrs !== 'object') return out;
    for (var k in attrs) {
      if (!hasOwn.call(attrs, k)) continue;
      var v = attrs[k];
      if (v === false || v === null || v === undefined) continue;
      if (v === true) out += ' ' + k;
      else out += ' ' + k + '="' + esc(v) + '"';
    }
    return out;
  }
  function config(id) {
    var c = {};
    if (window.DSBlocks && typeof window.DSBlocks.config === 'function') {
      try { c = clone(window.DSBlocks.config(id) || {}); } catch (e) { c = {}; }
    }
    return c;
  }
  function emit(host, name, detail, defaultBlockId) {
    detail = detail || {};
    if (!detail.blockId && defaultBlockId) detail.blockId = defaultBlockId;
    var ev = null;
    try { ev = new CustomEvent(name, { bubbles: true, detail: detail }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent(name, true, false, detail); }
    if (host && host.dispatchEvent) host.dispatchEvent(ev);
    return ev;
  }
  function uid(prefix) {
    return (prefix || 'b') + '-' + String(Math.random()).slice(2, 8) + String(Date.now()).slice(-3);
  }

  window.DSBlockUtil = {
    __impl: 'block-util',
    hasOwn: hasOwn,
    isEl: isEl,
    toList: toList,
    clone: clone,
    merge: merge,
    esc: esc,
    attrsHtml: attrsHtml,
    config: config,
    emit: emit,
    uid: uid
  };
})();
