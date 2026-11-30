#!/usr/bin/env python3
"""Аудит качества CSS-библиотеки: что реально готово к прототипам, где остались артефакты.

Отвечает на вопрос юзера «сейчас все компоненты готовы? будет правильнее отображаться?»
ЗАМЕРОМ, а не по памяти. Проверяет по блокам components/components.css:
  - «макетные» габариты: height/width, зафиксированные из размера доски Figma (>100px) —
    такой контейнер в прототипе нельзя тянуть по контенту (Sidenav View 1024px и т.п.);
  - есть ли __label / __icon (слоты для текста и иконок);
  - есть ли состояния (:hover/:active/:disabled/:focus-visible);
  - есть ли комбинации осей вариантов.

ВАЖНО про парсинг: делим по ЗАГОЛОВКАМ блоков «Имя [node_id]». Делить просто по "\\n/* "
нельзя — в файле есть комментарии-подсказки («height из макета Figma…»), и тогда блок
теряет свой базовый класс (15 компонентов молча выпадают из подсчёта).

Запуск:  python3 audit_css_quality.py
"""
import re

CSS = "/opt/data/iiko-ds-web/components/components.css"


def main():
    src = open(CSS, encoding="utf-8").read()
    blocks = re.split(r"\n/\* (?=[^\n]*\[\d+:\d+\])", src)[1:]

    big_box, no_label, with_states, with_combo, total = [], [], 0, 0, 0
    for b in blocks:
        header, _, body = b.partition("*/")
        m = re.match(r"(.+?) \[(\d+:\d+)\]", header.strip())
        if not m:
            continue
        name = m.group(1)
        sels = re.findall(r"^\.([a-z0-9_-]+)[^\n{]*\{", body, re.M)
        if not sels:
            continue
        total += 1
        base = sels[0]
        base_body = re.search(rf"^\.{re.escape(base)} \{{(.*?)\n\}}", body, re.S | re.M)
        if base_body:
            for prop, val in re.findall(r"(height|width):\s*([^;]+);", base_body.group(1)):
                px = re.match(r"(\d+(?:\.\d+)?)px", val.strip())
                if px and float(px.group(1)) > 100:
                    big_box.append((name, base, prop, val.strip()))
        if f".{base}__label" not in body:
            no_label.append((name, base))
        if re.search(rf"\.{re.escape(base)}[^\n{{]*:(hover|active|disabled|focus-visible)", body):
            with_states += 1
        if re.search(rf"\.{re.escape(base)}--[a-z0-9-]+\.{re.escape(base)}--", body):
            with_combo += 1

    print(f"блоков автогена: {total}")
    print(f"с состояниями (:hover/:active/:disabled): {with_states}")
    print(f"с комбинациями осей: {with_combo}")
    print(f"без __label (нет текстового слота): {len(no_label)}")
    print(f"\nМАКЕТНЫЕ ГАБАРИТЫ (зафиксирован размер с доски Figma, >100px): {len(big_box)}")
    for name, base, prop, val in big_box:
        print(f"  .{base:34} {prop}: {val:12} ({name})")


if __name__ == "__main__":
    main()
