# -*- coding: utf-8 -*-
"""Вырезка фрагмента экрана под пример ДС.

    python crop.py <src.png> <out.png> x1 y1 x2 y2 [scale]

- Координаты — в пикселях ИСХОДНИКА. Скриншот демки — 1600 px шириной, а vision смотрит его
  уменьшенным вдвое: числа, снятые глазами по картинке в чате, умножать на 2.
- scale (default 1): 0.5 для 2x-рендеров Figma, чтобы текст был обычного размера.
- Пиши под НОВЫМ именем файла. Картинка в чате берётся по имени: тот же путь = старый кэш,
  и юзер видит старый кроп, хотя файл уже исправлен.
- После вырезки ОБЯЗАТЕЛЬНО посмотреть результат vision_analyze: буквы целые, иконки не
  половинкой, нижняя строка не срезана, полоски левого меню нет.
"""
import sys

from PIL import Image


def main():
    if len(sys.argv) < 7:
        print(__doc__)
        return 2
    src, out = sys.argv[1], sys.argv[2]
    x1, y1, x2, y2 = (int(v) for v in sys.argv[3:7])
    scale = float(sys.argv[7]) if len(sys.argv) > 7 else 1.0

    im = Image.open(src)
    box = (max(0, x1), max(0, y1), min(im.width, x2), min(im.height, y2))
    part = im.crop(box)
    if scale != 1.0:
        part = part.resize((int(part.width * scale), int(part.height * scale)), Image.LANCZOS)
    part.save(out)
    print(f"{out}: {part.size[0]}x{part.size[1]} (из {im.size[0]}x{im.size[1]})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
