#!/usr/bin/env python3
"""Генерация components/selection-icons.css — иконки Checkbox/Radio как SVG data-URI.

ЗАЧЕМ: components/selection.css рисует глифы шрифтовой лигатурой
(`.ds-checkbox__box::before { content:'check_box' }`), поэтому в прототипах БЕЗ шрифта
Material Icons контролы отрисовываются ПУСТЫМИ (метрики корректны, глифа нет —
computed-стили дефект не показывают, видно только глазами через browser_vision).

Предварительно выгрузить SVG из файла иконок ДС:
  python3 scripts/fetch_ds_icons.py radio_button_checked radio_button_unchecked \
      check_box check_box_outline_blank indeterminate_check_box

Затем:
  python3 scripts/gen_selection_icons.py
Подключать полученный CSS ПОСЛЕ selection.css.
"""
import os, re, urllib.parse

ROOT = "/opt/data/iiko-ds-web"
ICONS = f"{ROOT}/icons"
OUT = f"{ROOT}/components/selection-icons.css"
tokens = open(f"{ROOT}/tokens.css", encoding="utf-8").read()


def tok(name: str) -> str:
    """Значение токена из tokens.css (по имени переменной)."""
    m = re.search(rf"^\s*{re.escape(name)}:\s*([^;]+);", tokens, re.M)
    return m.group(1).strip() if m else "#616161"


def uri(icon: str, color: str) -> str:
    """SVG из файла иконок ДС + перекраска fill в цвет токена → data-URI.

    SVG из Figma приходят с ЗАШИТЫМ fill="#616161" — правим только цвет, геометрию не трогаем.
    """
    svg = open(f"{ICONS}/{icon}.svg", encoding="utf-8").read()
    svg = re.sub(r'fill="#[0-9a-fA-F]{3,8}"', f'fill="{color}"', svg)
    svg = svg.replace("\n", "").strip()
    return 'url("data:image/svg+xml,' + urllib.parse.quote(svg, safe="") + '")'


CB, RB = "--ds-color-checkbox", "--ds-color-radio-button"

rules = [
    "/* ============================================================",
    "   iiko DS — иконки Checkbox / Radio (SVG из файла иконок ДС)",
    "   Сгенерировано scripts/gen_selection_icons.py",
    "   Цвета — компонентные токены; шрифт Material Icons НЕ нужен",
    "   Подключать ПОСЛЕ selection.css",
    "   ============================================================ */",
    "",
    ".ds-checkbox__box::before, .ds-radio__box::before { content: none !important; }",
    ".ds-checkbox__box, .ds-radio__box { background-repeat: no-repeat; "
    "background-position: center; background-size: 20px 20px; }",
    "",
]

cb_map = [
    (".ds-checkbox__box", "check_box_outline_blank", f"{CB}-normal-deselected-icon-color"),
    (".ds-checkbox__input:checked ~ .ds-checkbox__box", "check_box", f"{CB}-normal-selected-icon-color"),
    (".ds-checkbox__input:indeterminate ~ .ds-checkbox__box", "indeterminate_check_box",
     f"{CB}-normal-inderterminate-icon-color"),   # NB: опечатка «inderterminate» — так в ДС
    (".ds-checkbox--error .ds-checkbox__box", "check_box_outline_blank", f"{CB}-error-icon-color"),
    (".ds-checkbox--error .ds-checkbox__input:checked ~ .ds-checkbox__box", "check_box",
     f"{CB}-error-icon-color"),
    (".ds-checkbox--error .ds-checkbox__input:indeterminate ~ .ds-checkbox__box",
     "indeterminate_check_box", f"{CB}-error-icon-color"),
    (".ds-checkbox--disabled .ds-checkbox__box", "check_box_outline_blank",
     f"{CB}-disable-deselected-icon-color"),
    (".ds-checkbox--disabled .ds-checkbox__input:checked ~ .ds-checkbox__box", "check_box",
     f"{CB}-disable-selected-icon-color"),
    (".ds-checkbox--disabled .ds-checkbox__input:indeterminate ~ .ds-checkbox__box",
     "indeterminate_check_box", f"{CB}-disable-inderterminate-icon-color"),
]

rb_map = [
    (".ds-radio__box", "radio_button_unchecked", f"{RB}-normal-deselected-icon-color"),
    (".ds-radio__input:checked + .ds-radio__box", "radio_button_checked", f"{RB}-normal-selected-icon-color"),
    (".ds-radio--error .ds-radio__box", "radio_button_unchecked", f"{RB}-error-icon-color"),
    (".ds-radio--error .ds-radio__input:checked + .ds-radio__box", "radio_button_checked",
     f"{RB}-error-icon-color"),
    (".ds-radio--disabled .ds-radio__box", "radio_button_unchecked", f"{RB}-disable-deselected-icon-color"),
    (".ds-radio--disabled .ds-radio__input:checked + .ds-radio__box", "radio_button_checked",
     f"{RB}-disable-selected-icon-color"),
]

for sel, icon, token in cb_map + rb_map:
    rules.append(f"{sel} {{\n  background-image: {uri(icon, tok(token))};   /* {token} */\n}}")

open(OUT, "w", encoding="utf-8").write("\n".join(rules) + "\n")
print(f"OK → {OUT} ({os.path.getsize(OUT)//1024} КБ, правил: {len(cb_map) + len(rb_map)})")
