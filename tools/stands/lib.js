// РћР±С‰РёРµ РїРѕРјРѕС‰РЅРёРєРё РґР»СЏ РіРµРЅРµСЂР°С‚РѕСЂРѕРІ РјРѕР±РёР»СЊРЅС‹С… СЃС‚РµРЅРґРѕРІ.
//
// Р—Р°С‡РµРј: РіРµРЅРµСЂР°С‚РѕСЂС‹ РїРµСЂРµРґРµР»С‹РІР°СЋС‚ РІРµР±-СЃС‚РµРЅРґ РІ РјРѕР±РёР»СЊРЅС‹Р№ СЃС‚СЂРѕРєРѕРІС‹РјРё Р·Р°РјРµРЅР°РјРё РїРѕ СЏРєРѕСЂСЏРј.
// Р•СЃР»Рё СЏРєРѕСЂСЊ РЅРµ РЅР°С€С‘Р»СЃСЏ, `indexOf` РІРѕР·РІСЂР°С‰Р°РµС‚ -1, Рё СЃРєСЂРёРїС‚ РјРѕР»С‡Р° РїРёС€РµС‚ РјСѓСЃРѕСЂ.
// Р—РґРµСЃСЊ РґРІР° РїСЂРµРґРѕС…СЂР°РЅРёС‚РµР»СЏ:
//   1. emit() РІ СЂРµР¶РёРјРµ --check РЅРёС‡РµРіРѕ РЅРµ РїРёС€РµС‚, С‚РѕР»СЊРєРѕ СЃРІРµСЂСЏРµС‚ СЂРµР·СѓР»СЊС‚Р°С‚ СЃ С„Р°Р№Р»РѕРј РЅР° РґРёСЃРєРµ;
//   2. РµСЃР»Рё СЃРѕРґРµСЂР¶РёРјРѕРµ РЅРµ РёР·РјРµРЅРёР»РѕСЃСЊ (СЏРєРѕСЂСЏ РЅРµ СЃРѕРІРїР°Р»Рё), emit() РїР°РґР°РµС‚ СЃ РєРѕРґРѕРј 1.

'use strict';

const fs = require('node:fs');
const path = require('node:path');

/** РљРѕСЂРµРЅСЊ СЂРµРїРѕР·РёС‚РѕСЂРёСЏ Design-System. */
const REPO = path.resolve(__dirname, '..', '..');

/**
 * Р—Р°РїРёСЃР°С‚СЊ РёР»Рё СЃРІРµСЂРёС‚СЊ РіРѕС‚РѕРІС‹Р№ СЃС‚РµРЅРґ.
 * @param {{out: string, content: string, check?: boolean, sourcePath?: string}} opts
 */
function emit({ out, content, check = false, sourcePath }) {
  if (process.env.STAND_OUT) out = process.env.STAND_OUT;
  const rel = path.relative(REPO, out);

  if (sourcePath) {
    const source = fs.readFileSync(sourcePath, 'utf8').replace(/\r\n/g, '\n');
    if (content === source) {
      console.error('[stand] РіРµРЅРµСЂР°С‚РѕСЂ РЅРµ РёР·РјРµРЅРёР» СЃС‚СЂР°РЅРёС†Сѓ вЂ” СЏРєРѕСЂСЏ РЅРµ СЃРѕРІРїР°Р»Рё.');
      console.error('[stand] РІРµР±-СЃС‚РµРЅРґ РёР·РјРµРЅРёР»СЃСЏ, РіРµРЅРµСЂР°С‚РѕСЂ РЅР°РґРѕ РїСЂР°РІРёС‚СЊ. Р¤Р°Р№Р»: ' + rel);
      process.exit(1);
    }
  }

  if (check) {
    if (!fs.existsSync(out)) {
      console.error('[stand] РЅРµС‚ С„Р°Р№Р»Р° РґР»СЏ СЃРІРµСЂРєРё: ' + rel);
      process.exit(1);
    }
    const current = fs.readFileSync(out, 'utf8');
    if (current === content) {
      console.log('[stand] OK вЂ” СЃРѕРІРїР°РґР°РµС‚: ' + rel);
      return;
    }
    console.error('[stand] Р РђРЎРҐРћР–Р”Р•РќРР•: ' + rel);
    console.error('[stand] РіРµРЅРµСЂР°С‚РѕСЂ РґР°С‘С‚ РґСЂСѓРіРѕР№ СЂРµР·СѓР»СЊС‚Р°С‚, С‡РµРј Р»РµР¶РёС‚ РІ СЂРµРїРѕР·РёС‚РѕСЂРёРё.');
    process.exit(2);
  }

  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, content, 'utf8');
  console.log('[stand] Р·Р°РїРёСЃР°РЅРѕ: ' + rel);
}

/** РџСЂРѕРІРµСЂРёС‚СЊ, С‡С‚Рѕ СЏРєРѕСЂСЊ РЅР°Р№РґРµРЅ; РёРЅР°С‡Рµ вЂ” РІРЅСЏС‚РЅР°СЏ РѕС€РёР±РєР° Рё РІС‹С…РѕРґ. */
function assertAnchor(value, label, file) {
  if (value === -1 || value === undefined || value === null) {
    console.error('[stand] РЅРµ РЅР°Р№РґРµРЅ СЏРєРѕСЂСЊ: ' + label);
    console.error('[stand] С„Р°Р№Р»: ' + file);
    process.exit(1);
  }
  return value;
}

module.exports = { REPO, emit, assertAnchor };

