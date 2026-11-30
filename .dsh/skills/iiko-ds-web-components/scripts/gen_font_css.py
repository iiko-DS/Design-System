#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""font.css: Roboto 400/500 (latin + cyrillic) вшитый в base64.

Зачем: без вшитого шрифта прототип, собранный по спеке на машине без интернета,
рисуется системным шрифтом — токены верные, а метрики (14/20, 16/24) уезжают.

Запуск:  python3 gen_font_css.py
Вход:    /tmp/ds-kit/roboto-{latin|cyrillic}-{400|500}-normal.woff2
         (взять с jsdelivr: https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/files/<имя>.woff2)
Выход:   /opt/data/iiko-ds-web/font.css  (~92 КБ)

ВАЖНО: каждый сабсет — ОТДЕЛЬНЫЙ @font-face со своим unicode-range.
Склеивать два base64-блоба в один url() нельзя: шрифт молча не грузится
(document.fonts.check вернёт false без ошибок в консоли).
Подключать блок ПЕРВЫМ — до tokens.css.
"""
import base64
import os

SRC = '/tmp/ds-kit'
OUT = '/opt/data/iiko-ds-web/font.css'

LATIN = ('U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,'
         'U+0304,U+0308,U+0329,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,'
         'U+2193,U+2212,U+2215,U+FEFF,U+FFFD')
CYRILLIC = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'

FACES = [
    ('roboto-latin-400-normal', 400, 'latin', LATIN),
    ('roboto-latin-500-normal', 500, 'latin', LATIN),
    ('roboto-cyrillic-400-normal', 400, 'cyrillic', CYRILLIC),
    ('roboto-cyrillic-500-normal', 500, 'cyrillic', CYRILLIC),
]


def main():
    out = ['/* Roboto 400/500 (latin + cyrillic), вшит в base64.',
           '   Прототип работает без интернета: подключать этот файл ПЕРВЫМ. */', '']
    for fn, weight, subset, uni in FACES:
        path = f'{SRC}/{fn}.woff2'
        if not os.path.exists(path):
            print(f'  ! нет файла {path}')
            continue
        raw = open(path, 'rb').read()
        if raw[:4] != b'wOF2':                       # сигнатуру проверять ВСЕГДА:
            print(f'  ! {fn}: не woff2')             # битый/HTML-ответCDN даст «шрифт есть, но не грузится»
            continue
        b64 = base64.b64encode(raw).decode()
        out += [f'/* {subset} {weight} */',
                '@font-face {',
                "  font-family: 'Roboto';",
                '  font-style: normal;',
                f'  font-weight: {weight};',
                '  font-display: swap;',
                f"  src: url(data:font/woff2;base64,{b64}) format('woff2');",
                f'  unicode-range: {uni};',
                '}', '']
        print(f'  ✓ {fn}: {len(raw)} б → base64 {len(b64)}')

    open(OUT, 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    print(f'\nfont.css: {os.path.getsize(OUT)} байт → {OUT}')
    print('Проверка в браузере: document.fonts.check("500 14px Roboto") === true')


if __name__ == '__main__':
    main()
