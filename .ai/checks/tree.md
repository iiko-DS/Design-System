# Tree — уточнения (дельта к `.ai/check-standard.md`)
- узел | строка 48 px в мобильном слое (`min-height:48`), отступ уровня задаёт разметка (11/35/51/91), своих токенов отступа у компонента нет | tree-mobile.css + tree-item.css
- шеврон | иконки `expand_more` в библиотеке ДС нет: раскрытая ветка — `keyboard_arrow_down`, свёрнутая и лист — `subdirectory_arrow_right`; без замены icons.js прячет иконку | icons/icons.css + стенд Tree_DS
- выбранный узел | подложка `#448AFF` + белый текст, подсветка одна на дерево | паттерн pat-tree-11/13
