/* Варианты состояний демостенда organisms.base.filter-panel. */
(function () {
  'use strict';
  var host = document.getElementById('fpHost');
  if (!host || !window.FilterPanel) return;
  var params = new URLSearchParams(location.search);
  var state = params.get('state') || 'default';
  if (state === 'open') window.FilterPanel.open(host);
  if (state === 'filled') window.FilterPanel.setValues(host, { type: ['purchase'], status: 'posted' });
})();
