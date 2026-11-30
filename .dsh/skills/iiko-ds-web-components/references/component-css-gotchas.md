# Грабли CSS компонентов ДС (проверено на xHOSM-прототипе)

## Списки: label-up / label-down / __text
В `components/List_DS/list-item.css` у `.ds-list-item__label-up`, `.ds-list-item__label-down` и
`.ds-list-item__text` стоит `background: <цвет>` (вместо `color`) → рендерятся серыми «полосками».
В спеке это пустые div-заглушки (скелетон) — текст туда не класть.
Текстовая подпись — только `.ds-list-item__label`; вторая строка — свой элемент обвязки или
фикс поверх ДС с комментарием `/* косяк ДС: … */`.

## Статусы: fixes.css обязателен
`.ds-status__label` в генерации получает нейтральный цвет; в организации лечится `fixes.css`
(`.ds-status .ds-status__label{color:inherit}`). Подключать `fixes.css` ПОСЛЕДНИМ
(после `components/index.css`) — иначе статусы серые вместо цветных.

## Карточки: шапка — колонка
`.ds-card__header` — flex-колонка (padding 16/16/4). Для шапки «в строку» (заголовок + счётчик +
кнопка) нужна своя обвязка: `flex-direction: row; align-items: center`.

## Локальная копия vs организация
`/opt/data/iiko-ds-web` и `iiko-DS/iiko-ds-web` разошлись: в орг есть `fixes.css`,
`generator-rules.md`; локально — `icons/`, `RULES.md`; `font.css` разный (base64 vs импорт Google).
Для сборки прототипов источник истины — организация.

## Проверка перед показом
Открыть страницу в браузере и убедиться, что стили ДС реально применились (computed: accent-кнопка
`rgb(68,138,255)`, статусы цветные; в document.styleSheets есть tokens.css и components/index.css).
«Голая» страница = CSS ДС не доехал: нет папки `iiko-ds-web` рядом (локальный просмотр) или
нет публичной копии ДС (веб). Показывать юзеру только проверенное.
