# Мастер-страница → универсальная заготовка («рыба» вместо компонента)

Цель: `component-template.html` — мастер-заготовка страницы компонента. Когда просят
«убрать кнопку из мастера / сделать мастер универсальным / поставить рыбу — здесь может быть
любой компонент ДС», меняем только сами кнопки-примеры на плейсхолдер, НЕ трогая оформление.

## Два жёстких правила (нарушение = «Дубина, всё не так»)

1. **НЕ пересобирать файл с нуля и НЕ переписывать целиком.**
   Файл ~1900 строк, в нём зашита реальная структура страницы: вкладки (`Компонент/Описание/
   Анатомия/Поведение/Токены`), карточки, `h3`-заголовки, описания, панель «Свойства компонента»
   (селекты Size/Style/Type/State, чекбоксы), матрица вариантов, таблицы токенов, код-вкладки
   HTML/CSS/Tokens. Всё это — «оформление», которое НАДО сохранить. Просьба юзера звучит буквально:
   «Оформление нужно было оставить как есть… Просто вместо самих кнопок вставить что-то написать,
   что может быть любой компонент». Пересборка всего файла в минимальный шаблон = провал.
   → РАБОЧИЙ ПОДХОД: `cp component-template.html component-template.html.bak-<ts>` (бэкап), затем
   точечная замена кнопок-примеров. Восстановить из бэкапа, если что.

2. **Панели кода (HTML/CSS/Tokens) НЕ заполнять через `renderHtml()/renderCss()` с строкой-рыбой.**
   `renderHtml()` экранирует теги для подсветки кода — поэтому `<span class="ds-any-comp">…</span>`
   отображается как СЫРОЙ КОД моноширинным шрифтом (юзер: «что за шрифт было всё не так»).
   → ВСТАВЛЯТЬ ГОТОВЫЙ DOM: `document.getElementById('cc-html').innerHTML = '<div class="ds-any-comp">Любой компонент ДС</div>';\n   последнюю строку для копирования держать в массиве текста: `lastHtmlLines = ['Любой компонент ДС']`.

## Класс рыбы

```css
.ds-any-comp {
  display: inline-flex; align-items: center; justify-content: center;
  border: 1px dashed #9E9E9E; border-radius: 8px; background: #FFFFFF;
  color: #616161; font-size: 14px; font-weight: 500; padding: 10px 16px;
  white-space: nowrap; min-width: 120px;
}
.ds-any-comp--small { min-width: 56px; padding: 6px 10px; font-size: 12px; }
```
`<style>` блока кладётся в `<head>` файла (после `showcase.css`), не трогая внешние css.

## Что именно заменять

| Место | Функция / разметка | Замена |
|---|---|---|
| Статичные кнопки в карточках/анатомии/примерах | разметка `<button class="ds-btn …">` | regex на `<span class="ds-any-comp">Любой компонент ДС</span>`; `an-btn` → `ds-any-comp--small` |
| Превью интерактивного компонента | `renderStage()` → `#stage-btn-wrap` | `<div class="ds-any-comp">…</div>` |
| Код-панель интерактива | `renderStage()` → `#cc-html` | `<div class="ds-any-comp">…</div>` + `lastHtmlLines` |
| CSS/Tokens интерактива | `updateCodePanels()` → `#cc-css`, `#cc-tokens` | `<div class="ds-any-comp">…</div>` + `lastCssLines`; `po-label` = «мастер страница · Любой компонент ДС» |
| Инспектор «Вариантов» | `updateVarInspector()` → `#vc-html`, `#vc-css` | `<div class="ds-any-comp">…</div>` + `lastVcHtml/VcCss`; `vc-label`/`vc-label-text` = «Любой компонент …» |
| Ячейки матрицы | `matrixBtn()` | `<span class="ds-any-comp ds-any-comp--small matrix-btn" data-style…>…</span>` — ОБЯЗАТЕЛЬНО keep класс `matrix-btn`, иначе клик/автовыбор инспектора не срабатывает |
| Пример-кнопка в таблицах токенов | `stateButton()` | `<span class="ds-any-comp ds-any-comp--small">…</span>` |

## Проверка после правки (DOM, без скринов до разрешения юзера)

- `document.querySelectorAll('.ds-btn, .an-btn').length === 0` — кнопок-экземпляров нет.
- Ни одна из панелей кода НЕ содержит `&lt;`, `class="ds-any-comp"` как текста, `ds-any-comp&gt;` — то
  есть `anyEscapedCode === false`.
- `document.getElementById('cc-tokens').innerHTML.includes('Любой компонент ДС')`.
- Матрица: `.matrix-btn.is-selected` существует (автовыбор) и после него инспектор заполнен рыбой.
- JS-ошибок `console_messages`/`js_errors` — 0.
- button.html НЕ трогать: это эталон-инстанс с настоящей кнопкой.

## Публикация

Автоматом `python3 /opt/data/scripts/publish_ds_web.py component-template.html`. GH Pages CDN кэширует
~10 мин; для проверки источника истины смотреть через GitHub Contents API (`contents/component-template.html`),
а не по CDN. RULES.md и память (правило про мастер) обновить — «только заменить кнопки на `.ds-any-comp`,
сохранив всё оформление; НЕ пересобирать».
