#!/usr/bin/env python3
"""Пиксельный анализ скриншота без vision: ASCII-карта цветов, границы серых зон, красные пометки юзера.
Запуск: uvx --with pillow --with numpy python3 analyze_pixels.py <png> [x0 x1 y0 y1]
Классы: ' ' белый | '.' #F5F5F5 (превью/панели) | 'o' #F3F3F5 (селекты/инпуты) | ':' серый | '#' тёмный
        | 'R' акцент #448AFF | 'r' красные пометки (стрелки/обводки юзера).
ВАЖНО: маски УЗКИЕ (±3) — #F5F5F5 (245) и #F3F3F5 (243) иначе сливаются, и «превью» выглядит растянутым.
Границы зон: искать по строкам; вертикальную границу панели — как линию #E5E7EB (border) + белую зону правее.
"""
import sys
import numpy as np
from PIL import Image

path = sys.argv[1]
img = np.array(Image.open(path).convert('RGB'))
h, w, _ = img.shape
x0, x1, y0, y1 = 0, w, 0, h
if len(sys.argv) >= 6:
    x0, x1, y0, y1 = map(int, sys.argv[2:6])
sub = img[y0:y1, x0:x1]
sh, sw, _ = sub.shape
r, g, b = sub[:, :, 0].astype(int), sub[:, :, 1].astype(int), sub[:, :, 2].astype(int)

print(f'size {w}x{h}, зона x{x0}-{x1} y{y0}-{y1} ({sw}x{sh})')

# --- ASCII-карта ---
COLS, ROWS = 120, 50
sy, sx = max(1, sh // ROWS), max(1, sw // COLS)
for y in range(0, sh, sy):
    row = ''
    for x in range(0, sw, sx):
        rr, gg, bb = r[y, x], g[y, x], b[y, x]
        if rr > 150 and gg < 110 and bb < 110:
            ch = 'r'
        elif abs(rr - 68) < 35 and abs(gg - 138) < 35 and abs(bb - 255) < 35:
            ch = 'R'
        elif abs(rr - 243) < 3 and abs(gg - 243) < 3 and abs(bb - 245) < 3:
            ch = 'o'
        elif rr > 250 and gg > 250 and bb > 250:
            ch = ' '
        elif abs(rr - 245) < 3 and abs(gg - 245) < 3 and abs(bb - 245) < 3:
            ch = '.'
        elif rr > 210 and gg > 210 and bb > 210:
            ch = ':'
        elif rr < 110 and gg < 110 and bb < 110:
            ch = '#'
        else:
            ch = '+'
        row += ch
    print(row)

# --- границы серых зон (#F5F5F5) по y-строкам ---
print('\nграницы серых участков по строкам:')
for yy in range(150, min(h, 900), 100):
    rowp = img[yy]
    gray = (abs(rowp[:, 0].astype(int) - 245) < 4) & (abs(rowp[:, 1].astype(int) - 245) < 4) & (abs(rowp[:, 2].astype(int) - 245) < 4)
    idx = np.where(gray)[0]
    if not len(idx):
        continue
    breaks = np.where(np.diff(idx) > 50)[0]
    segs, start = [], idx[0]
    for br in breaks:
        segs.append((int(start), int(idx[br])))
        start = idx[br + 1]
    segs.append((int(start), int(idx[-1])))
    print(f'  y={yy}: {segs}')

# --- вертикальная граница панели (#E5E7EB border) ---
border = (abs(img[:, :, 0].astype(int) - 229) < 6) & (abs(img[:, :, 1].astype(int) - 231) < 6) & (abs(img[:, :, 2].astype(int) - 235) < 6)
cols = border[y0:y1, x0:x1].sum(axis=0)
cand = np.where(cols > 100)[0]
if len(cand):
    print(f'\nвертикальные линии #E5E7EB: x={[int(x0 + c) for c in cand]}')

# --- красные пометки юзера (стрелки/обводки) ---
mask = (r > 150) & (g < 110) & (b < 110)
ys, xs = np.where(mask)
if len(xs) > 10:
    pts = sorted(zip(ys + y0, xs + x0))
    clusters, cur = [], [pts[0]]
    for p in pts[1:]:
        if p[0] - cur[-1][0] > 60:
            clusters.append(cur)
            cur = [p]
        else:
            cur.append(p)
    clusters.append(cur)
    print('\nкрасные пометки (кластеры по y, разрыв >60):')
    for c in clusters:
        if len(c) < 5:
            continue
        ys2 = [p[0] for p in c]
        xs2 = [p[1] for p in c]
        print(f'  y {min(ys2)}-{max(ys2)}  x {min(xs2)}-{max(xs2)}  пикс={len(c)}')
