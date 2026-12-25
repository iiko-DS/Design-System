/* Продуктовая конфигурация «Документы» для molecules.documents.fixed-footer.
   Тип документа → какой профиль итогов (molecules.documents.totals) показывать в подвале.
   Сами ячейки и формат значений живут в molecules.documents.totals/config.js; здесь только
   соответствие «тип документа → профиль итогов» и параметры фиксации. */
(function () {
  'use strict';

  var DOC_TYPES = {
    'journal':         { totals: 'journal',  title: 'Журнал документов' },
    'expense-invoice': { totals: 'card',     title: 'Расходная накладная' },
    'income-invoice':  { totals: 'card',     title: 'Приходная накладная' },
    'writeoff':        { totals: 'card',     title: 'Акт списания' },
    'movement':        { totals: 'card',     title: 'Перемещение' },
    'inventory':       { totals: 'card',     title: 'Инвентаризация' },
    'services':        { totals: 'services', title: 'Услуги' },
    'products':        { totals: 'products', title: 'Продукты' }
  };

  var DEFAULT_DOC = 'expense-invoice';

  function normalize(raw) {
    raw = raw || {};
    var asked = String(raw.docType || raw.profile || DEFAULT_DOC);
    var known = Object.prototype.hasOwnProperty.call(DOC_TYPES, asked);
    var docType = known ? asked : DEFAULT_DOC;
    var def = DOC_TYPES[docType];
    var gap = raw.gapBottom === undefined || raw.gapBottom === null ? 24 : Number(raw.gapBottom);
    return {
      docType: docType,
      title: def.title,
      totalsProfile: raw.totalsProfile ? String(raw.totalsProfile) : def.totals,
      gapBottom: isFinite(gap) && gap >= 0 ? gap : 24,
      zIndex: raw.zIndex === undefined || raw.zIndex === null ? 3 : Number(raw.zIndex) || 3,
      hidden: !!raw.hidden
    };
  }

  window.DocumentsFixedFooterConfig = {
    docTypes: DOC_TYPES,
    defaultDocType: DEFAULT_DOC,
    normalize: normalize
  };
})();
