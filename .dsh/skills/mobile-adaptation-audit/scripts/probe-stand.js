// Пробник демо-стенда ДС: структура страницы, скрытые панели, ссылки, таблица, вкладки.
//
// Зачем: браузер отдаёт закэшированную версию, а innerText и a11y-снимок не видят скрытые вкладки —
// из-за этого легко заявить «на стенде этого нет», хотя элемент есть.
//
// Как запускать:
//   1) curl -sL "<url>" | wc -c           → ожидаемый размер HTML
//   2) открыть "<url>?v=<timestamp>"      → обход кэша
//   3) консоль браузера → вставить этот файл целиком → Enter
//   4) сверить domChars с размером из curl (расхождение > 10% = смотришь не ту версию)
(() => {
  const q = (s) => [...document.querySelectorAll(s)];
  const tabs = q('[role=tab]').map(t => ({
    text: t.textContent.trim(),
    selected: t.getAttribute('aria-selected'),
    tag: t.tagName
  }));
  const panels = q('[role=tabpanel]').map((p, i) => {
    const cs = getComputedStyle(p);
    const hidden = p.hidden || cs.display === 'none' || cs.visibility === 'hidden';
    const txt = p.textContent || '';              // textContent видит и скрытые панели
    return {
      i,
      hidden,
      chars: txt.length,
      hasMarkup: /ds-[a-z-]+--[a-z-]+/.test(txt), // пример разметки компонента
      hasTokens: txt.includes('--ds-')            // список токенов
    };
  });
  const tables = q('table').map(t => ({
    rows: t.rows.length,
    th: t.querySelectorAll('th').length,
    header: t.rows[0] ? [...t.rows[0].cells].map(c => c.textContent.trim()).slice(0, 8) : []
  }));
  const out = {
    url: location.href,
    domChars: document.documentElement.innerHTML.length,
    h1: q('h1').length,
    h2: q('h2').length,
    links: q('a').length,
    pre: q('pre').length,
    tabs,
    panels,
    tables,
    flags: {
      noH1: q('h1').length === 0,
      noLinks: q('a').length === 0,
      noRealTable: q('table').length === 0,
      emptyTable: tables.some(t => t.rows === 0),
      tabsWithoutAria: tabs.some(t => t.selected === null),
      devBlockPresent: panels.some(p => p.hasMarkup || p.hasTokens)
    }
  };
  console.log(JSON.stringify(out, null, 2));
  return out;
})()
