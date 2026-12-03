# Stepper — уточнения (дельта к `.ai/check-standard.md`)
- шаг | строка 48 px только у вертикального степпера `.ds-stepper--vertical .ds-step`; одиночный `.ds-step` — 24 px, зону нажатия в примере рисует обвязка страницы (`.pat__hit`, 44) | stepper-vertical.css + stepper.css
- кнопка действия | на мобиле размер M (44 px); S/XS остаются десктопными 28/24 — поэтому в примере pat-20 `ds-btn--s` заменён на `ds-btn--m` | Button_DS/button-mobile.css
- счётчик | `Stepper button` = 14/500 + `.ds-btn--m` рядом, ряд 36 | stepper.css + стенд Stepper_DS
