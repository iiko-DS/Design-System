# List — уточнения (дельта к `.ai/check-standard.md`)

- многоточие | `text-overflow: ellipsis` из лабы не работает: у `.ds-list-item__text` в ДС `display: flex`. Для однострочного текста страница ставит `display: block; min-width: 0` — тогда обрезка даёт «…» | list-mobile.css / list css + приёмка 01.12 (косяк ДС)
- ширина | `.ds-list-item` и `.ds-list-container` в выгрузке 258 px — на телефоне тянутся по колонке (100 %) | list css
- строки | высота по MD3 two-line 72 px, две строки текста максимум (подпись 12/16 + название 14/20) | лаборатория recommendations-lab/list pat-0
