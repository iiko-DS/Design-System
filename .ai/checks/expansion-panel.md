# Expansion panel — уточнения (дельта к `.ai/check-standard.md`)
- анимация раскрытия | 150 ms (`.15s` в css); в лаборатории pat-0 «225 ms» — расхождение в тайминге, размеры совпадают | expansion.css
- рамка панели | не border, а inset-тень 1 px (fixes.css п.49): шапка 48/64 без +2 px, радиус 12 | fixes.css + expansion.css
- стрелка | в разметке одно положение «вниз» (`keyboard_arrow_down`), поворот 180° даёт `.ds-expansion--open`; иконок `expand_more/expand_less` в библиотеке ДС нет | expansion.css + стенд Expansion-Panel_DS
